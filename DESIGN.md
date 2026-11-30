# DockHub Design Direction

Design Read: Personal bookmark and tools startpage dashboard for individual makers, developers, and knowledge workers, in a Crisp Architectural Dock visual language, dial ENERGY 2 / RHYTHM 2 / MOTION 1.

## Dials

- ENERGY: 2 (Balanced: deliberate contrast and structural framing without theatrics)
- RHYTHM: 2 (Balanced: consistent category modules broken up by a purposeful dock utility strip and clear focal search)
- MOTION: 1 (Calm: crisp hover/focus states, smooth accordion/modal transitions, zero infinite loops or staggered entrance noise)

## Color Palette

Core neutrals plus one deliberate Signal Vermilion accent, verified to meet WCAG AA (4.5:1 normal text, 3:1 large text and UI boundaries):

### Dark Mode (Default for a daily startpage & developer launchpad)
- `--bg`: `#111315` (charcoal canvas)
- `--bg2`: `#191C20` (elevated surface: category panels, modals, navbar)
- `--bg3`: `#22262C` (recessed/hover tile surface)
- `--bd`: `#2D323A` (structural hairline divider)
- `--bd-ui`: `#68707E` (interactive control border, >= 3.4:1 against `#191C20`)
- `--tx`: `#F4F3EE` (warm off-white primary text, 16.7:1 on `#111315`)
- `--mut`: `#A1A7B3` (secondary text, 7.0:1 on `#191C20`)
- `--ac`: `#F07040` (Signal Vermilion accent; `#111315` text on `--ac` = 6.29:1)
- `--err`: `#F87171` (error text, 6.18:1 on `#191C20`)

### Light Mode
- `--bg`: `#F6F5F0` (warm architectural paper)
- `--bg2`: `#FFFFFF` (surface panels)
- `--bg3`: `#ECEAE2` (recessed/hover tile surface)
- `--bd`: `#DCD9CF` (structural hairline divider)
- `--bd-ui`: `#7D828C` (interactive control border, >= 3.5:1 against `#F6F5F0`)
- `--tx`: `#181A1F` (deep ink text, 15.9:1 on `#F6F5F0`)
- `--mut`: `#525866` (secondary text, 6.5:1 on `#F6F5F0`)
- `--ac`: `#B93B14` (Signal Vermilion accent; `#FFFFFF` text on `--ac` = 5.67:1)
- `--err`: `#B91C1C` (error text, 5.9:1 on `#F6F5F0`)

## Typography

- UI & Headings: `Plus Jakarta Sans` (geometric clarity with warm proportions suited to short bookmark labels and category headers)
- Technical Metadata: `JetBrains Mono` (reserved strictly for URL hostnames, keyboard shortcut hints like `/`, index tags, and version strings so machine addresses separate cleanly from human names)

## Identity Motif & Surface Rules

- Architectural 1px hairlines and numbered category indexes (`01`, `02`, ...) replace decorative gradients, radial glow orbs, and multi-surface glassmorphism.
- Glass blur (`backdrop-filter`) is capped at 1 element (`.ov` modal backdrop) to keep foreground surfaces solid and legible.
- Shadows are used only on floating layers (open dropdown menus, modal dialogs, mobile bottom bar, and active hovered bookmark tiles).
- Zero decorative emojis in interface chrome; all UI controls use crisp 1.75px square-cap geometric SVG icons.
