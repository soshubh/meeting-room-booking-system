import { NextResponse } from "next/server";
import { AppError } from "@/lib/utils/app-error";
import {
  openSlackModal,
  postSlackChannelMessage,
  resolveOrLinkSlackUser,
  updateSlackModal,
} from "@/lib/services/slack-user.service";
import { getRoomAvailability } from "@/lib/services/room.service";
import {
  cancelBooking,
  createBooking,
  getMyBookings,
} from "@/lib/services/booking.service";

type SlackAction = {
  action_id?: string;
  selected_date_time?: number;
};

type SlackViewStateValues = Record<
  string,
  Record<
    string,
    {
      selected_date_time?: number;
      selected_option?: {
        value?: string;
        text?: {
          text?: string;
        };
      };
      selected_options?: Array<{
        value?: string;
        text?: {
          text?: string;
        };
      }>;
    }
  >
>;

type SlackViewPayload = {
  type?: string;
  user?: { id?: string };
  actions?: SlackAction[];
  view?: {
    id?: string;
    hash?: string;
    callback_id?: string;
    private_metadata?: string;
    state?: {
      values?: SlackViewStateValues;
    };
  };
};

const BOOK_ROOM_CALLBACK = "book_room_single_modal";
const CANCEL_ROOM_CALLBACK = "cancel_room_multi_modal";
const SLACK_DISPLAY_TIME_ZONE = "Asia/Kolkata";
const SLACK_BOOKING_PAST_GRACE_MINUTES = 5;
const SLACK_MIN_BOOKING_DURATION_MINUTES = 5;
const SLACK_DEFAULT_BOOKING_DURATION_HOURS = 1;

const parseSlackDateTimeFromUnix = (value?: number) => {
  if (!value) return undefined;
  const date = new Date(value * 1000);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toISOString();
};

const toUnixSeconds = (isoString?: string) => {
  if (!isoString) return undefined;
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return undefined;
  return Math.floor(date.getTime() / 1000);
};

const getSelectedTimeRangeFromState = ({
  values,
  actions,
}: {
  values: SlackViewStateValues;
  actions?: SlackAction[];
}) => {
  const startFromState = parseSlackDateTimeFromUnix(
    values.start_time_block?.start_time?.selected_date_time,
  );
  const endFromState = parseSlackDateTimeFromUnix(
    values.end_time_block?.end_time?.selected_date_time,
  );

  const action = actions?.[0];

  return {
    startTime:
      action?.action_id === "start_time"
        ? parseSlackDateTimeFromUnix(action.selected_date_time)
        : startFromState,
    endTime:
      action?.action_id === "end_time"
        ? parseSlackDateTimeFromUnix(action.selected_date_time)
        : endFromState,
  };
};

const getRoomSelectionFromState = (values: SlackViewStateValues) =>
  values.room_select_block?.room_select?.selected_option?.value || "";

const getRoomSelectionLabelFromState = (values: SlackViewStateValues) =>
  values.room_select_block?.room_select?.selected_option?.text?.text || "Room";

const getSelectedBookingIdsFromState = (values: SlackViewStateValues) =>
  values.booking_select_block?.booking_select?.selected_options
    ?.map((option) => option.value)
    .filter((value): value is string => Boolean(value)) ?? [];

const getDefaultSlackBookingRange = () => {
  const start = new Date();
  const end = new Date(
    start.getTime() + SLACK_DEFAULT_BOOKING_DURATION_HOURS * 60 * 60 * 1000,
  );

  return {
    startTime: start.toISOString(),
    endTime: end.toISOString(),
  };
};

const getSlackValidationErrors = ({
  startTime,
  endTime,
}: {
  startTime?: string;
  endTime?: string;
}) => {
  if (!startTime || !endTime) {
    return {
      end_time_block: "Please select valid start and end time",
    };
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return {
      end_time_block: "Please select valid start and end time",
    };
  }

  if (
    end.getTime() - start.getTime() <
    SLACK_MIN_BOOKING_DURATION_MINUTES * 60 * 1000
  ) {
    return {
      end_time_block: `Start time and end time can not be the same. Keep at least a ${SLACK_MIN_BOOKING_DURATION_MINUTES}-minute gap.`,
    };
  }

  const now = new Date();
  const startDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (startDate < today) {
    return {
      start_time_block: "You can not book on the past date.",
    };
  }

  if (startDate.getTime() === today.getTime()) {
    const earliestAllowedStart = new Date(
      now.getTime() - SLACK_BOOKING_PAST_GRACE_MINUTES * 60 * 1000,
    );

    if (start < earliestAllowedStart) {
      return {
        start_time_block: `Start time must be current time or within the last ${SLACK_BOOKING_PAST_GRACE_MINUTES} minutes.`,
      };
    }
  }

  return null;
};

const formatSlackDisplayDateTime = (isoString: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: SLACK_DISPLAY_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(isoString));

const formatSlackOptionDateTime = (isoString: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: SLACK_DISPLAY_TIME_ZONE,
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(isoString));

const getCancelableBookings = async (userId: string) => {
  const now = Date.now();
  const bookings = await getMyBookings(userId);

  return bookings.filter((booking) => {
    if (booking.status !== "ACTIVE") {
      return false;
    }

    const endTime = new Date(booking.end_time).getTime();
    return !Number.isNaN(endTime) && endTime > now;
  });
};

const buildCancelBookingOptions = async (userId: string) => {
  const bookings = await getCancelableBookings(userId);

  return bookings.slice(0, 100).map((booking) => {
    const roomName =
      booking.rooms?.name || booking.room_name_snapshot || "Deleted room";

    return {
      text: {
        type: "plain_text",
        text: `${roomName} | ${formatSlackOptionDateTime(booking.start_time)} - ${formatSlackOptionDateTime(booking.end_time)}`.slice(
          0,
          75,
        ),
      },
      value: booking.id,
    };
  });
};

const getRoomOptions = async ({
  startTime,
  endTime,
}: {
  startTime?: string;
  endTime?: string;
}) => {
  if (!startTime || !endTime) return [];
  if (getSlackValidationErrors({ startTime, endTime })) return [];

  const rooms = await getRoomAvailability({
    start: startTime,
    end: endTime,
    includeAmenities: false,
  });
  type SlackRoomOption = (typeof rooms)[number];

  return rooms
    .filter((room: SlackRoomOption) => room.is_available)
    .slice(0, 100)
    .map((room: SlackRoomOption) => ({
      text: {
        type: "plain_text",
        text: `${room.name} | cap ${room.capacity}`,
      },
      value: room.id,
    }));
};

const buildBookingModalView = async ({
  startTime,
  endTime,
  selectedRoomId,
  channelId,
  userId,
}: {
  startTime?: string;
  endTime?: string;
  selectedRoomId?: string;
  channelId?: string;
  userId?: string;
}) => {
  const defaultRange = getDefaultSlackBookingRange();
  const effectiveStartTime = startTime ?? defaultRange.startTime;
  const effectiveEndTime = endTime ?? defaultRange.endTime;
  const validationErrors = getSlackValidationErrors({
    startTime: effectiveStartTime,
    endTime: effectiveEndTime,
  });
  const roomOptions = await getRoomOptions({
    startTime: effectiveStartTime,
    endTime: effectiveEndTime,
  });
  const roomPlaceholderText = validationErrors
    ? "Pick valid start and end time first"
    : roomOptions.length > 0
      ? "Choose a room"
      : "No rooms available for selected time";
  const selectedRoomOption =
    selectedRoomId && roomOptions.length > 0
      ? roomOptions.find(
          (option: (typeof roomOptions)[number]) => option.value === selectedRoomId,
        )
      : undefined;

  return {
    type: "modal",
    callback_id: BOOK_ROOM_CALLBACK,
    private_metadata: JSON.stringify({
      startTime: effectiveStartTime,
      endTime: effectiveEndTime,
      channelId,
      userId,
    }),
    title: { type: "plain_text", text: "Book Room" },
    submit: { type: "plain_text", text: "Continue" },
    close: { type: "plain_text", text: "Close" },
    blocks: [
      {
        type: "input",
        block_id: "start_time_block",
        dispatch_action: true,
        label: { type: "plain_text", text: "Start date and time" },
        element: {
          type: "datetimepicker",
          action_id: "start_time",
          initial_date_time: toUnixSeconds(effectiveStartTime),
        },
      },
      {
        type: "input",
        block_id: "end_time_block",
        dispatch_action: true,
        label: { type: "plain_text", text: "End date and time" },
        element: {
          type: "datetimepicker",
          action_id: "end_time",
          initial_date_time: toUnixSeconds(effectiveEndTime),
        },
      },
      {
        type: "input",
        block_id: "room_select_block",
        label: { type: "plain_text", text: "Available room" },
        element: {
          type: "static_select",
          action_id: "room_select",
          placeholder: {
            type: "plain_text",
            text: roomPlaceholderText,
          },
          options:
            roomOptions.length > 0
              ? roomOptions
              : [
                  {
                    text: {
                      type: "plain_text",
                      text: validationErrors
                        ? "No room options yet"
                        : "No rooms available",
                    },
                    value: "__no_room_options__",
                  },
                ],
          initial_option: selectedRoomOption,
        },
      },
    ],
  };
};

const buildInitialBookingModalView = ({
  startTime,
  endTime,
  channelId,
  userId,
}: {
  startTime: string;
  endTime: string;
  channelId?: string;
  userId?: string;
}) => ({
  type: "modal",
  callback_id: BOOK_ROOM_CALLBACK,
  private_metadata: JSON.stringify({
    startTime,
    endTime,
    channelId,
    userId,
  }),
  title: { type: "plain_text", text: "Book Room" },
  submit: { type: "plain_text", text: "Continue" },
  close: { type: "plain_text", text: "Close" },
  blocks: [
    {
      type: "input",
      block_id: "start_time_block",
      dispatch_action: true,
      label: { type: "plain_text", text: "Start date and time" },
      element: {
        type: "datetimepicker",
        action_id: "start_time",
        initial_date_time: toUnixSeconds(startTime),
      },
    },
    {
      type: "input",
      block_id: "end_time_block",
      dispatch_action: true,
      label: { type: "plain_text", text: "End date and time" },
      element: {
        type: "datetimepicker",
        action_id: "end_time",
        initial_date_time: toUnixSeconds(endTime),
      },
    },
    {
      type: "input",
      block_id: "room_select_block",
      label: { type: "plain_text", text: "Available room" },
      element: {
        type: "static_select",
        action_id: "room_select",
        placeholder: {
          type: "plain_text",
          text: "Loading available rooms...",
        },
        options: [
          {
            text: {
              type: "plain_text",
              text: "Loading available rooms...",
            },
            value: "__loading__",
          },
        ],
      },
    },
  ],
});

const buildCancelModalView = async ({
  userId,
  channelId,
  selectedBookingIds = [],
}: {
  userId: string;
  channelId?: string;
  selectedBookingIds?: string[];
}) => {
  const bookingOptions = await buildCancelBookingOptions(userId);
  const selectedOptions = bookingOptions.filter((option) =>
    selectedBookingIds.includes(option.value),
  );

  return {
    type: "modal",
    callback_id: CANCEL_ROOM_CALLBACK,
    private_metadata: JSON.stringify({
      userId,
      channelId,
    }),
    title: { type: "plain_text", text: "Cancel bookings" },
    submit: { type: "plain_text", text: "Cancel selected" },
    close: { type: "plain_text", text: "Close" },
    blocks: [
      {
        type: "input",
        block_id: "booking_select_block",
        label: { type: "plain_text", text: "Select bookings to cancel" },
        element: {
          type: "multi_static_select",
          action_id: "booking_select",
          placeholder: {
            type: "plain_text",
            text:
              bookingOptions.length > 0
                ? "Choose one or more bookings"
                : "No active bookings available to cancel",
          },
          options:
            bookingOptions.length > 0
              ? bookingOptions
              : [
                  {
                    text: {
                      type: "plain_text",
                      text: "No active bookings available",
                    },
                    value: "__no_bookings__",
                  },
                ],
          initial_options: selectedOptions,
        },
        optional: bookingOptions.length === 0,
      },
    ],
  };
};

const buildInitialCancelModalView = ({
  userId,
  channelId,
}: {
  userId: string;
  channelId?: string;
}) => ({
  type: "modal",
  callback_id: CANCEL_ROOM_CALLBACK,
  private_metadata: JSON.stringify({
    userId,
    channelId,
  }),
  title: { type: "plain_text", text: "Cancel bookings" },
  submit: { type: "plain_text", text: "Cancel selected" },
  close: { type: "plain_text", text: "Close" },
  blocks: [
    {
      type: "input",
      block_id: "booking_select_block",
      label: { type: "plain_text", text: "Select bookings to cancel" },
      optional: true,
      element: {
        type: "multi_static_select",
        action_id: "booking_select",
        placeholder: {
          type: "plain_text",
          text: "Loading your bookings...",
        },
        options: [
          {
            text: {
              type: "plain_text",
              text: "Loading your bookings...",
            },
            value: "__loading__",
          },
        ],
      },
    },
  ],
});

export const slackCommandHandler = async (form: URLSearchParams) => {
  const slackUserId = form.get("user_id");
  const triggerId = form.get("trigger_id");
  const channelId = form.get("channel_id") || "";
  const command = (form.get("command") || "").trim().toLowerCase();

  if (!slackUserId || !triggerId) {
    throw new AppError("Missing Slack user or trigger id", 400);
  }

  if (command.includes("cancel")) {
    const internalUser = await resolveOrLinkSlackUser(slackUserId);
    const initialView = buildInitialCancelModalView({
      userId: internalUser.id,
      channelId,
    });

    const openedView = await openSlackModal({
      triggerId,
      title: "Cancel bookings",
      callbackId: CANCEL_ROOM_CALLBACK,
      blocks: initialView.blocks as Array<Record<string, unknown>>,
      privateMetadata: initialView.private_metadata,
    });

    if (openedView?.id) {
      const openedViewId = openedView.id;
      const openedViewHash = openedView.hash;

      void (async () => {
        const hydratedView = await buildCancelModalView({
          userId: internalUser.id,
          channelId,
        });

        await updateSlackModal({
          viewId: openedViewId,
          hash: openedViewHash,
          view: hydratedView,
        });
      })().catch(() => {
        // Do not fail the initial slash command response if modal hydration is slow.
      });
    }

    return new NextResponse("", { status: 200 });
  }

  const defaultRange = getDefaultSlackBookingRange();
  const internalUser = await resolveOrLinkSlackUser(slackUserId);
  const initialView = buildInitialBookingModalView({
    startTime: defaultRange.startTime,
    endTime: defaultRange.endTime,
    channelId,
    userId: internalUser.id,
  });

  const openedView = await openSlackModal({
    triggerId,
    title: "Book Room",
    callbackId: BOOK_ROOM_CALLBACK,
    blocks: initialView.blocks as Array<Record<string, unknown>>,
    privateMetadata: initialView.private_metadata,
  });

  if (openedView?.id) {
    const openedViewId = openedView.id;
    const openedViewHash = openedView.hash;

    void (async () => {
      const hydratedView = await buildBookingModalView({
        startTime: defaultRange.startTime,
        endTime: defaultRange.endTime,
        channelId,
        userId: internalUser.id,
      });

      await updateSlackModal({
        viewId: openedViewId,
        hash: openedViewHash,
        view: hydratedView,
      });
    })().catch(() => {
      // Do not fail the initial slash command response if modal hydration is slow.
    });
  }

  return new NextResponse("", { status: 200 });
};

export const slackInteractionsHandler = async (form: URLSearchParams) => {
  const payloadRaw = form.get("payload");

  if (!payloadRaw) {
    throw new AppError("Missing Slack interaction payload", 400);
  }

  const payload = JSON.parse(payloadRaw) as SlackViewPayload;
  const slackUserId = payload.user?.id;
  const callbackId = payload.view?.callback_id;

  if (
    !slackUserId ||
    (callbackId !== BOOK_ROOM_CALLBACK && callbackId !== CANCEL_ROOM_CALLBACK)
  ) {
    throw new AppError("Unsupported Slack interaction payload", 400);
  }

  if (callbackId === CANCEL_ROOM_CALLBACK) {
    if (payload.type === "block_actions") {
      return NextResponse.json({});
    }

    if (payload.type !== "view_submission") {
      return NextResponse.json({});
    }

    const values = payload.view?.state?.values ?? {};
    const privateMetadata = payload.view?.private_metadata
      ? JSON.parse(payload.view.private_metadata)
      : {};
    const internalUserId =
      typeof privateMetadata.userId === "string" && privateMetadata.userId
        ? privateMetadata.userId
        : (await resolveOrLinkSlackUser(slackUserId)).id;
    const channelId =
      typeof privateMetadata.channelId === "string" ? privateMetadata.channelId : "";
    const bookingIds = getSelectedBookingIdsFromState(values).filter(
      (bookingId) => bookingId !== "__no_bookings__" && bookingId !== "__loading__",
    );
    const cancelableBookings = await getCancelableBookings(internalUserId);
    const selectedBookings = cancelableBookings.filter((booking) =>
      bookingIds.includes(booking.id),
    );

    if (bookingIds.length === 0) {
      return NextResponse.json({
        response_action: "errors",
        errors: {
          booking_select_block: "Please select at least one booking to cancel",
        },
      });
    }

    try {
      await Promise.all(
        bookingIds.map((bookingId) =>
          cancelBooking({
            booking_id: bookingId,
            actor_user_id: internalUserId,
            source: "SLACK",
          }),
        ),
      );
    } catch (error) {
      return NextResponse.json({
        response_action: "errors",
        errors: {
          booking_select_block:
            error instanceof Error
              ? error.message
              : "Failed to cancel selected bookings",
        },
      });
    }

    if (channelId) {
      const summaryText =
        selectedBookings.length === 1
          ? `<@${slackUserId}> cancelled ${selectedBookings[0].rooms?.name || selectedBookings[0].room_name_snapshot || "Deleted room"} for ${formatSlackDisplayDateTime(selectedBookings[0].start_time)} to ${formatSlackDisplayDateTime(selectedBookings[0].end_time)}.`
          : `<@${slackUserId}> cancelled ${selectedBookings.length} room bookings.`;
      const detailLines = selectedBookings
        .map((booking) => {
          const roomName =
            booking.rooms?.name || booking.room_name_snapshot || "Deleted room";

          return `• *${roomName}* for *${formatSlackDisplayDateTime(booking.start_time)}* to *${formatSlackDisplayDateTime(booking.end_time)}*`;
        })
        .join("\n");

      void postSlackChannelMessage({
        channelId,
        text: summaryText,
        blocks: [
          {
            type: "section",
            text: {
              type: "mrkdwn",
              text:
                selectedBookings.length === 1
                  ? summaryText.replace(" for ", " *for* ").replace(" to ", " *to* ")
                  : `${summaryText}\n${detailLines}`,
            },
          },
        ],
      }).catch(() => {
        // Do not fail the modal submission if the follow-up channel post is slow or rejected.
      });
    }

    return NextResponse.json({
      response_action: "clear",
    });
  }

  if (payload.type === "block_actions") {
    const values = payload.view?.state?.values ?? {};
    const { startTime, endTime } = getSelectedTimeRangeFromState({
      values,
      actions: payload.actions,
    });
    const selectedRoomId = getRoomSelectionFromState(values);
    const privateMetadata = payload.view?.private_metadata
      ? JSON.parse(payload.view.private_metadata)
      : {};

    if (payload.view?.id) {
      const viewId = payload.view.id;
      const viewHash = payload.view.hash;

      void (async () => {
        const updatedView = await buildBookingModalView({
          startTime,
          endTime,
          selectedRoomId,
          channelId:
            typeof privateMetadata.channelId === "string"
              ? privateMetadata.channelId
              : undefined,
          userId:
            typeof privateMetadata.userId === "string"
              ? privateMetadata.userId
              : undefined,
        });

        await updateSlackModal({
          viewId,
          hash: viewHash,
          view: updatedView,
        });
      })().catch(() => {
        // Do not fail the interaction acknowledgement if modal refresh is slow.
      });
    }

    return NextResponse.json({});
  }

  if (payload.type !== "view_submission") {
    return NextResponse.json({});
  }

  const values = payload.view?.state?.values ?? {};
  const { startTime, endTime } = getSelectedTimeRangeFromState({ values });
  const roomId = getRoomSelectionFromState(values);
  const roomLabel = getRoomSelectionLabelFromState(values);
  const privateMetadata = payload.view?.private_metadata
    ? JSON.parse(payload.view.private_metadata)
    : {};
  const internalUserId =
    typeof privateMetadata.userId === "string" && privateMetadata.userId
      ? privateMetadata.userId
      : (await resolveOrLinkSlackUser(slackUserId)).id;
  const channelId =
    typeof privateMetadata.channelId === "string" ? privateMetadata.channelId : "";

  const validationErrors = getSlackValidationErrors({ startTime, endTime });
  if (validationErrors) {
    return NextResponse.json({
      response_action: "errors",
      errors: validationErrors,
    });
  }

  if (!roomId || roomId === "__no_room_options__") {
    return NextResponse.json({
      response_action: "errors",
      errors: { room_select_block: "Please select an available room" },
    });
  }

  if (!startTime || !endTime) {
    return NextResponse.json({
      response_action: "errors",
      errors: {
        start_time_block: "Please select valid start and end time",
      },
    });
  }

  try {
    await createBooking({
      room_id: roomId,
      user_id: internalUserId,
      start_time: startTime,
      end_time: endTime,
      source: "SLACK",
    });
  } catch (error) {
    if (error instanceof AppError) {
      const message = error.message;

      if (
        message === "You can not book on the past date." ||
        message.startsWith("Start time must be current time") ||
        message === "Invalid date format"
      ) {
        return NextResponse.json({
          response_action: "errors",
          errors: { start_time_block: message },
        });
      }

      if (message.includes("end time") || message.includes("start time")) {
        return NextResponse.json({
          response_action: "errors",
          errors: { end_time_block: message },
        });
      }

      if (message.includes("Room")) {
        return NextResponse.json({
          response_action: "errors",
          errors: { room_select_block: message },
        });
      }
    }

    throw error;
  }

  if (channelId) {
    void postSlackChannelMessage({
      channelId,
      text: `<@${slackUserId}> booked ${roomLabel} for ${formatSlackDisplayDateTime(startTime)} to ${formatSlackDisplayDateTime(endTime)}.`,
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `<@${slackUserId}> booked *${roomLabel}* for *${formatSlackDisplayDateTime(startTime)}* to *${formatSlackDisplayDateTime(endTime)}*.`,
          },
        },
      ],
    }).catch(() => {
      // Do not fail the modal submission if the follow-up channel post is slow or rejected.
    });
  }

  return NextResponse.json({
    response_action: "clear",
  });
};
