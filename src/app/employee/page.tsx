"use client";

import { EmployeeAvailabilityPanel } from "@/components/employee/EmployeeAvailabilityPanel";
import { AvailableRoomsPanel } from "@/components/employee/AvailableRoomsPanel";
import { EmployeeBookingsPanel } from "@/components/employee/EmployeeBookingsPanel";
import { EmployeeEditBookingDialog } from "@/components/employee/EmployeeEditBookingDialog";
import { EmployeeHeader } from "@/components/employee/EmployeeHeader";
import { Card, CardContent } from "@/components/ui/card";
import { useEmployeeDashboard } from "@/hooks/use-employee-dashboard";
import { useEmployeeSession } from "@/hooks/use-employee-session";
import "@/app/employee-theme.css";

export default function EmployeePage() {
  const { user, authLoading, logout } = useEmployeeSession();
  const dashboard = useEmployeeDashboard(Boolean(user));

  if (authLoading) {
    return (
      <main className="shell app-shell minimal-app employee-theme">
        <Card className="minimal-card">
          <CardContent className="pt-6">Loading...</CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="shell app-shell minimal-app employee-viewport employee-theme">
      <EmployeeHeader showSearch={false} user={user} onLogout={() => void logout()} />

      <section className="workspace-grid employee-grid">
        <div className="workspace-main">
          <EmployeeAvailabilityPanel
            start={dashboard.availabilityStart}
            end={dashboard.availabilityEnd}
            onStartChange={dashboard.setAvailabilityStart}
            onEndChange={dashboard.setAvailabilityEnd}
            onClear={dashboard.clearAvailability}
          />

          <AvailableRoomsPanel
            rooms={dashboard.availability}
            loading={dashboard.loadingAvailability}
            message={dashboard.availabilityValidationMessage}
            lockedMessage={dashboard.availabilityLockedMessage}
            bookingInFlight={dashboard.bookingRequestInFlight}
            interactionsDisabled={dashboard.availabilitySelectionHasBookingConflict}
            onBook={(roomId) => void dashboard.bookRoom(roomId)}
          />
        </div>

        <aside className="workspace-side">
          <EmployeeBookingsPanel
            bookings={dashboard.bookings}
            rooms={dashboard.rooms}
            pendingCancelBookingId={dashboard.pendingCancelBookingId}
            onEdit={dashboard.openEdit}
            onCancel={(bookingId) => void dashboard.cancelBooking(bookingId)}
          />
        </aside>
      </section>

      <EmployeeEditBookingDialog
        open={dashboard.isEditOpen}
        rooms={dashboard.rooms}
        saving={dashboard.savingBooking}
        form={dashboard.editForm}
        onOpenChange={(open) => {
          if (!open) {
            dashboard.closeEdit();
          }
        }}
        onFormChange={dashboard.setEditForm}
        onSave={dashboard.saveEdit}
      />
    </main>
  );
}
