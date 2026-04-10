export type SlackCommandBody = {
  token?: string;
  team_id?: string;
  team_domain?: string;
  channel_id?: string;
  channel_name?: string;
  user_id?: string;
  user_name?: string;
  command?: string;
  text?: string;
  trigger_id?: string;
  response_url?: string;
};

export type SlackUserInfoResponse = {
  ok: boolean;
  error?: string;
  user?: {
    id: string;
    deleted?: boolean;
    is_bot?: boolean;
    real_name?: string;
    profile?: {
      email?: string;
      real_name?: string;
      display_name?: string;
    };
  };
};

export type SlackUsersListResponse = {
  ok: boolean;
  error?: string;
  members?: Array<NonNullable<SlackUserInfoResponse["user"]>>;
  response_metadata?: {
    next_cursor?: string;
  };
};
