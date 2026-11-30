import { createFileRoute, redirect } from "@tanstack/react-router";

// Merged into /about; keep old URL working.
export const Route = createFileRoute("/certifications")({
  beforeLoad: () => {
    throw redirect({ to: "/about", hash: "certifications", statusCode: 301 });
  },
});
