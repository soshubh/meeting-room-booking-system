type MaintenanceNoticeParams = {
  startTime: string;
  endTime: string;
};

type SlackDmTemplate =
  | {
      text: string;
      blocks: Array<Record<string, unknown>>;
    };

const buildHelpTemplate = (): SlackDmTemplate => ({
  text: "Meeting Room Bot help",
  blocks: [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text: "*Meeting Room Bot help*",
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          "You can manage meeting room bookings in two ways.",
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          "*Primary method: Slack*\n" +
          "• *Book a room*\n" +
          "  1. Open Slack\n" +
          "  2. Run `/bookroom`\n" +
          "  3. Follow the prompts to choose room, date, and time\n\n" +
          "• *Cancel a booking*\n" +
          "  1. Open Slack\n" +
          "  2. Run `/cancelroom`\n" +
          "  3. Select one or more bookings to cancel",
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          "*Alternative method: Web app*\n" +
          "• Open <https://gradright-booking.vercel.app|gradright-booking.vercel.app>\n" +
          "• Log in using your organization account\n" +
          "• Click `Accept and continue`\n" +
          "• Use the dashboard to book or manage meetings\n\n" +
          "*Cancel via web app*\n" +
          "• Go to `Your Bookings`\n" +
          "• Select the booking\n" +
          "• Click `Cancel`",
      },
    },
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          "*Important notes*\n" +
          "• Default booking duration is 1 hour\n" +
          "• You can extend the booking later if needed",
      },
    },
  ],
});

const buildMaintenanceTemplate = ({
  startTime,
  endTime,
}: MaintenanceNoticeParams): SlackDmTemplate => ({
  text: `Meeting Room Bot maintenance from ${startTime} to ${endTime}`,
  blocks: [
    {
      type: "section",
      text: {
        type: "mrkdwn",
        text:
          "*Meeting Room Bot maintenance notice*\n" +
          `The bot will be under maintenance from *${startTime}* to *${endTime}*.`,
      },
    },
  ],
});

export const slackMessageTemplates = {
  help: buildHelpTemplate,
  maintenance: buildMaintenanceTemplate,
};

export type SlackMessageTemplateName = keyof typeof slackMessageTemplates;
export type SlackMessageTemplateParams = {
  help: undefined;
  maintenance: MaintenanceNoticeParams;
};

export const renderSlackMessageTemplate = <
  T extends SlackMessageTemplateName,
>(
  template: T,
  params: SlackMessageTemplateParams[T],
) => {
  const builder = slackMessageTemplates[template] as (
    params: SlackMessageTemplateParams[T],
  ) => SlackDmTemplate;

  return builder(params);
};
