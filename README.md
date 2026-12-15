# Honey Virani · Portfolio

Product design, UX research and front-end work, built as a static site with hand-written HTML, CSS and JavaScript. No framework, no build step, no runtime dependencies (Google Fonts only).

## Run it locally

```bash
python3 -m http.server 4321
```

Then open <http://localhost:4321>.

## Structure

```
index.html                 Homepage (8 sections)
case-studies/*.html        Case studies
css/styles.css             Design tokens, shared components, homepage sections
css/case.css               Case-study layout and per-project visuals
js/main.js                 Homepage interactions, scroll-driven process demo
js/case.js                 Reveal on scroll, nav scroll-spy, lightbox, case-study demos
tests/                     QA runner (open /tests/ in a browser)
assets/                    Optimized screenshots and video
content/case-studies/*.md  Source copy and accuracy notes for each case study
```

## Conventions

- **Tokens first.** Colours, type, borders and easing are CSS custom properties in `:root` (`css/styles.css`). Components read from them.
- **Two greys.** `--tone-2` (#6e6e69) is for small text and meets WCAG AA (≥4.5:1). `--tone-display` (#8c8c87) is only for the second tone of large headlines (≥3:1).
- **Prefixed project classes.** Case-specific classes use a prefix (`am-`, `hq-`, `qd-`, `ay-`) so they never collide with homepage classes.
- **Cache-busting.** Shared files are linked with a version query (`case.css?v=20`). Bump it when the file changes.
- **Breakpoints.** 960px, 760px (the process demo switches to real-size layout; `js/main.js` matches it with `matchMedia`) and 600px.

## QA

Serve the site and open `/tests/`. The runner loads every page at 375, 390, 720, 900 and 1280px and checks:

1. No horizontal overflow
2. No readable text under 11px
3. Every image has alt text
4. Every link and button has an accessible name
5. One `h1` and no skipped heading levels
6. No duplicate ids
7. WCAG AA text contrast on solid backgrounds

Content inside `aria-hidden="true"` is skipped. Known false positives are listed in `tests/qa.js`.

## Content and confidentiality

Case studies describe real projects. Client code, infrastructure, API keys and prompts are not included. Confirm client permission before publishing their product screens. Numbers in design screenshots are examples unless stated otherwise.
