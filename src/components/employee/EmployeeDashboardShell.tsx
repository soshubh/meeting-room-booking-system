import Script from "next/script";

export function EmployeeDashboardShell() {
  return (
    <>
      <main className="employee-app shell">
        <header className="employee-topbar">
          <div className="employee-topbar__brand">
            <span className="employee-topbar__badge">Employee</span>
            <div>
              <p className="employee-topbar__label">Meeting room booking</p>
              <h1>Reserve rooms without the clutter</h1>
            </div>
          </div>
          <button
            id="employee-logout-button"
            className="button-secondary employee-topbar__logout"
            type="button"
          >
            Logout
          </button>
        </header>

        <div id="employee-message" className="message"></div>

        <section id="employee-dashboard" className="employee-layout">
          <section className="employee-main">
            <section className="employee-hero panel">
              <div className="employee-hero__copy">
                <p className="eyebrow">Workspace Access</p>
                <h2>Book a room around your day, not around the UI.</h2>
                <p className="lead">
                  Pick a time range, see what is free, and reserve a room in a
                  couple of clicks.
                </p>
              </div>
              <div className="employee-hero__meta">
                <p id="employee-name" className="employee-identity__name"></p>
                <p id="employee-email" className="employee-identity__meta"></p>
                <p id="employee-user-id" className="employee-identity__id"></p>
              </div>
            </section>

            <section className="employee-stats">
              <article className="employee-stat panel">
                <span className="employee-stat__label">Rooms loaded</span>
                <strong id="employee-stat-rooms" className="employee-stat__value">
                  0
                </strong>
              </article>
              <article className="employee-stat panel">
                <span className="employee-stat__label">Visible availability</span>
                <strong
                  id="employee-stat-availability"
                  className="employee-stat__value"
                >
                  0
                </strong>
              </article>
              <article className="employee-stat panel">
                <span className="employee-stat__label">My active bookings</span>
                <strong
                  id="employee-stat-bookings"
                  className="employee-stat__value"
                >
                  0
                </strong>
              </article>
            </section>

            <section className="panel employee-panel">
              <div className="employee-panel__header">
                <div>
                  <p className="employee-section-kicker">Availability</p>
                  <h2>Find available rooms</h2>
                </div>
              </div>

              <form id="availability-form" className="form-grid">
                <div className="form-grid two">
                  <label>
                    Start time
                    <input
                      id="availability-start"
                      type="datetime-local"
                      required
                    />
                  </label>
                  <label>
                    End time
                    <input id="availability-end" type="datetime-local" required />
                  </label>
                </div>
                <div className="action-row">
                  <button className="primary" type="submit">
                    Check availability
                  </button>
                  <button
                    id="availability-reset-button"
                    className="ghost"
                    type="button"
                  >
                    Clear
                  </button>
                </div>
              </form>
            </section>

            <section className="panel employee-panel">
              <div className="employee-panel__header">
                <div>
                  <p className="employee-section-kicker">Rooms</p>
                  <h2>Available and booked rooms</h2>
                </div>
              </div>
              <div
                id="availability-results"
                className="employee-room-grid cards-grid"
              ></div>
            </section>
          </section>

          <aside className="employee-sidebar">
            <section className="panel employee-panel employee-panel--compact">
              <div className="employee-panel__header">
                <div>
                  <p className="employee-section-kicker">Bookings</p>
                  <h2 id="employee-booking-form-title">Edit my booking</h2>
                </div>
              </div>

              <form id="employee-booking-form" className="form-grid">
                <input type="hidden" id="employee-booking-id" />
                <label>
                  Room
                  <select id="employee-booking-room-id"></select>
                </label>
                <div className="form-grid two">
                  <label>
                    Start time
                    <input
                      id="employee-booking-start-time"
                      type="datetime-local"
                      required
                    />
                  </label>
                  <label>
                    End time
                    <input
                      id="employee-booking-end-time"
                      type="datetime-local"
                      required
                    />
                  </label>
                </div>
                <div className="action-row">
                  <button className="primary" type="submit">
                    Save changes
                  </button>
                  <button
                    id="employee-booking-reset-button"
                    className="ghost"
                    type="button"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </section>

            <section className="panel employee-panel employee-panel--compact">
              <div className="employee-panel__header">
                <div>
                  <p className="employee-section-kicker">My schedule</p>
                  <h2>My bookings</h2>
                </div>
              </div>
              <div id="my-bookings-list" className="employee-bookings-list"></div>
            </section>
          </aside>
        </section>
      </main>

      <Script
        src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"
        strategy="beforeInteractive"
      />
      <Script src="/common.js" strategy="beforeInteractive" />
      <Script src="/employee.js" strategy="afterInteractive" />
    </>
  );
}
