<div align="center">

<img src="favicon.svg" alt="DockHub logo" width="84" height="84">

# DockHub

**A personal bookmark and tools dashboard (startpage) built with a Crisp Architectural Dock interface.**

Plain HTML, CSS and JS. Zero dependencies. No build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Responsive](https://img.shields.io/badge/Responsive-Mobile%20%2B%20Desktop-F07040)
![License](https://img.shields.io/badge/License-MIT-green)

[Live Demo](#-live-demo) | [How to Use](#-how-to-use) | [Uses & Advantages](#-uses--advantages) | [Features](#-features) | [Tech Stack](#-tech-stack) | [Getting Started](#-getting-started)

![Version](https://img.shields.io/badge/version-1.0.0-F07040)

</div>

---

## About

DockHub is a fast, keyboard-accessible startpage for keeping your favorite websites and tools in one place. Organize links into customizable categories, pin daily tools to a Quick-Launch strip, search across bookmarks or six web search engines with quick prefixes, back up or migrate bookmarks via JSON or browser HTML files, and switch between dark charcoal and warm paper light themes with four WCAG AA accent presets. Built with plain HTML, CSS and JavaScript with no build step, so you can run it locally or host it on any static host.

## Live Demo

- **Live app:** https://dock-hub.vercel.app
- **Repository:** https://github.com/codeswithdark83-sudo/DockHub

## How to Use

1. **Organize categories and bookmarks:** Select **Add Category** to create groups, click any category title to edit it inline, or click its icon to pick from geometric SVG and emoji icons. Use **Add Bookmark** to paste any URL; DockHub fills in a title and fetches the site logo or favicon automatically.
2. **Pin, sort, and manage links:** Open a bookmark's `⋮` menu to **Pin to Quick Bar**, **Copy URL**, **Edit**, **Move up/down**, or **Delete** (with a 5-second **Undo** toast). Category headers let you **Sort A-Z**, **Open all links** (with confirmation), reorder, or collapse sections.
3. **Search bookmarks or the web:** Press `/` anywhere to focus search. Type to filter bookmarks instantly, enter a domain like `github.com` + `Enter` to open it directly, or prefix queries with `g:`, `ddg:`, `p:`, `b:`, `gh:`, or `yt:` to search a specific engine.
4. **Customize and back up:** Open **Preferences** to choose an accent color (**Vermilion**, **Cobalt**, **Forest**, **Amber**), set your default search engine, or toggle 24-hour clock format. Use **Import / Export** to download JSON/HTML backups or import Chrome, Edge, and Firefox bookmarks.
5. **Navigate by keyboard:** Press `Alt + Arrow Up/Down` on any focused bookmark or category to reorder it, press `?` anytime to view the Keyboard Shortcuts reference, and press `Esc` to close dialogs or menus.

## Uses & Advantages

### Practical Uses
- **Daily browser startpage:** Keep email, AI tools, study portals, developer dashboards, and banking links organized on one screen instead of buried inside browser folders.
- **Project and study hub:** Group course sites, documentation, repositories, and deployed tools by subject, and open an entire category's links in one confirmation click.
- **Cross-device launchpad:** Sign in with Google or email to sync your categories, pinned Quick-Launch bar, and theme across desktop, tablet, and phone.

### Advantages
- **Zero build step or ad tracking:** Plain HTML, CSS, and JavaScript with no trackers; your bookmarks live only in your browser or your own Supabase project.
- **Accessibility and keyboard support:** Verified WCAG AA contrast across dark, light, and all four accent presets, with focus trapping, ARIA live announcements, `prefers-reduced-motion` support, and 44x44px mobile touch targets.
- **Safe editing and portable backups:** 5-second **Undo** toast on deleted bookmarks and empty categories, plus Merge/Replace JSON and browser HTML import/export.
- **Offline-ready PWA:** Network-first Service Worker (`sw.js`) keeps assets fresh online while caching the app shell for offline repeat loads.

## Features

### Layout
- **Navbar:** DockHub logo and wordmark on the left, global search in the center (`/` shortcut), and *Add Category*, *Add Bookmark*, theme toggle, and profile avatar on the right.
- **Dock Utility Bar:** Displays live category and bookmark totals, sync status (`Synced`, `Syncing...`, `Sync error`, or `Local browser storage`), right-aligned live local **Date & Time** clock (12h/24h toggle), quick category jump chips, **Collapse all / Expand all**, **Import / Export**, **Preferences**, and **?** shortcuts button.
- **Pinned Quick-Launch Bar:** Appears below the utility bar whenever one or more bookmarks are pinned, with direct launch links and 1-click unpin buttons.
- **Category grid:** Responsive multi-column layout on desktop (`> 1140px`), 2-column grid on landscape tablets (`820px - 1140px`), and 1-column stack on portrait tablets and phones (`<= 820px`).
- **In-app Guide section:** Collapsible **How to Use DockHub, Uses & Advantages** reference panel below the categories (visibility preference persisted locally).
- **Bookmark cards:** Solid matte tiles with hostname metadata in monospace, pinned dot indicator, brand icon or automatic favicon, and a 3-dot menu (`Edit`, `Pin to Quick Bar`, `Copy URL`, `Move up`, `Move down`, `Delete`).

### Bookmarks
- **Add / edit modal:** URL validation, nickname, category selector, and live card preview.
- **Smart title:** Automatically derives a clean site title from the URL domain, with manual override.
- **Website logos & favicons:**
  - Built-in crisp SVG brand logos for popular sites (Gmail, Drive, Calendar, Docs, YouTube, Claude, ChatGPT, Gemini, Perplexity, GitHub, Figma, Notion, LinkedIn, Reddit, Instagram, X, and Stack Overflow).
  - Automatic domain favicon fetching for any other site, falling back cleanly to a high-contrast colored initial tile when unavailable or offline.
  - Custom image upload (auto-cropped to a 64x64 square).
  - Optional AI-generated icon (only inside the `claude.ai` runtime).

### Import & Export
- **Export:** Download a complete `dockhub-bookmarks-YYYY-MM-DD.json` backup or a Chrome/Edge/Firefox-compatible `.html` bookmarks file.
- **Import:** Upload a DockHub `.json` export or browser `.html` bookmarks file, preview detected categories and links, and choose **Merge** (skipping duplicate URLs) or **Replace**.

### Search & Preferences
- **Instant filtering** of bookmark titles and domains as you type.
- **Multi-engine web search:** Set a default engine in **Preferences** (**Google**, **DuckDuckGo**, **Perplexity**, **Bing**, **GitHub**, **YouTube**) or override per query with prefixes (`g:`, `ddg:`, `p:`, `b:`, `gh:`, `yt:`).
- **Theme Accent Picker:** Switch between **Vermilion**, **Cobalt**, **Forest**, and **Amber** in both dark and light themes.
- **Clock format:** Toggle between 12-hour and 24-hour time in **Preferences**.

### Accounts (Supabase)
- **Sign-in gate:** When Supabase is configured, visitors sign in or sign up before accessing their synced dashboard. Without Supabase configured, DockHub runs in local browser storage mode.
- **Email and password** sign-up and sign-in with email confirmation and password reset.
- **Continue with Google** via Supabase OAuth.
- **Cloud sync:** Every category or bookmark change persists locally and upserts to Supabase (including pinned flags), with explicit loading and retryable error banners if a cloud request fails.
- **Admin dashboard** (admin email only): user counts (total, 7-day active, 7-day new, Google OAuth) and user table with CSV export, enforced server-side.

### Organize & Accessibility
- **Drag-and-drop & keyboard reordering:** Drag bookmark cards or category headers with the mouse, or press `Alt + Arrow` keys on focused items to reorder with preserved focus.
- **Keyboard & touch support:** Full keyboard navigation with visible `:focus-visible` outlines, modal focus trapping, `Escape` dismissal, Arrow-key menu navigation, `?` shortcuts modal, 44x44px mobile touch targets, and Move up / Move down controls.
- **Mobile bottom bar:** Quick actions for Search, Add Bookmark, Add Category, and Theme toggle respecting device safe areas.

### Install as an app (PWA)
- DockHub is an installable **Progressive Web App**. Open the profile avatar -> **Install app** to trigger the native install prompt on Chromium browsers or see Safari "Add to Home Screen" instructions on iOS.
- A network-first service worker (`sw.js`, `dockhub-v10`) serves fresh assets online and falls back to the cached app shell offline without caching Supabase or external CDN calls.

### Design and UX
- Architectural charcoal dark theme (`#111315`) and warm paper light theme (`#F6F5F0`) with four high-contrast accents documented in [DESIGN.md](DESIGN.md).
- `Plus Jakarta Sans` UI typography paired with `JetBrains Mono` for hostnames, live clock, counters, and keyboard shortcuts.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Markup | HTML5 (semantic landmarks, accessible dialogs and ARIA live status) |
| Styling | CSS3 (custom properties, Grid, Flexbox, `backdrop-filter` modal backdrop) |
| Logic | Vanilla JavaScript (ES2020), zero frameworks or build dependencies |
| Typography | [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts |
| Backend | [Supabase](https://supabase.com) (Auth, Postgres, Row Level Security) via `supabase-js` v2 |
| PWA | Web App Manifest + Network-first Service Worker (`sw.js`) |
| Icons and logos | Custom 1.75px stroke SVG icons, built-in brand marks, and automatic domain favicons |
| Hosting | GitHub Pages, Vercel, or any static host |

## Project Structure

```
dockhub/
├── index.html            # page markup, cache-busted icons/manifest, and script loading order
├── DESIGN.md             # visual direction, color tokens, typography, and dials
├── css/
│   ├── base.css          # theme/accent tokens, layout, clock, pin bar, guide, cards, modals, responsive rules
│   ├── gate.css          # login gate and auth form card
│   └── dragdrop.css      # drag-and-drop indicators and reorder controls
├── js/                   # classic scripts loaded in order
│   ├── utils.js          # DOM, URL, clipboard, Undo toast, live announcement, and focus-trap helpers
│   ├── config.js         # version, developer link, Supabase config, admin email
│   ├── icons.js          # architectural SVG and searchable category icon picker
│   ├── state.js          # app state, search engines, accents, preferences, localStorage persistence
│   ├── logos.js          # built-in brand logos, automatic domain favicons, and fallback tiles
│   ├── render.js         # dashboard renderer, clock, pinned bar, guide section, SVG UI icons, menus
│   ├── tutorial.js       # first-time user walkthrough modal
│   ├── modals.js         # bookmark, category, import/export, preferences, shortcuts, and confirm modals
│   ├── dragdrop.js       # drag-and-drop, Undo delete, Pin, Sort A-Z, Alt+Arrow reorder, and event wiring
│   ├── admin.js          # admin dashboard (users list, CSV export)
│   ├── auth.js           # Supabase auth, cloud sync, login gate, account modal
│   ├── pwa.js            # install prompt and service worker registration
│   └── main.js           # top-level wiring, 15s clock tick, and boot sequence
├── favicon.svg           # DockHub SVG icon
├── icon-192.png / icon-512.png  # PWA home-screen and maskable icons
├── manifest.json         # Web App Manifest (PWA)
├── sw.js                 # network-first service worker with offline shell cache
├── supabase-setup.sql    # database tables, security rules, admin functions
└── README.md
```

The scripts are classic (non-module) files sharing one global scope with no build step. Keep the `<script>` order in `index.html` as listed above.

## Getting Started

**Run locally**

```bash
git clone https://github.com/codeswithdark83-sudo/DockHub.git
cd DockHub
# serve it (service workers need http/https, not file://)
npx serve .
# or: python3 -m http.server 5500
```

**Deploy with GitHub Pages**

1. Push the repository to GitHub.
2. Go to **Settings > Pages**.
3. Choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site will be live in a minute or two.

## Customization

- **Default bookmarks:** edit the `DEF` array in `js/state.js`.
- **Brand logos:** add entries to the `LOGOS` object in `js/logos.js` (`domain: [background, svgMarkup]`).
- **Colors, accents, and theme:** update the CSS variables under `:root`, `:root[data-theme="light"]`, and `[data-accent="..."]` in `css/base.css`, plus `ACCENTS` in `js/state.js` (and keep `DESIGN.md` in sync).
- **Search engines:** edit `SEARCH_ENGINES` in `js/state.js`.
- **Admin email:** change it in `supabase-setup.sql` (the real check) and in the `ADMIN` constant in `js/config.js` (button visibility only).
- **Category icons:** add or edit entries in `SVG_ICONS` or `ICON_DATA` in `js/icons.js`.
- **App version:** bump the `VERSION` constant in `js/config.js`; it is shown on the sign-in screen and in the account panel.
- **Developer link:** change `DEV_LINK` in `js/config.js` to update where "About developer" points.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `/` | Focus search |
| `Enter` (in search) | Open typed domain or search selected engine (`g:`, `ddg:`, `p:`, `b:`, `gh:`, `yt:`) |
| `Alt + Arrow Up / Down` | Reorder focused bookmark or category |
| `ArrowUp / ArrowDown` | Navigate open bookmark action menu |
| `?` | Open Keyboard Shortcuts modal |
| `Esc` | Close modal or menu |

## Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `supabase-setup.sql` and run it. Change the admin email in the file if you want a different admin.
3. In **Project Settings > API**, copy the **Project URL** and the **anon public key**, then paste them into `SUPABASE_URL` and `SUPABASE_ANON_KEY` in `js/config.js`. The anon key is safe to publish because Row Level Security protects the data. Never use the `service_role` key here.
4. In **Authentication > Providers > Email**, keep **Confirm email** turned on. The admin check requires a confirmed email.
5. In **Authentication > URL Configuration**, set the **Site URL** to your deployed address (for example your Vercel URL, or `https://<your-username>.github.io/dockhub/` on GitHub Pages) and add it to **Redirect URLs**.
6. For Google sign-in, create an OAuth client in Google Cloud Console (type *Web application*), add the callback URL shown in **Authentication > Providers > Google** to its authorized redirect URIs, then paste the client ID and secret into that Supabase page and enable it.

## Limitations

- **Supabase authentication:** When Supabase is configured, sign-in is required before accessing the synced dashboard. If Supabase is unconfigured or unavailable, DockHub falls back to local browser storage.
- **Drag-and-drop on touchscreens:** Most mobile browsers do not support the HTML5 Drag and Drop API on touchscreens. Use the Move up / Move down controls in category headers and bookmark menus on touch devices instead.
- **Install prompt varies by browser:** Only Chromium-based browsers (Chrome, Edge, Samsung Internet) show the automatic install prompt. iOS Safari and Firefox require manual "Add to Home Screen" steps.
- **Claude-only extra:** The AI icon generator only appears when running inside the `claude.ai` runtime.

## Roadmap

- [x] Import and export (JSON / browser bookmarks)
- [x] Automatic domain favicon fetching with fallback
- [x] Pinned Quick-Launch bar, Undo delete, multi-engine search, A-Z sorting, accent picker, live clock, and keyboard shortcuts

## About the Developer

**Jatin Kumar Koli**
Developer and creator of DockHub.

- Website: [codeswithdark.vercel.app](https://codeswithdark.vercel.app/)
- GitHub: [@codeswithdark83-sudo](https://github.com/codeswithdark83-sudo)
- Email: [codeswithdark83@gmail.com](mailto:codeswithdark83@gmail.com)

The same website is one tap away inside the app: profile avatar -> **About developer**.

## Contributing

Ideas and improvements are welcome. Fork the repo, create a branch, make your changes and open a pull request.

## License

Released under the [MIT License](https://opensource.org/licenses/MIT). Add a `LICENSE` file to your repository to make it official.

---

<div align="center">

If you like DockHub, give it a star.

</div>
