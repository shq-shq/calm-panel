---
name: calm-panel
description: Design and front-end code for control panels - admin panels, back offices, staff accounts, CRMs, dashboards, and tools for managing products, orders, customers, players or tickets. One calm light style with a sidebar, tables, cards, dialogs, 126 line icons, ready-made CSS and a working example. Always use it when asked to build, extend or fix a panel screen, admin area, dashboard, back office, filterable table, order page or profile inside a panel, even if no style is mentioned and whatever language the request is in. Panels only - do not use it for landing pages, storefronts and other customer-facing sites, mobile apps, presentations, emails or documents.
---

# Control panel design

This skill describes one style: a working panel that someone spends the whole day in. Gray background, white cards, thin borders, one black button. Color appears only where it says something.

## Panels only

Good for admin panels, CRMs, dashboards, staff and partner accounts, inventory, support, moderation.

Not for landing pages, storefronts, blogs, mobile apps, presentations or emails. Their job is to attract and persuade; a panel's job is to let people find things and get them done. Dense tables and 13 px text look dull on a landing page, and big pictures get in the way in a panel. If you are asked for one of those, say the skill is not meant for it and work without it.

If the project already has a design system, that system wins. Take the screen structure and the rules from here, not the colors.

## Interface language

Write the interface in the user's language, not in the language of this file. If they write in Russian, buttons, errors and sample data are in Russian. Set `lang` on `<html>`, and format numbers, money and dates with `Intl` for that locale. The few strings built into `panel.js` are replaced through `window.panelText`; see "Dialogs" in `references/components.md`.

## Files

| File | When to open it |
|---|---|
| `assets/example.html` | First. A working Orders screen: menu, search, tabs, sorting, row selection, dialogs, toasts |
| `assets/panel.css` | All the styles. Link it or move it into the project |
| `assets/panel.js` | Menu, dialogs that protect unsaved input, dropdowns, toasts, the `/` key |
| `assets/icons.js` | Code for 126 icons |
| `references/screens.md` | When choosing a screen type and its structure |
| `references/components.md` | When you need the markup for an element |
| `references/icons.md` | When choosing an icon: what each one means |

For a plain HTML project, copy `panel.css`, `panel.js` and `icons.js`; leave the example behind. Keep your additions in a separate stylesheet. In React, Vue and the like, bring over the `:root` variables and the classes, and turn the elements into components: `Button`, `Status`, `Table`, `Modal`, `Icon`. Rewrite the behavior from `panel.js` with the framework's own tools, keeping the logic.

## How to build a panel

### 1. Understand the work, not the page

Answer these before the first line of code:

- Who uses this, and what do they do a hundred times a day?
- What records do they work with: orders, players, tickets? What matters most about a record, and what is detail?
- What statuses does a record have, and what moves it from one to the next?
- What cannot be undone?

If something is missing but you can start without it, make a sensible assumption and say so. Ask only when the answer would change the whole screen.

### 2. Put the menu together

- 6–9 items, ordered by how often they are used, not alphabetically. Group related sections by 2–5.
- Names are nouns people actually say: "Orders", not "Order management".
- Settings go at the bottom, on their own. Profile and notifications sit below them.

### 3. Pick a screen type

List, tree, record page, profile, overview, conversation, card grid, permissions, settings, dialog. `references/screens.md` says when to use each one and what it is made of. Invent a new type only if none of these fit: when screens work alike, people learn them once.

### 4. Arrange by importance

- At the top, whatever helps people decide what to do now. Below it, the place to do it. Reference information goes last.
- One main button per screen. If you want two, choose the one used more often.
- Do not show data just because you have it. For every field, name the decision it helps with.

### 5. Build from what is there

Take the markup from `references/components.md`. If you need an element of your own, make it from the same colors, radii and spacing.

### 6. Build the states

Loading, empty, nothing found, error, no access, form errors. The table is at the end of `references/screens.md`. A screen that only handles perfect data is half done.

### 7. Make it work

Search searches, tabs filter, forms validate, deletion asks first, results are confirmed. A button that does nothing is worse than no button. If there is no server data yet, use sample data and say so.

### 8. Look at it

Open it in a browser, take a screenshot and go through the checklist below. Check widths of 1600, 1280 and 390.

## Colors

The variables live in `:root` in `panel.css`. Use variables in the markup, not hex values, so the style changes in one place.

| Variable | Color | Where |
|---|---|---|
| `--bg` | `#f5f5f5` | Page and menu background |
| `--surface` | `#ffffff` | Cards, tables, dialogs, the active menu item |
| `--subtle` | `#fcfcfc` | Table header, search field |
| `--inner` | `#fafafa` | Tiles inside cards, hovered row |
| `--border` | `#e5e5e5` | Borders |
| `--line` | `#f0f0f0` | Lines between rows |
| `--track`, `--gray-bg` | `#e4e4e7`, `#f1f1f2` | Tracks, neutral tags |
| `--text` | `#111111` | Primary text |
| `--nav` | `#424144` | Menu items |
| `--muted` | `#717073` | Secondary text |
| `--icon`, `--sort` | `#757575`, `#cacacd` | Icons, sort arrows |
| `--primary` | `#161616` | Main button, logo, selection |
| `--green-text` + `--green-bg` | `#15803d` + `#e8faef` | Done, in stock |
| `--orange-text` + `--orange-bg` | `#a65d11` + `#fdf0d9` | Waiting for someone, about to become a problem |
| `--blue` + `--blue-bg` | `#0369a1` + `#e3f4fc` | Running on its own, nothing to do |
| `--red` + `--red-bg` | `#dc2626` + `#feeceb` | Error, cancellation, deletion |
| `--purple` + `--purple-bg` | `#9333ea` + `#f7edfe` | New, scheduled |

- If a screen looks brighter than its neighbors, it has a color it does not need.
- A brand color replaces `--primary`. Check that white text on it is readable: contrast of at least 4.5.
- There is a gradient in exactly one place: the balance card on a profile.

## Type

Geist, with Geist Mono for codes and SKUs. Both are on Google Fonts and cover Latin and Cyrillic. The fallback is the system font.

| Role | Size and weight |
|---|---|
| Screen title, KPI number | 24, 600 |
| Dialog title | 17, 600 |
| Card title | 15, 600 |
| Buttons, menu | 14, 500 |
| Form fields | 14, 400 |
| Table: main / the rest | 13, 500 / 13, 400 |
| Screen subtitle, hint | 12, 500 / 12, 400 |
| Second line, tag | 11, 500 |
| Group label | 11, 600, uppercase, 8% tracking |

Show importance with weight and color, not size. Nothing is smaller than 11.

## Sizes

- **Frame:** menu 240, collapsed 64. Content padding 17 top, 24 right, 12 left.
- **Spacing:** 17 between blocks, 14 between cards, 17×18 inside a card, 8 between buttons.
- **Heights:** button and field 34, small button 30, table row 54, table header 39, menu item 35.
- **Radii:** checkbox 4, field 6, button 8, card 10, dialog 14, profile 30. The bigger the element, the bigger the radius.
- **Shadows:** faint on buttons and the active menu item, strong on anything that pops up. Cards only have a border.
- **Dashed lines** mean "you can add something here" or "this sits inside".

## Narrow screens

The panel is made for a computer but has to open anywhere. `panel.css` already handles this:

- below 1240, two columns stack into one;
- below 760, the menu slides out from a button, buttons and fields are at least 40 high, and tables scroll inside their own panel.

If people use the panel on a phone a lot, turn the main list into cards instead of a table.

## Panels without page reloads

When a script switches screens, the browser stops doing part of its job:

- change the address (`#/orders/10482`) so that Back and links to a record work;
- update `document.title` and `aria-current` in the menu;
- after a transition, focus the `h1` with `tabindex="-1"` and scroll to the top;
- after redrawing a list, put the focus back where it was;
- show "Not found" for an unknown address.

## Accessibility

- An action is a `button`, a link is an `a`. Never a `div` with a handler.
- Every field has a `label`, every icon-only button has an `aria-label`.
- Everything works from the keyboard, focus is visible, Escape closes.
- Color is never the only sign: a status is written out, an error has text.
- Focus survives an action: close a dialog and you are back on the button that opened it.

## Copy and data

- A button names its action: "Create", "Issue refund", not "OK" or "Submit".
- An error says what happened and what to do: "This SKU is already taken", "The amount must be greater than 0".
- One thing, one word, across the whole panel. If it is a "customer", it is not also a "client" and a "user".
- Numbers, money and dates follow the user's locale: `$1,240` and `24 Aug 2026`, or `12 900 ₽` and `24.08.26`. Pick one date format and keep it. A missing value is "—".
- Sample data is neutral: `anna@example.com`, `+1 555 010 0101`. Counters and sums add up.
- Insert data safely (`textContent` or escaping), never straight into HTML.

## Common mistakes

| Avoid | Better |
|---|---|
| Colored header, gradients, big illustrations | Gray background and white cards |
| Every button black | One black, the rest white |
| A card inside a card inside a card | Tiles, lines, spacing |
| Twelve columns in a table | A second line in the cell, the rest on the record page |
| Actions that only appear on hover | A `more` button that is always visible |
| A dialog with fifteen fields | A separate page |
| Emoji and icons from different sets | One set from `icons.js` |
| KPIs for show | KPIs people act on |

## Checklist

- [ ] This really is a panel, not a site for visitors
- [ ] In five seconds it is clear what the screen is and what to do on it
- [ ] The open section is highlighted in the menu
- [ ] There is one main button
- [ ] Interface, sample data and formats are in the user's language
- [ ] Colors come from variables, the font is Geist, icons come from one set
- [ ] Numbers are right-aligned, statuses are written out, counters add up
- [ ] Loading, empty, nothing found and error states exist
- [ ] Everything clickable does something, deletion asks first
- [ ] It works from the keyboard and focus is visible
- [ ] At 1600, 1280 and 390 nothing is cut off and the page does not scroll sideways
- [ ] The browser console has no errors
