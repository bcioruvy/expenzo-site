# Expenzo marketing site

A static, single-page marketing site for [Expenzo](https://expenzohome.vercel.app), the household
income and expense tracker. Plain HTML, CSS and a small script: no framework, no build step.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole page. All copy lives here as real text. |
| `css/site.css` | Styles. Brand tokens (from the app's `warm-` Tailwind colours) are in `:root`. |
| `js/site.js` | Scroll scenes, reveals and the dark-mode preview. About 3.6 KB gzipped. |
| `fonts/` | Fraunces (600) and Inter (variable), Latin subset, self-hosted. Both SIL Open Font License. |
| `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` | Icons, drawn from the app's `LogoMark`. |
| `og.jpg` | 1200×630 share image for WhatsApp and other link previews. |
| `vercel.json` | Cache headers for Vercel. |
| `scripts/` | Not deployed. `scrollshot.mjs` (screenshot checks) and `make-images.mjs` (re-renders the icons and `og.jpg` from `og-template.html`). |
| `docs/screenshots/` | Not deployed. Screenshots from the last check. |

## How the page moves

The HTML is written in its finished state. `js/site.js` adds motion only when the visitor has not
asked their system to reduce motion, so reduced motion, or no JavaScript, gives a still and
complete page.

- **Hero:** the doorway outline from the logo draws itself as you scroll, and the balance beam
  tips from expense-heavy to level (the same 12° limit as `BalanceBeamWidget`).
- **The problem:** four scattered "money places" line up into one column.
- **Features:** one phone stays pinned while six steps scroll past it, and each screen plays out
  (transfer, search, drag to reorder, budget rollover, goals, date range).
- **How it works:** a line draws through the three steps.

All amounts are made-up sample figures in Rs.

## Deploy on Vercel

1. In Vercel, choose **Add New → Project** and import this repository.
2. Framework preset: **Other**. Leave the build command empty and the output directory as the root.
3. Deploy.

**Before sharing links:** the share image and canonical URL point to
`https://expenzo-site.vercel.app`. If the site ends up on another domain, replace that address in
the `<head>` of `index.html` (three places: `canonical`, `og:url`, `og:image`), or WhatsApp
won't find the preview image.

## Checks

```bash
node scripts/scrollshot.mjs . shots --reduced --stops 0,10,20,30,40,50,60,70,80,90,100
```

This photographs the page at scroll checkpoints on laptop (1440), iPad (820) and phone (390)
widths, with and without reduced motion, and reports errors, broken requests and sideways scroll.
It's a copy of the script from the scrolltide-ai-studio skill, with an iPad width added.
