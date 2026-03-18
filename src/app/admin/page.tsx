import Script from "next/script";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminPage() {
  return (
    <>
      <main className="shell app-shell minimal-app">
        <header className="minimal-topbar">
          <div>
            <p className="minimal-kicker">Super admin</p>
            <h1 className="minimal-title">Admin</h1>
          </div>
          <div className="action-row">
            <Button
              id="admin-refresh-button"
              variant="outline"
              size="lg"
              className="rounded-full px-5"
              type="button"
            >
              Refresh
            </Button>
            <Button
              id="admin-logout-button"
              variant="outline"
              size="lg"
              className="rounded-full px-5"
              type="button"
            >
              Logout
            </Button>
          </div>
        </header>

        <div className="identity-strip">
          <span id="admin-name"></span>
          <span id="admin-email"></span>
          <span id="admin-user-id"></span>
        </div>

        <div id="admin-message" className="message"></div>

        <section id="admin-dashboard" className="admin-layout">
          <aside className="admin-sidebar">
            <Card className="minimal-card">
              <CardHeader>
                <CardTitle id="room-form-title">Room</CardTitle>
              </CardHeader>
              <CardContent>
                <form id="room-form" className="form-grid">
                  <input type="hidden" id="room-id" />
                  <div className="grid gap-2">
                    <Label htmlFor="room-name">Name</Label>
                    <Input id="room-name" required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="room-location">Location</Label>
                    <Input id="room-location" required />
                  </div>
                  <div className="form-grid two">
                    <div className="grid gap-2">
                      <Label htmlFor="room-capacity">Capacity</Label>
                      <Input id="room-capacity" type="number" min="1" required />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="room-status">Status</Label>
                      <select id="room-status" className="native-select">
                        <option value="ACTIVE">Active</option>
                        <option value="INACTIVE">Inactive</option>
                        <option value="MAINTENANCE">Maintenance</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label>Amenities</Label>
                    <div id="amenity-options" className="checkbox-grid"></div>
                  </div>
                  <div className="action-row">
                    <Button className="rounded-full px-5" type="submit">
                      Save
                    </Button>
                    <Button
                      id="room-reset-button"
                      variant="outline"
                      className="rounded-full px-5"
                      type="button"
                    >
                      Reset
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="minimal-card">
              <CardHeader>
                <CardTitle id="booking-form-title">Booking</CardTitle>
              </CardHeader>
              <CardContent>
                <form id="booking-form" className="form-grid">
                  <input type="hidden" id="booking-id" />
                  <div className="grid gap-2">
                    <Label htmlFor="booking-room-id">Room</Label>
                    <select id="booking-room-id" className="native-select"></select>
                  </div>
                  <div className="form-grid two">
                    <div className="grid gap-2">
                      <Label htmlFor="booking-start-time">Start</Label>
                      <Input
                        id="booking-start-time"
                        type="datetime-local"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="booking-end-time">End</Label>
                      <Input
                        id="booking-end-time"
                        type="datetime-local"
                        required
                      />
                    </div>
                  </div>
                  <div className="action-row">
                    <Button className="rounded-full px-5" type="submit">
                      Save
                    </Button>
                    <Button
                      id="booking-reset-button"
                      variant="outline"
                      className="rounded-full px-5"
                      type="button"
                    >
                      Reset
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </aside>

          <section className="admin-main">
            <div className="admin-stats">
              <Card className="minimal-card">
                <CardContent className="stat-block">
                  <span className="stat-label">Rooms</span>
                  <span id="rooms-count" className="stat-value">
                    0
                  </span>
                </CardContent>
              </Card>
              <Card className="minimal-card">
                <CardContent className="stat-block">
                  <span className="stat-label">Bookings</span>
                  <span id="bookings-count" className="stat-value">
                    0
                  </span>
                </CardContent>
              </Card>
              <Card className="minimal-card">
                <CardContent className="stat-block">
                  <span className="stat-label">Logs</span>
                  <span id="logs-count" className="stat-value">
                    0
                  </span>
                </CardContent>
              </Card>
            </div>

            <Card className="minimal-card">
              <CardHeader>
                <CardTitle>Rooms</CardTitle>
              </CardHeader>
              <CardContent>
                <div id="rooms-grid" className="cards-grid"></div>
              </CardContent>
            </Card>

            <Card className="minimal-card">
              <CardHeader>
                <CardTitle>Bookings</CardTitle>
              </CardHeader>
              <CardContent>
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
              </CardContent>
            </Card>

            <Card className="minimal-card">
              <CardHeader>
                <CardTitle>Logs</CardTitle>
              </CardHeader>
              <CardContent>
                <div id="logs-list" className="content-stack"></div>
              </CardContent>
            </Card>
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
