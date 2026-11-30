import { createFileRoute, redirect } from "@tanstack/react-router";

// Merged into /about; keep old URL working.
export const Route = createFileRoute("/skills")({
  beforeLoad: () => {
    throw redirect({ to: "/about", hash: "skills", statusCode: 301 });
  },
});
