import Script from "next/script";

export default function AdminPage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;1,9..40,300&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #0a0a0f;
          --surface: #111118;
          --surface-2: #18181f;
          --border: rgba(255,255,255,0.07);
          --border-bright: rgba(255,255,255,0.14);
          --accent: #818cf8;
          --accent-dim: rgba(129,140,248,0.12);
          --accent-glow: rgba(129,140,248,0.4);
          --accent-2: #f472b6;
          --accent-2-dim: rgba(244,114,182,0.12);
          --text: #f0f0f5;
          --text-muted: rgba(240,240,245,0.5);
          --text-hint: rgba(240,240,245,0.28);
          --danger: #f87171;
          --danger-dim: rgba(248,113,113,0.12);
          --success: #6ee7b7;
          --success-dim: rgba(110,231,183,0.12);
          --warning: #fbbf24;
          --radius: 16px;
          --radius-sm: 10px;
          --sidebar-w: 300px;
        }

        html, body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; min-height: 100vh; }

        /* ─── AMBIENT GLOWS ─── */
        body::before {
          content: '';
          position: fixed; top: -20vh; left: -10vw;
          width: 60vw; height: 60vh;
          background: radial-gradient(ellipse, rgba(129,140,248,0.055) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
        }
        body::after {
          content: '';
          position: fixed; bottom: -10vh; right: -5vw;
          width: 50vw; height: 50vh;
          background: radial-gradient(ellipse, rgba(244,114,182,0.04) 0%, transparent 70%);
          pointer-events: none; z-index: 0;
        }

        .shell {
          position: relative; z-index: 1;
          max-width: 1400px; margin: 0 auto;
          padding: 40px 32px 80px;
        }

        /* ─── HEADER ─── */
        .dashboard-header {
          display: flex; align-items: flex-start; justify-content: space-between;
          padding-bottom: 40px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 40px;
          gap: 24px;
        }

        .eyebrow {
          font-family: 'Syne', sans-serif;
          font-size: 11px; font-weight: 600;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--accent); margin-bottom: 12px;
          display: flex; align-items: center; gap: 8px;
        }
        .eyebrow::before {
          content: '';
          display: inline-block; width: 6px; height: 6px;
          background: var(--accent); border-radius: 50%;
          box-shadow: 0 0 8px var(--accent-glow);
          animation: pulse 2s infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.6; transform: scale(0.85); }
        }

        .dashboard-header h1 {
          font-family: 'Syne', sans-serif;
          font-size: clamp(28px, 4vw, 46px); font-weight: 800;
          line-height: 1.08; letter-spacing: -0.03em;
          margin-bottom: 12px;
        }

        .lead {
          font-size: 15px; color: var(--text-muted);
          font-weight: 300; line-height: 1.6;
        }

        .muted { font-size: 14px; color: var(--text-muted); margin-top: 6px; }
        .hint  { font-size: 12px; color: var(--text-hint);  margin-top: 4px; }

        .header-actions { display: flex; gap: 10px; padding-top: 6px; align-items: center; }

        /* ─── BUTTONS ─── */
        button, .button {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 500;
          border: none; cursor: pointer;
          border-radius: var(--radius-sm);
          padding: 10px 20px;
          transition: all 0.2s ease;
          display: inline-flex; align-items: center; gap: 7px;
        }

        .primary {
          background: var(--accent); color: #0a0a0f;
          font-weight: 700;
          box-shadow: 0 0 20px var(--accent-glow);
          letter-spacing: -0.01em;
        }
        .primary:hover {
          filter: brightness(1.15);
          box-shadow: 0 0 32px var(--accent-glow);
          transform: translateY(-1px);
        }

        .button-secondary, .secondary {
          background: var(--surface-2);
          color: var(--text-muted);
          border: 1px solid var(--border-bright);
        }
        .button-secondary:hover, .secondary:hover {
          border-color: var(--accent);
          color: var(--accent);
          background: var(--accent-dim);
        }

        .ghost {
          background: transparent;
          color: var(--text-hint);
          border: 1px solid var(--border);
        }
        .ghost:hover {
          border-color: var(--border-bright);
          color: var(--text-muted);
        }

        .danger-btn {
          background: var(--danger-dim);
          color: var(--danger);
          border: 1px solid rgba(248,113,113,0.2);
        }
        .danger-btn:hover {
          background: rgba(248,113,113,0.2);
        }

        /* ─── MESSAGE ─── */
        .message:not(:empty) {
          background: var(--accent-dim);
          border: 1px solid rgba(129,140,248,0.25);
          border-radius: var(--radius-sm);
          padding: 14px 18px;
          font-size: 14px; color: var(--accent);
          margin-bottom: 28px;
        }

        /* ─── DASHBOARD LAYOUT ─── */
        .dashboard-grid {
          display: grid;
          grid-template-columns: var(--sidebar-w) 1fr;
          gap: 24px;
          align-items: start;
        }
        @media (max-width: 1024px) { .dashboard-grid { grid-template-columns: 1fr; } }

        .sidebar { display: flex; flex-direction: column; gap: 18px; position: sticky; top: 32px; }
        .content-stack { display: flex; flex-direction: column; gap: 20px; }

        /* ─── PANELS ─── */
        .panel {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 24px;
          position: relative; overflow: hidden;
          transition: border-color 0.2s;
        }
        .panel::after {
          content: '';
          position: absolute; top: 0; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, var(--accent), transparent);
          opacity: 0; transition: opacity 0.3s;
        }
        .panel:hover::after { opacity: 0.4; }
        .panel:hover { border-color: var(--border-bright); }

        .panel h2 {
          font-family: 'Syne', sans-serif;
          font-size: 14px; font-weight: 700;
          letter-spacing: -0.005em;
          margin-bottom: 20px; color: var(--text);
          display: flex; align-items: center; gap: 8px;
        }
        .panel h2::after {
          content: ''; flex: 1; height: 1px;
          background: var(--border);
        }

        /* ─── FORMS ─── */
        .form-grid { display: flex; flex-direction: column; gap: 14px; }
        .form-grid.two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }

        label {
          display: flex; flex-direction: column; gap: 6px;
          font-size: 11px; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.1em;
          color: var(--text-hint);
        }

        input, select {
          font-family: 'DM Sans', sans-serif;
          font-size: 14px; font-weight: 400;
          color: var(--text);
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 10px 13px;
          outline: none; width: 100%;
          transition: border-color 0.2s, box-shadow 0.2s;
          appearance: none;
        }
        input:focus, select:focus {
          border-color: var(--accent);
          box-shadow: 0 0 0 3px var(--accent-dim);
        }
        input[type="datetime-local"]::-webkit-calendar-picker-indicator {
          filter: invert(0.4) sepia(1) hue-rotate(200deg) saturate(1.5);
          cursor: pointer;
        }
        select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(240,240,245,0.3)' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 12px center;
          padding-right: 34px;
        }

        .action-row {
          display: flex; align-items: center; gap: 8px;
          padding-top: 2px;
        }

        /* ─── CHECKBOX GRID ─── */
        .checkbox-grid {
          display: grid; grid-template-columns: 1fr 1fr;
          gap: 8px; margin-top: 8px;
        }
        .checkbox-grid label {
          flex-direction: row; align-items: center;
          font-size: 12px; text-transform: none; letter-spacing: 0;
          color: var(--text-muted); gap: 8px; cursor: pointer;
          background: var(--surface-2); border: 1px solid var(--border);
          border-radius: 8px; padding: 8px 10px;
          transition: all 0.15s;
        }
        .checkbox-grid label:hover {
          border-color: var(--accent);
          color: var(--accent);
        }
        .checkbox-grid input[type="checkbox"] {
          width: auto; padding: 0;
          accent-color: var(--accent);
        }

        /* ─── STATS ─── */
        .stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        .stat-card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 22px 24px;
          display: flex; flex-direction: column; gap: 6px;
          position: relative; overflow: hidden;
          transition: border-color 0.2s, transform 0.2s;
        }
        .stat-card:hover {
          border-color: var(--accent);
          transform: translateY(-2px);
        }
        .stat-card::before {
          content: '';
          position: absolute; bottom: 0; left: 0; right: 0; height: 2px;
          background: linear-gradient(90deg, var(--accent), var(--accent-2));
          opacity: 0; transition: opacity 0.2s;
        }
        .stat-card:hover::before { opacity: 1; }
        .stat-label {
          font-size: 11px; font-weight: 600;
          text-transform: uppercase; letter-spacing: 0.12em;
          color: var(--text-hint);
        }
        .stat-value {
          font-family: 'Syne', sans-serif;
          font-size: 36px; font-weight: 800;
          letter-spacing: -0.04em;
          background: linear-gradient(135deg, var(--text) 40%, var(--accent));
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* ─── ROOMS GRID ─── */
        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
          gap: 14px;
        }

        /* ─── TABLE ─── */
        .table-wrap {
          overflow-x: auto;
          border-radius: var(--radius-sm);
          border: 1px solid var(--border);
        }
        table {
          width: 100%; border-collapse: collapse;
          font-size: 13px;
        }
        thead tr {
          background: var(--surface-2);
          border-bottom: 1px solid var(--border);
        }
        th {
          font-family: 'Syne', sans-serif;
          font-size: 11px; font-weight: 700;
          text-transform: uppercase; letter-spacing: 0.1em;
          color: var(--text-hint);
          padding: 12px 16px; text-align: left;
        }
        tbody tr {
          border-bottom: 1px solid var(--border);
          transition: background 0.15s;
        }
        tbody tr:last-child { border-bottom: none; }
        tbody tr:hover { background: var(--surface-2); }
        td {
          padding: 12px 16px;
          color: var(--text-muted);
          vertical-align: middle;
        }
        td:first-child { color: var(--text); font-weight: 500; }
        .td-actions { display: flex; gap: 6px; }

        /* ─── BADGE ─── */
        .badge {
          display: inline-block;
          font-size: 10px; font-weight: 700;
          letter-spacing: 0.08em; text-transform: uppercase;
          padding: 3px 9px; border-radius: 99px;
        }
        .badge-active   { background: var(--success-dim); color: var(--success); }
        .badge-inactive { background: rgba(255,255,255,0.06); color: var(--text-hint); }
        .badge-maintenance { background: rgba(251,191,36,0.12); color: var(--warning); }

        /* ─── LOGS ─── */
        .log-item {
          background: var(--surface-2);
          border: 1px solid var(--border);
          border-left: 3px solid var(--accent);
          border-radius: var(--radius-sm);
          padding: 14px 16px;
          display: flex; align-items: flex-start; gap: 14px;
        }
        .log-icon {
          width: 28px; height: 28px; border-radius: 8px;
          background: var(--accent-dim);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; font-size: 13px;
        }
        .log-body .log-action {
          font-size: 13px; font-weight: 500; color: var(--text);
          margin-bottom: 3px;
        }
        .log-body .log-meta {
          font-size: 11px; color: var(--text-hint);
        }

        /* ─── ANIMATIONS ─── */
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .panel, .stat-card {
          animation: fadeUp 0.45s ease both;
        }
        .stats .stat-card:nth-child(1) { animation-delay: 0.04s; }
        .stats .stat-card:nth-child(2) { animation-delay: 0.09s; }
        .stats .stat-card:nth-child(3) { animation-delay: 0.14s; }
        .sidebar .panel:nth-child(1) { animation-delay: 0.02s; }
        .sidebar .panel:nth-child(2) { animation-delay: 0.07s; }
        .sidebar .panel:nth-child(3) { animation-delay: 0.12s; }
      `}</style>

      <main className="shell">
        <section className="dashboard-header">
          <div>
            <p className="eyebrow">Super Admin</p>
            <h1>
              Rooms, bookings
              <br />
              &amp; audit logs
            </h1>
            <p className="lead">Manage your entire workspace platform.</p>
            <p id="admin-name" className="muted"></p>
            <p id="admin-email" className="muted"></p>
            <p id="admin-user-id" className="hint"></p>
          </div>
          <div className="header-actions">
            <button
              id="admin-refresh-button"
              className="secondary"
              type="button"
            >
              ↺ Refresh
            </button>
            <button
              id="admin-logout-button"
              className="button button-secondary"
              type="button"
            >
              ↩ Logout
            </button>
          </div>
        </section>

        <div id="admin-message" className="message"></div>

        <section
          id="admin-dashboard"
          className="dashboard-grid"
          style={{ display: "grid" }}
        >
          <aside className="sidebar">
            <div className="panel">
              <h2 id="room-form-title">Create room</h2>
              <form id="room-form" className="form-grid">
                <input type="hidden" id="room-id" />
                <label>
                  Room name
                  <input id="room-name" required />
                </label>
                <label>
                  Location
                  <input id="room-location" required />
                </label>
                <div className="form-grid two">
                  <label>
                    Capacity
                    <input id="room-capacity" type="number" min="1" required />
                  </label>
                  <label>
                    Status
                    <select id="room-status">
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                      <option value="MAINTENANCE">Maintenance</option>
                    </select>
                  </label>
                </div>
                <div>
                  <span
                    className="hint"
                    style={{ display: "block", marginBottom: "4px" }}
                  >
                    Amenities
                  </span>
                  <div id="amenity-options" className="checkbox-grid"></div>
                </div>
                <div className="action-row">
                  <button className="primary" type="submit">
                    Save Room
                  </button>
                  <button
                    id="room-reset-button"
                    className="ghost"
                    type="button"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>

            <div className="panel">
              <h2 id="booking-form-title">Edit booking</h2>
              <form id="booking-form" className="form-grid">
                <input type="hidden" id="booking-id" />
                <label>
                  Room
                  <select id="booking-room-id"></select>
                </label>
                <div className="form-grid two">
                  <label>
                    Start time
                    <input
                      id="booking-start-time"
                      type="datetime-local"
                      required
                    />
                  </label>
                  <label>
                    End time
                    <input
                      id="booking-end-time"
                      type="datetime-local"
                      required
                    />
                  </label>
                </div>
                <div className="action-row">
                  <button className="primary" type="submit">
                    Update Booking
                  </button>
                  <button
                    id="booking-reset-button"
                    className="ghost"
                    type="button"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </aside>

          <section className="content-stack">
            <div className="stats">
              <div className="stat-card">
                <span className="stat-label">Rooms</span>
                <span id="rooms-count" className="stat-value">
                  0
                </span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Bookings</span>
                <span id="bookings-count" className="stat-value">
                  0
                </span>
              </div>
              <div className="stat-card">
                <span className="stat-label">Audit Logs</span>
                <span id="logs-count" className="stat-value">
                  0
                </span>
              </div>
            </div>

            <div className="panel">
              <h2>Rooms</h2>
              <div id="rooms-grid" className="cards-grid"></div>
            </div>

            <div className="panel">
              <h2>Bookings</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Room</th>
                      <th>Time</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody id="bookings-table-body"></tbody>
                </table>
              </div>
            </div>

            <div className="panel">
              <h2>Audit Logs</h2>
              <div id="logs-list" className="content-stack"></div>
            </div>
          </section>
        </section>
      </main>

      <Script
        src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
        strategy="beforeInteractive"
      />
      <Script src="/common.js" strategy="beforeInteractive" />
      <Script src="/admin.js" strategy="afterInteractive" />
    </>
  );
}
