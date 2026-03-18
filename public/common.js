(function () {
  let supabaseClient;
  let authConfig;

  const fetchJson = async (url, options = {}) => {
    const response = await fetch(url, options);
    const payload = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(payload.message || "Request failed");
    }

    return payload.data;
  };

  const ensureAuthConfig = async () => {
    if (authConfig) {
      return authConfig;
    }

    authConfig = await fetchJson("/api/auth/config");
    return authConfig;
  };

  const ensureSupabaseClient = async () => {
    if (supabaseClient) {
      return supabaseClient;
    }

    const config = await ensureAuthConfig();
    supabaseClient = window.supabase.createClient(
      config.supabaseUrl,
      config.supabaseAnonKey,
    );
    return supabaseClient;
  };

  const formatDateTime = (value) => {
    if (!value) {
      return "-";
    }

    return new Date(value).toLocaleString();
  };

  const statusClass = (value) =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");

  const setMessage = (node, type, text) => {
    if (node) {
      node.className = `message visible ${type}`;
      node.textContent = text;
    }

    if (window.appToast) {
      window.appToast(type, text);
    }
  };

  const clearMessage = (node) => {
    if (!node) {
      return;
    }

    node.className = "message";
    node.textContent = "";
  };

  const redirectToNoAccess = (details) => {
    const params = new URLSearchParams();

    if (details?.title) {
      params.set("title", details.title);
    }

    if (details?.message) {
      params.set("message", details.message);
    }

    window.location.href = `/no-access?${params.toString()}`;
  };

  const getSession = async () => {
    const client = await ensureSupabaseClient();
    const {
      data: { session },
    } = await client.auth.getSession();
    return session;
  };

  const getAccessToken = async () => {
    const session = await getSession();
    return session?.access_token || null;
  };

  const fetchAuthed = async (url, options = {}) => {
    const token = await getAccessToken();

    if (!token) {
      throw new Error("You must sign in first.");
    }

    const headers = new Headers(options.headers || {});
    headers.set("Authorization", `Bearer ${token}`);

    if (!headers.has("Content-Type") && options.body) {
      headers.set("Content-Type", "application/json");
    }

    return fetchJson(url, {
      ...options,
      headers,
    });
  };

  const getCurrentUser = async () => fetchAuthed("/api/auth/me");

  const signInWithSlack = async (redirectPath) => {
    const client = await ensureSupabaseClient();
    const config = await ensureAuthConfig();
    const queryParams = {};
    const runtimeAppUrl =
      typeof window !== "undefined" ? window.location.origin : config.appUrl;

    if (config.slackTeamId) {
      queryParams.team = config.slackTeamId;
    }

    await client.auth.signInWithOAuth({
      provider: "slack_oidc",
      options: {
        redirectTo: `${runtimeAppUrl}${redirectPath}`,
        queryParams,
      },
    });
  };

  const signOut = async () => {
    const client = await ensureSupabaseClient();
    const result = await client.auth.signOut();
    return result;
  };

  const onAuthStateChange = async (callback) => {
    const client = await ensureSupabaseClient();
    return client.auth.onAuthStateChange((_event, session) => {
      callback(session);
    });
  };

  window.appCommon = {
    clearMessage,
    ensureSupabaseClient,
    fetchAuthed,
    fetchJson,
    formatDateTime,
    getAccessToken,
    getCurrentUser,
    getSession,
    onAuthStateChange,
    redirectToNoAccess,
    setMessage,
    signInWithSlack,
    signOut,
    statusClass,
  };
})();
