# FOODORA project instructions

## Project overview
FOODORA is a static, responsive, multi-page restaurant website built with HTML5, CSS3, and vanilla JavaScript. It is designed to deploy directly from the repository root to GitHub Pages; there is no build step or backend.

## Design guidelines
- Preserve the FOODORA palette: burgundy `#5B1725`, warm cream `#FFF8F0`, charcoal `#242424`, gold `#D6A756`, and white.
- Use Playfair Display for editorial headings and DM Sans for readable interface and body text.
- Keep generous spacing, warm food photography, clear hierarchy, refined hover/focus states, and a consistent footer across pages.
- All images need useful descriptive alt text. Keep image and page links relative wherever possible.
- Respect reduced-motion preferences and ensure the mobile navigation and forms are keyboard accessible.

## Coding standards
- Use semantic HTML and accessible labels, buttons, focus states, and live status regions.
- Keep shared presentation in `style.css` and shared progressive enhancement in `script.js`.
- Use vanilla JavaScript only; do not add frameworks, build tooling, or runtime dependencies.
- Keep changes focused and preserve the existing visual language and page navigation.
- Forms are explicitly front-end demonstrations: never imply a message or reservation was sent to a real service.
- Reservation and contact forms open prefilled WhatsApp drafts; visitors must review and press Send themselves. Do not store names, phone numbers, addresses, or message text in Local Storage.
- Local Storage is limited to menu selections and non-personal reservation preferences.

## File structure
- `index.html` — home page
- `menu.html` — filterable menu and locally saved demo basket
- `about.html` — story, mission, chef, and gallery
- `reservation.html` — validated reservation demonstration
- `contact.html` — contact details, hours, location, and validated demo form
- `style.css` — shared responsive styles
- `script.js` — shared navigation, reveal, menu, WhatsApp form handoff, preferences, and PWA interactions
- `manifest.json`, `service-worker.js`, `offline.html`, `icons/` — installable app metadata, offline caching, fallback, and branded icon
- `.github/copilot-instructions.md` — Copilot-specific project and maintenance notes

## Testing requirements
- Open all five HTML pages and verify their shared navigation, footer, and relative links.
- Exercise the mobile navigation, category filters, basket add/clear, back-to-top control, and both forms with valid and invalid data.
- Check layout at mobile, tablet, and desktop widths; verify keyboard operation and reduced-motion behavior.
- Confirm externally hosted images load in the target browser and validate that page scripts produce no console errors.
- GitHub Pages requires no build command: publish the repository root with `index.html` at its top level.
- Verify service-worker and install behavior over HTTPS or localhost; `file://` does not support service workers.
