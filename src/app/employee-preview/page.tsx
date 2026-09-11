"use client";

import dynamic from "next/dynamic";

// Render sample dates in the browser's timezone and never load auth services.
const EmployeePreview = dynamic(() => import("./EmployeePreview"), { ssr: false });

export default function EmployeePreviewPage() {
  return <EmployeePreview />;
}
