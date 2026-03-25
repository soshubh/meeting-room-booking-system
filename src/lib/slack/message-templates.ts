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
          "• Use `/bookroom` to book a room.\n" +
          "• Use `/cancelroom` to cancel your active bookings.",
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
