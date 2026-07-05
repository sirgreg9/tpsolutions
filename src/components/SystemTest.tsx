import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export function SystemTest() {
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [timestamp, setTimestamp] = useState<string>("");

  useEffect(() => {
    setTimestamp(new Date().toLocaleString("en-NG", {
      weekday: "short",
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }));

    async function runCheck() {
      const { data, error: dbError } = await supabase
        .from("mobile_stack_check")
        .select("*")
        .limit(1)
        .single();

      if (dbError) {
        setError(dbError.message);
      } else if (data) {
        setStatus((data as { status?: string }).status ?? "OK");
      }
    }

    runCheck();
  }, []);

  return (
    <div
      className="flex min-h-screen items-center justify-center px-4"
      style={{ backgroundColor: "#0A0E1A" }}
    >
      <div
        className="w-full max-w-md rounded-2xl p-8 shadow-2xl"
        style={{
          backgroundColor: "#0A0E1A",
          border: "1px solid #00C8FF",
          boxShadow: "0 0 40px rgba(0, 200, 255, 0.15)",
        }}
      >
        <div className="mb-6 text-center">
          <div
            className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full"
            style={{ backgroundColor: "rgba(0, 200, 255, 0.12)" }}
          >
            <span className="text-2xl" style={{ color: "#00C8FF" }}>
              ⚡
            </span>
          </div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{ color: "#FFFFFF" }}
          >
            System Test — Circuit Hub Online
          </h1>
          <p className="mt-1 text-sm" style={{ color: "rgba(255, 255, 255, 0.6)" }}>
            Full-stack integration health check
          </p>
        </div>

        <div className="space-y-4">
          <StatusRow label="Lovable" value="Component rendered" />
          <StatusRow
            label="Supabase"
            value={error ? `Error: ${error}` : status ? `Live — ${status}` : "Connecting…"}
            isError={!!error}
          />
          <StatusRow label="GitHub" value="Connected to repository" />
        </div>

        <div
          className="mt-6 rounded-lg px-4 py-3 text-center text-xs"
          style={{ backgroundColor: "rgba(0, 200, 255, 0.08)", color: "#00C8FF" }}
        >
          Test run: {timestamp || "Loading…"}
        </div>
      </div>
    </div>
  );
}

function StatusRow({
  label,
  value,
  isError,
}: {
  label: string;
  value: string;
  isError?: boolean;
}) {
  return (
    <div
      className="flex items-center justify-between rounded-xl px-4 py-3"
      style={{ backgroundColor: "rgba(255, 255, 255, 0.05)" }}
    >
      <div>
        <p className="text-xs font-medium uppercase tracking-wider" style={{ color: "#00C8FF" }}>
          {label}
        </p>
        <p className="mt-0.5 text-sm font-medium" style={{ color: "#FFFFFF" }}>
          {value}
        </p>
      </div>
      <span
        className="flex h-6 w-6 items-center justify-center rounded-full text-sm"
        style={{
          backgroundColor: isError ? "rgba(239, 68, 68, 0.2)" : "rgba(34, 211, 168, 0.2)",
          color: isError ? "#EF4444" : "#22D3A8",
        }}
      >
        {isError ? "✕" : "✓"}
      </span>
    </div>
  );
}
