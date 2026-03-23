import { NextResponse } from "next/server";
import { AppError } from "@/lib/utils/app-error";
import {
  openSlackModal,
  postSlackChannelMessage,
  resolveOrLinkSlackUser,
} from "@/lib/services/slack-user.service";
import { getRoomAvailability } from "@/lib/services/room.service";
import { createBooking } from "@/lib/services/booking.service";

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
const SLACK_DISPLAY_TIME_ZONE = "Asia/Kolkata";
const SLACK_BOOKING_PAST_GRACE_MINUTES = 5;
const SLACK_MIN_BOOKING_DURATION_MINUTES = 5;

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
  });

  return rooms
    .filter((room) => room.is_available)
    .slice(0, 100)
    .map((room) => ({
      text: {
        type: "plain_text",
        text: `${room.name} | ${room.location || "No location"} | cap ${room.capacity}`,
      },
      value: room.id,
    }));
};

const buildBookingModalView = async ({
  startTime,
  endTime,
  selectedRoomId,
  channelId,
}: {
  startTime?: string;
  endTime?: string;
  selectedRoomId?: string;
  channelId?: string;
}) => {
  const roomOptions =
    startTime && endTime ? await getRoomOptions({ startTime, endTime }) : [];
  const selectedRoomOption =
    selectedRoomId && roomOptions.length > 0
      ? roomOptions.find((option) => option.value === selectedRoomId)
      : undefined;

  return {
    type: "modal",
    callback_id: BOOK_ROOM_CALLBACK,
    private_metadata: JSON.stringify({
      startTime,
      endTime,
      channelId,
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
        optional: roomOptions.length === 0,
        label: { type: "plain_text", text: "Available room" },
        element: {
          type: "static_select",
          action_id: "room_select",
          placeholder: {
            type: "plain_text",
            text:
              roomOptions.length > 0
                ? "Choose a room"
                : "Pick valid start and end time first",
          },
          options:
            roomOptions.length > 0
              ? roomOptions
              : [
                  {
                    text: { type: "plain_text", text: "No room options yet" },
                    value: "__no_room_options__",
                  },
                ],
          initial_option: selectedRoomOption,
        },
      },
    ],
  };
};

export const slackCommandHandler = async (form: URLSearchParams) => {
  const slackUserId = form.get("user_id");
  const triggerId = form.get("trigger_id");
  const channelId = form.get("channel_id") || "";

  if (!slackUserId || !triggerId) {
    throw new AppError("Missing Slack user or trigger id", 400);
  }

  const view = await buildBookingModalView({ channelId });

  await openSlackModal({
    triggerId,
    title: "Book Room",
    callbackId: BOOK_ROOM_CALLBACK,
    blocks: view.blocks as Array<Record<string, unknown>>,
    privateMetadata: JSON.stringify({ channelId }),
  });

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

  if (!slackUserId || callbackId !== BOOK_ROOM_CALLBACK) {
    throw new AppError("Unsupported Slack interaction payload", 400);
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

    const updatedView = await buildBookingModalView({
      startTime,
      endTime,
      selectedRoomId,
      channelId:
        typeof privateMetadata.channelId === "string"
          ? privateMetadata.channelId
          : undefined,
    });

    return NextResponse.json({
      response_action: "update",
      view: updatedView,
    });
  }

  if (payload.type !== "view_submission") {
    return NextResponse.json({});
  }

  const internalUser = await resolveOrLinkSlackUser(slackUserId);
  const values = payload.view?.state?.values ?? {};
  const { startTime, endTime } = getSelectedTimeRangeFromState({ values });
  const roomId = getRoomSelectionFromState(values);
  const roomLabel = getRoomSelectionLabelFromState(values);
  const privateMetadata = payload.view?.private_metadata
    ? JSON.parse(payload.view.private_metadata)
    : {};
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

  try {
    await createBooking({
      room_id: roomId,
      user_id: internalUser.id,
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
    await postSlackChannelMessage({
      channelId,
      text: `<@${slackUserId}> booked ${roomLabel} from ${formatSlackDisplayDateTime(startTime)} to ${formatSlackDisplayDateTime(endTime)}.`,
      blocks: [
        {
          type: "section",
          text: {
            type: "mrkdwn",
            text: `<@${slackUserId}> booked *${roomLabel}* from *${formatSlackDisplayDateTime(startTime)}* to *${formatSlackDisplayDateTime(endTime)}*.`,
          },
        },
      ],
    });
  }

  return NextResponse.json({
    response_action: "clear",
  });
};
