<a href="README.ru.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/switch-ru-dark.webp">
    <img alt="Русская версия: читать на русском" src="docs/switch-ru-light.webp" width="100%">
  </picture>
</a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/header-dark.webp">
  <img alt="calm-panel: a Claude skill for building calm working panels" src="docs/header-light.webp">
</picture>

<br>

**calm-panel** teaches Claude to build admin panels, CRMs, dashboards and back offices in one calm style. Gray background, white cards, one black button. Color appears only where it says something.

You write "build a panel for a repair shop" and get working screens, with search, filters, forms, empty states and errors.

**[Open the live demo →](https://shq-shq.github.io/calm-panel/demo/)**

```bash
npx skills add shq-shq/calm-panel
```

[Demo](#demo) · [Installation](#installation) · [Usage](#usage) · [What it does](#what-it-does) · [What is inside](#what-is-inside)

## Demo

A panel for a device repair shop. Eight connected screens in plain HTML, CSS and JS. Click a screen to open it live.

<table>
  <tr>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/#/repairs"><img alt="List of repairs with KPIs, tabs and a table" src="docs/screen-list.webp"></a><br><sub><b>List.</b> KPIs, tabs, search, sorting</sub></td>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/#/repairs/1331"><img alt="Repair page with estimate, payment and history" src="docs/screen-card.webp"></a><br><sub><b>Record page.</b> Estimate, payment, history</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/#/clients/3"><img alt="Customer profile with a dark cover" src="docs/screen-profile.webp"></a><br><sub><b>Profile.</b> Contacts, balance, past repairs</sub></td>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/#/stats"><img alt="Overview with a daily revenue chart" src="docs/screen-stats.webp"></a><br><sub><b>Overview.</b> Chart, breakdown, period comparison</sub></td>
  </tr>
</table>

The data is fictional, and changes last until you reload the page. The demo also works offline: download the repository and double-click [`demo/index.html`](demo/index.html).

## Installation

**With one command.** Needs Node.js:

```bash
npx skills add shq-shq/calm-panel
```

The [installer](https://github.com/vercel-labs/skills) asks which agent to install for. Add `-g` to make the skill available in all your projects.

**By hand, for Claude Code.** Copy the [`skills/calm-panel`](skills/calm-panel) folder into your skills folder.

macOS and Linux:

```bash
git clone https://github.com/shq-shq/calm-panel.git
mkdir -p ~/.claude/skills
cp -r calm-panel/skills/calm-panel ~/.claude/skills/
```

Windows, PowerShell:

```powershell
git clone https://github.com/shq-shq/calm-panel.git
New-Item -ItemType Directory -Force "$HOME\.claude\skills" | Out-Null
Copy-Item -Recurse calm-panel\skills\calm-panel "$HOME\.claude\skills\"
```

To use the skill in one project only, put the folder into `.claude/skills/` inside that project.

**Claude app.** Zip the `skills/calm-panel` folder and upload it where you manage skills.

## Usage

Ask in your own words and the skill kicks in by itself:

> Build a panel for a coffee shop: orders, menu and barista shifts

> Add a Suppliers screen to our admin panel

> Redo this table, it is impossible to find anything in it

Or call it directly: `/calm-panel`.

The interface comes out in the language you ask in.

The skill is for panels only. It does not do landing pages, storefronts, mobile apps or presentations: those have different jobs and need a different design.

## What it does

### One style throughout

<img alt="Buttons, statuses, colors, fields, toggles, menu and toasts" src="docs/components.webp">

Every color is a variable at the top of [`panel.css`](skills/calm-panel/assets/panel.css). Change `--primary` and the panel takes on your color.

### The states people forget

<img alt="Loading, error, empty list and form validation" src="docs/states.webp">

Loading, empty, nothing found, error, no access, invalid form. A dialog asks first if you close it with unsaved input.

### Phones

<img alt="List, profile and record page on a phone" src="docs/mobile.webp">

The panel is made for a computer but holds up on a narrow screen: the menu slides out, columns stack, tables scroll inside themselves.

### 126 icons

<img alt="All 126 line icons" src="docs/icons.webp">

One set, one line weight. The [reference](skills/calm-panel/references/icons.md) says what each one means.

## What is inside

```text
skills/calm-panel/
├── SKILL.md                  when to use it, how to build a panel, checklist
├── references/
│   ├── screens.md            screen types and their structure
│   ├── components.md         ready-made markup for elements
│   └── icons.md              what each icon means
└── assets/
    ├── panel.css             styles
    ├── panel.js              menu, dialogs, toasts, no libraries
    ├── icons.js              icon code
    └── example.html          a working Orders screen
demo/                         the repair shop panel
demo/ru/                      the same panel in Russian
docs/                         images for this page
```

The styles and scripts work without Claude too: link `panel.css`, `icons.js` and `panel.js` to your page.

## Credits

- Icons: [Lucide](https://lucide.dev), [ISC license](licenses/lucide.txt).
- Fonts: [Geist and Geist Mono](https://vercel.com/font), loaded from Google Fonts.

## License

[MIT](LICENSE), © 2026 shq-shq. The icons are covered by the [Lucide license](licenses/lucide.txt).
