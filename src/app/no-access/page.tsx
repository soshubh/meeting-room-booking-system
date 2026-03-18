export default function NoAccessPage() {
  return (
    <main className="shell">
      <section className="panel" style={{ maxWidth: 760, margin: "8vh auto" }}>
        <p className="eyebrow">Access Restricted</p>
        <h1 id="no-access-title">You do not have access</h1>
        <p id="no-access-message" className="lead">
          This workspace is private. Use your approved company Slack workspace
          account to continue.
        </p>
        <div className="action-row">
          <a className="button button-primary" href="/">
            Back To Login
          </a>
        </div>
      </section>
      <script
        dangerouslySetInnerHTML={{
          __html: `(function(){const params=new URLSearchParams(window.location.search);const title=params.get("title");const message=params.get("message");if(title){document.getElementById("no-access-title").textContent=title;}if(message){document.getElementById("no-access-message").textContent=message;}})();`,
        }}
      />
    </main>
  );
}
