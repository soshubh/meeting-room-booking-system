import Script from "next/script";

export default function HomePage() {
  return (
    <>
      <main className="shell landing-shell">
        <section className="hero-card">
          <p className="eyebrow">Meeting Room Booking System</p>
          <h1>Continue with Slack</h1>
          <p className="lead">
            Sign in with your company Slack account. We will automatically open
            the right workspace for you based on your access.
          </p>
          <div id="landing-message" className="message"></div>
          <div className="hero-actions">
            <button
              id="landing-login-button"
              className="button button-primary"
              type="button"
            >
              Continue With Slack
            </button>
          </div>
        </section>
      </main>

      <Script
        src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
        strategy="beforeInteractive"
      />
      <Script src="/common.js" strategy="beforeInteractive" />
      <Script id="landing-inline" strategy="afterInteractive">{`
        (function () {
          if (!window.appCommon) {
            window.addEventListener("load", function runLandingInit() {
              if (window.appCommon) {
                window.removeEventListener("load", runLandingInit);
                initLanding();
              }
            });
            return;
          }

          initLanding();

          function initLanding() {
          const {
            clearMessage,
            getCurrentUser,
            getSession,
            onAuthStateChange,
            setMessage,
            signInWithSlack,
          } = window.appCommon;

          const message = document.getElementById("landing-message");
          const loginButton = document.getElementById("landing-login-button");

          const redirectByRole = async () => {
            const session = await getSession();
            if (!session) return;
            const currentUser = await getCurrentUser();
            window.location.href = currentUser.role === "ADMIN" ? "/admin" : "/employee";
          };

          loginButton.addEventListener("click", async () => {
            clearMessage(message);
            try {
              await signInWithSlack("/");
            } catch (error) {
              setMessage(message, "error", error.message);
            }
          });

          onAuthStateChange(() => {
            redirectByRole().catch((error) => {
              setMessage(message, "error", error.message);
            });
          });

          redirectByRole().catch((error) => {
            setMessage(message, "error", error.message);
          });
          }
        })();
      `}</Script>
    </>
  );
}
