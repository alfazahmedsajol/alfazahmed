import { Link } from "@tanstack/react-router";

import { Container } from "./section";

const tabs = [
  { label: "Projects", to: "/projects" },
  { label: "Lab", to: "/lab" },
] as const;

export function ProjectsTabs() {
  return (
    <Container className="pt-8">
      <nav aria-label="Projects and lab" className="inline-flex rounded-full border border-border bg-surface/60 p-1">
        {tabs.map((t) => (
          <Link
            key={t.to}
            to={t.to}
            activeOptions={{ exact: true }}
            className="rounded-full px-5 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
            activeProps={{ className: "bg-primary text-primary-foreground hover:text-primary-foreground" }}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </Container>
  );
}
