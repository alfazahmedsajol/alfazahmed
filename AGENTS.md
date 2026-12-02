<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Architecture rules

- Site content (skills, services, projects, blog posts, certifications, resume) lives in typed modules under `src/data/` — a single swap point when Phase 2 makes it database-driven.
- Shared site chrome and presentational primitives live in `src/components/site/`; the navbar/footer shell is mounted once in `src/routes/__root.tsx` so every route inherits it.
- Admin access: roles in user_roles + is_admin(); owner email self-claims admin via claim_owner_admin() RPC — no client-side role checks.
- Uploaded files live in the private "media" storage bucket (admin-only read/write via is_admin(); visitors get files only through the server proxy) and are served through /api/public/media/$path because the workspace blocks public buckets.
- Automation API: POST /api/public/v1/blog authenticates via x-api-key compared against a SHA-256 hash stored in site_settings key "api" (admin-only row); the raw key is shown once in admin and never stored.
- Settings tabs keep their panels mounted but hide inactive panels so switching sections preserves unsaved input and one-time API key displays.
- Lab content is stored as JSON in site_settings key "lab" (public-readable, admin-editable at /admin/lab); src/data/lab.ts supplies typed defaults merged via mergeLab() so the page never renders empty.
- About content (text, pillars, photos with homepage flag) is JSON in site_settings key "about" (public-readable, admin-editable at /admin/about); src/data/about.ts holds defaults merged via mergeAbout().

- Keep global palette roles and typography aliases in `src/styles.css`, with web fonts loaded by the root head; derive dark-mode highlights from brand colors for readable contrast without per-page styling overrides.
