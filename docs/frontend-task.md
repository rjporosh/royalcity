# Frontend Task — Product Landing Page

A static-content landing page for a fictional product ("Nimbus", a
self-watering smart planter), built as a React component using the
project's existing Tailwind setup, per the Frontend Task spec.

## Route

`/landing` — e.g. `http://localhost:8000/landing` in dev, or
`http://localhost:8000/landing` when served via `vite preview`.

It's intentionally **not** linked from the main RoyalCity navbar (that nav
is themed around the real-estate site); it's a standalone page reachable
directly by URL, matching the task's "add a static web page" framing
rather than making it a permanent site section.

## Sections (per the task spec)

- **Header** — product name ("Nimbus") + hero copy, its own header bar,
  separate from RoyalCity's site-wide `<Navbar>`.
- **Image** — an inline SVG illustration of the product. Drawn from
  scratch rather than sourcing a real product photo, to avoid any
  copyright/licensing question for a fictional product.
- **Description** — a short paragraph under "About Nimbus".
- **Three features** — self-watering reservoir, soil/light sensors,
  ambient grow light — each in its own card.
- **Footer with contact information** — email, phone, and address (all
  fictional/example values), its own footer, separate from RoyalCity's
  site-wide `<Footer>`.

## Responsiveness

Uses the same Tailwind responsive utility approach already used elsewhere
in the app (`sm:`/`md:` breakpoints, e.g. `Navbar.jsx`'s mobile menu):
the hero switches from stacked to side-by-side at `md:`, and the feature
grid goes 1 → 2 → 3 columns across `sm:`/`md:`.

## Files

- `src/pages/ProductLanding.jsx` — the page itself (new file).
- `src/App.jsx` — added the `/landing` route. Restructured slightly: the
  existing routes are now wrapped in a small `SiteLayout` component
  (Navbar + page + Footer) inline in `App.jsx`, and `/landing` is
  rendered as a sibling route outside that wrapper, since the page
  supplies its own header/footer. No page's own content or behavior
  changed — this is purely how they're wired into the router.

## Manual testing

```bash
npm run dev
# open http://localhost:8000/landing
```

Verified in this environment: `npm run build` compiles with no errors,
and the route serves a 200 response. This sandbox has no headless
browser available to capture a screenshot / do a full visual check, so
that's a manual step for you to confirm the layout renders and reflows
correctly at different widths (e.g. resize the browser or use dev tools'
device toolbar).

## What was NOT changed

No backend files touched. No new npm dependency (the SVG illustration is
inline JSX, `react-icons` was already a dependency).
