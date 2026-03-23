import Link from "next/link";

import { PublicInfoPage } from "@/components/public/PublicInfoPage";

export default function AboutPage() {
  return (
    <PublicInfoPage title="About" description="Internal access and platform policy.">
      <p>
        This tool is an internal platform built exclusively for{" "}
        <strong>
          <Link href="https://gradright.com/" target="_blank" rel="noreferrer">
            GradRight Edtech Private Limited
          </Link>
        </strong>{" "}
        to streamline meeting room booking and management across the
        organization.
      </p>

      <p>
        Access is restricted to GradRight team members only. To use this
        platform, your Slack account must be logged in on your browser and
        associated with the GradRight Slack workspace. If you are not part of
        the GradRight Slack organization, you will not be able to access this
        platform. Unauthorized access is not permitted.
      </p>

      <p>
        For any issues or support, please reach out through your internal Slack
        channel.
      </p>

      <p>Thank you for being part of the GradRight team.</p>
    </PublicInfoPage>
  );
}
