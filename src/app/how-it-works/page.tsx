import { PublicInfoPage } from "@/components/public/PublicInfoPage";

export default function HowItWorksPage() {
  return (
    <PublicInfoPage title="How It Works" description="Booking flow, room states, and rules.">
      <section className="space-y-3">
        <p>You can book a meeting room in two ways:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Via Slack</strong> — Use the <code>/bookroom</code> command
            directly in the GradRight Slack workspace
          </li>
          <li>
            <strong>Via Dashboard</strong> — Log in at the web dashboard and
            book through the interface
          </li>
        </ul>
        <p>
          Both methods require you to be an active member of the GradRight
          Slack organization. Once you select a date and time, available rooms
          will appear as cards for you to choose from.
        </p>
        <p>
          After booking, you can edit or cancel your reservation at any time
          from the dashboard.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Room Status</h2>
        <p>Each room has a status that determines its availability:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            <strong>Available</strong> — Ready to book
          </li>
          <li>
            <strong>Booked</strong> — Currently reserved for the selected time
          </li>
          <li>
            <strong>Inactive</strong> — Not in use and unavailable for booking
          </li>
          <li>
            <strong>Maintenance</strong> — Temporarily unavailable due to
            maintenance
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-semibold">Booking Rules</h2>
        <p>To keep scheduling fair and accurate, the following rules apply:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>You cannot book a room for a date in the past</li>
          <li>The start time must be at least 5 minutes from the current time</li>
          <li>The minimum duration of a booking is 5 minutes</li>
        </ol>
      </section>
    </PublicInfoPage>
  );
}
