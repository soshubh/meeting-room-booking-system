import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("PROJECT_URL");
const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY");

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error("Missing PROJECT_URL or SERVICE_ROLE_KEY");
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

const ARCHIVE_BUCKET = "audit-archives";
const ARCHIVE_PREFIX = "audit-logs";
const RETENTION_DAYS = 7;
const BATCH_SIZE = 1000;

const buildArchivePath = (date: string) => `${ARCHIVE_PREFIX}/${date}.jsonl`;

const chunk = <T>(items: T[], size: number) => {
  const output: T[][] = [];

  for (let index = 0; index < items.length; index += size) {
    output.push(items.slice(index, index + size));
  }

  return output;
};

Deno.serve(async () => {
  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - RETENTION_DAYS);

    const { data: logs, error: fetchError } = await supabase
      .from("audit_logs")
      .select("*")
      .lt("created_at", cutoff.toISOString())
      .order("created_at", { ascending: true });

    if (fetchError) {
      throw fetchError;
    }

    if (!logs || logs.length === 0) {
      return new Response(
        JSON.stringify({ message: "No logs to archive", archived: 0 }),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    const archiveDate = new Date().toISOString().split("T")[0];
    const archivePath = buildArchivePath(archiveDate);
    const payload = logs.map((row) => JSON.stringify(row)).join("\n");

    const { error: uploadError } = await supabase.storage
      .from(ARCHIVE_BUCKET)
      .upload(archivePath, new Blob([payload], { type: "application/x-ndjson" }), {
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data: verifiedFile, error: downloadError } = await supabase.storage
      .from(ARCHIVE_BUCKET)
      .download(archivePath);

    if (downloadError || !verifiedFile) {
      throw new Error("Upload verification failed. Skipping delete.");
    }

    let deleted = 0;
    for (const ids of chunk(
      logs.map((row) => row.id as string),
      BATCH_SIZE,
    )) {
      const { error: deleteError } = await supabase
        .from("audit_logs")
        .delete()
        .in("id", ids);

      if (deleteError) {
        throw deleteError;
      }

      deleted += ids.length;
    }

    return new Response(
      JSON.stringify({
        archived: logs.length,
        deleted,
        file: archivePath,
        cutoff: cutoff.toISOString(),
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    console.error("archive-audit-logs failed", error);

    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : String(error),
      }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      },
    );
  }
});
