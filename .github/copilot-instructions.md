# FOODORA Copilot instructions

## Project overview
FOODORA is a premium restaurant website implemented as five static HTML pages with shared CSS and vanilla JavaScript. It is intended for direct GitHub Pages hosting from the repository root; no server or build step is required.

## Design guidelines
- Use the brand palette consistently: deep burgundy `#5B1725`, warm cream `#FFF8F0`, charcoal `#242424`, gold `#D6A756`, and white.
- Use Playfair Display for elegant headings and DM Sans for interface and body copy.
- Retain the editorial restaurant feel, generous whitespace, responsive image-led layouts, and consistent page header/footer.
- Keep interaction states polished and accessible, including visible focus, meaningful alt text, reduced-motion support, and mobile navigation.

## Coding standards
- Use semantic HTML5, CSS3, and plain JavaScript only. Do not introduce React, CSS frameworks, jQuery, bundlers, or dependencies.
- Put shared presentation in `style.css` and shared page behavior in `script.js`.
- Match existing naming and formatting; make surgical, directly relevant edits.
- Keep all local page and asset references deployment-safe and relative.
- Forms are client-side demonstrations only. Do not state or imply that a real booking or message was submitted.
- Reservation and contact forms open prefilled WhatsApp drafts; visitors must review and press Send themselves. Do not store names, phone numbers, addresses, or message text in Local Storage.
- Keep saved menu selections and non-personal reservation preferences in Local Storage, and preserve the FOODORA PWA manifest/offline support.

## File structure
- `index.html`: home page and featured dishes
- `menu.html`: food categories, category filters, and demo basket
- `about.html`: restaurant background, mission, chef, gallery
- `reservation.html`: reservation demo form
- `contact.html`: fictional contact details, hours, message form, location illustration
- `style.css`: shared visual system, responsive layout, and interaction styles
- `script.js`: navigation, section reveals, menu filtering/cart, and form validation
- `AGENTS.md`: general instructions for coding agents

## Maintaining consistent styling
- Prefer existing CSS custom properties, shared components, and page patterns over page-specific duplication.
- Keep header, footer, button, form, and typography treatments aligned on all pages.
- Add responsive changes alongside the existing media queries and account for narrow screens.
- Preserve the reduced-motion behavior and accessible labels/status feedback when modifying interactions.

## Testing requirements
- Verify all five pages and their internal navigation links.
- Test responsive navigation, category filtering, add/clear basket, back-to-top, valid and invalid form submissions, and browser console output.
- Inspect desktop, tablet, and mobile layouts; verify image availability and alt text.
- As a static GitHub Pages site, test locally by opening `index.html` or serving the project folder with any simple static file server. No compilation is expected.
- Verify service-worker and install behavior over HTTPS or localhost; `file://` does not support service workers.
