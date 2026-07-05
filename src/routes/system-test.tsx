import { createFileRoute } from "@tanstack/react-router";
import { SystemTest } from "@/components/SystemTest";

export const Route = createFileRoute("/system-test")({
  head: () => ({
    meta: [
      { title: "System Test — Circuit Hub Online" },
      { name: "description", content: "Full-stack integration health check for Circuit Hub Online." },
    ],
  }),
  component: SystemTest,
});
