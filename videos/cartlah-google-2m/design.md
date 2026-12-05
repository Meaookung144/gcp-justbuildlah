# Google Brand CI — Video Design Specification (`CartLah 2:00 Keynote`)

## Concept Angle
A Google Cloud Next–style keynote presentation where 4-color Google geometry and live terminal proofs peel back deceptive Singapore marketplace sticker prices to reveal verified landed value.

## Color Palette (Strict Hex Tokens)
- **Canvas & Surfaces**
  - `--bg-canvas`: `#F8FAFD` (Google Porcelain Cool Light — primary scene background)
  - `--bg-card`: `#FFFFFF` (Elevated card surface)
  - `--bg-subtle`: `#F1F3F4` (Google Neutral Tint)
  - `--bg-terminal`: `#202124` (Google Charcoal — strictly for code/terminal/envelope panels)
  - `--border-hairline`: `#DADCE0` (2px structural card borders)
  - `--border-strong`: `#AECBFA` (Google Blue structural highlight border)
- **Official Google 4-Color Core & Accessible Tints (WCAG AA Verified)**
  - `--google-blue`: `#1A73E8` · `--google-blue-ink`: `#174EA6` · `--google-blue-tint`: `#E8F0FE`
  - `--google-red`: `#EA4335` · `--google-red-ink`: `#B31412` · `--google-red-tint`: `#FCE8E6`
  - `--google-yellow`: `#FBBC04` · `--google-yellow-ink`: `#8A4B00` · `--google-yellow-tint`: `#FEF7E0`
  - `--google-green`: `#34A853` · `--google-green-ink`: `#137333` · `--google-green-tint`: `#E6F4EA`
- **Typography Ink**
  - `--ink-primary`: `#202124` (Headlines & primary values)
  - `--ink-body`: `#3C4043` (Supporting copy)
  - `--ink-muted`: `#5F6368` (Labels & metadata — >= 4.6:1 on `#F8FAFD` and `#FFFFFF`)
  - `--ink-on-dark`: `#F8FAFD` / `#8AB4F8` / `#81C995` / `#F28B82` / `#FDD663` (Inside `#202124` terminal panels)

## Typography (Embedded Local `.woff2`)
- **Display / Headlines**: `'Google Sans'` (`./assets/fonts/google-sans-latin.woff2`), weights `600–700`, `64px–104px`, tight tracking `-0.03em`.
- **Body / UI Copy**: `'Roboto'` (`./assets/fonts/roboto-latin.woff2`), weights `400–500`, `28px–36px`.
- **Prices / Code / Hashes / Badges**: `'Roboto Mono'` (`./assets/fonts/roboto-mono-latin.woff2`), weights `500–700`, `20px–56px`, `font-variant-numeric: tabular-nums`.

## Corners, Spacing & Depth
- **Corners**: `28px` primary cards, `20px` nested panels, `999px` pills & badges.
- **Frame Safe Padding**: `84px 108px 136px 108px` (reserves top 4-color bar + header strip and bottom `y >= 948px` synced caption rail).
- **Depth**: Clean `2px solid` borders + soft Google elevation shadow `0 16px 40px rgba(32, 33, 36, 0.08)` + localized radial color orbs (`16%–22%` opacity).

## What NOT to Do
- Never use neon purple/cyan cyberpunk gradients or dark full-screen linear gradients.
- Never use fonts outside `'Google Sans'`, `'Roboto'`, and `'Roboto Mono'`.
- Never place foreground cards in the bottom caption keep-out zone (`y > 936px`).
- Never animate outgoing scene elements to `opacity: 0` before a transition fires.
