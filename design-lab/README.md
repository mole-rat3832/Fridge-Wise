# FridgeWise design lab

Static mockups for the redesign. Nothing here ships with the app: Vite builds only `src/`, and this folder exists to be read when implementing the picks.

- `index.html` is the picker: open it through a local server (for example `python3 -m http.server -d design-lab 8800`), circle one letter per section, and copy the generated prompt.
- `a/` Fridge Door, `b/` Cold Chain, `c/` Bento Pop, `d/` Fridge Light. Each folder has:
  - `index.html`: the homepage. Every section has a `data-shot` attribute: `nav`, `hero`, `problem`, `features`, `calculator`, `steps`, `more`, `trust`, `faq`, `cta`, `footer`.
  - `auth.html`, `guide.html`, `legal.html` (the new `/legal` hub), `privacy.html` (reading layout for Privacy, Terms and EULA), `dashboard.html`.
  - `style.css`: its opening comment gives the direction's voice, idea, colours, fonts and references.
  - `fx.js`: the effects. All of them jump to their final state under `prefers-reduced-motion: reduce`.
- `shared/icons.js` injects the Lucide icons the mockups use (the app uses the same set through `lucide-react`).
- `shots/` holds labelled screenshots: `home-<section>-<LETTER>.webp` and `page-<page>-<LETTER>.webp` at 2x, `thumbs/` for the picker, and `sheets/` with A to D side by side for each section.

The mockups load Google Fonts for convenience. The app's CSP (`netlify.toml`) allows only self-hosted fonts, so the implementation installs them from `@fontsource` packages.
