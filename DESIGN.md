# LodgeHere Design System

## Color Tokens (OKLCH)
- **Primary Accent (`--brand-orange`)**: `oklch(0.64 0.20 35)` (`#F45B2A`) — primary action buttons and active indicators.
- **Accessible Accent Text (`--brand-orange-text`)**: `oklch(0.52 0.19 35)` — used for orange links and labels on white backgrounds (WCAG AA >= 4.5:1).
- **Charcoal (`--brand-charcoal`)**: `oklch(0.27 0.01 255)` (`#24272B`) — headings, primary text, and dark surfaces.
- **Muted Text (`--text-muted`)**: `oklch(0.45 0.01 255)` — secondary copy with >= 4.5:1 contrast on white.
- **Surface (`--surface`)**: `oklch(1 0 0)` (`#FFFFFF`) and **Muted Surface (`--surface-muted`)**: `oklch(0.98 0.003 250)`.
- **Border (`--border`)**: `oklch(0.91 0.005 250)`.

## Typography
- **Display & Headings**: `Plus Jakarta Sans`, system sans-serif.
- **Body**: `DM Sans`, system sans-serif.
- **Forbidden**: `Inter`, `Instrument Serif`.

## Layout, Shape & Motion
- **Familiar Marketplace Layout**: Left-aligned split hero with inline search bar, structured step list, property showcase grid, campus map preview, landlord section, FAQ accordion, and legal footer.
- **Radii**: Crisp architectural corners (`8px` / `rounded-lg` for buttons and inputs, `12px` / `rounded-xl` for cards). Avoid pill corners (`rounded-full`) on buttons, tabs, or badges.
- **Grainy Gradients**: Subtle warm-neutral surface gradients with fine SVG noise texture (`opacity: 0.035`). Never use purple gradients, glossy blobs, or glow effects.
- **Snappy Animations**: `140ms–180ms cubic-bezier(0.2, 0, 0, 1)` for hover, focus, and accordion transitions.

## Disabled Anti-Patterns
- No purple gradients, gradient text, glows, or glossy blobs.
- No emojis in navigation, no pill tags above headlines, no hype words.
- No centered-everything layouts, no stat banners, no fake reviews or ratings.
- No tiny all-caps labels, no decorative icon boxes, no bouncing animations.
- No dark patterns, no hidden fees, no unsupported verification/safety claims.

## Accessibility & Privacy
- Keyboard-navigable controls with visible `:focus-visible` outlines.
- Descriptive `alt` text on all content images; `aria-hidden="true"` on decorative SVGs.
- Explicit, unbundled consent for cookies and account registration; no unnecessary personal data collection.