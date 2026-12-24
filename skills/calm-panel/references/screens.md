# Panel screen types

How to choose a type and how to build it. Classes come from `assets/panel.css`.

Contents: [List](#list) · [Tree](#tree) · [Record page](#record-page) · [Profile](#profile) · [Overview](#overview) · [Conversation](#conversation) · [Card grid](#card-grid) · [Permissions](#permissions) · [Settings](#settings) · [Dialog](#dialog) · [Filter drawer](#filter-drawer) · [Sign-in](#sign-in) · [States](#states)

| What the person needs | Type |
|---|---|
| Find a record among many, compare, act on several at once | List |
| Make sense of nesting: categories, folders, departments | Tree |
| Study one record and decide what to do with it | Record page |
| Understand a whole customer or player | Profile |
| See how things are going | Overview |
| Answer messages | Conversation |
| Choose from a small set (up to 20) with descriptions | Card grid |
| Set who can do what | Permissions |
| Change options | Settings |
| Create or confirm something quickly without leaving the page | Dialog |

## List

The most common screen: orders, products, customers, payments, staff.

Top to bottom: header → KPIs (if they help people decide) → a white panel with tabs, search and filters, the table, pagination.

**Columns.** No more than 8–9. Order: selection → code → main column (name plus second line) → attributes → number → status → date → actions.

- The main column stretches, the others fit their content.
- The second line (`.two span`) holds what clarifies the main text: email, size, variant. Two columns become one.
- Numbers go right, `.num`. Money is `.strong`.
- A status is a `.status` with a dot, an attribute is a `.tag`.
- The last column is `more`. Show at most two actions in a row and put the rest in the menu.

**KPIs**: 3–4 of them, each answering "what should I do now?". Color only what needs attention or is good news. Under the number, state the period: "today", "with current filters".

**Tabs** split by status and show counts. The statuses add up to "All".

**Search** covers the code, the name and the main field, and the placeholder says so. The `/` key puts the cursor there.

**Row selection.** As soon as something is selected, `.bulk` appears at the bottom: how many are selected, 2–4 actions, a close button.

**Clicks.** The name or number opens the record page. A toggle in a row takes effect at once and is confirmed with a toast.

**Pagination** starts at 50 rows. For long lists show "1–50 of 212".

## Tree

A catalog, a company structure, folders.

- Levels differ by border: the top one is solid with a radius of 8; the middle one is solid on `--subtle`; nested ones are dashed.
- Indent by 16 per level. Do not go deeper than four levels; open a separate page instead.
- A row is 30–33 high: arrow, name, short details in gray, then totals and actions on the right.
- Each level ends with a dashed "＋ Add …" row that names exactly what will be added.
- The arrow is a `button` with `aria-expanded`. Remember which branches are open.
- "Move up" and "Move down" stay visible but disabled on the first and last rows.

## Record page

An order, a payment, a ticket. Two columns: `.split`, the main one wider.

- At the top: a back link, a title with the number and status, key dates below it separated by "•". On the right, 1–2 actions.
- **Left**, the content: what it is, who the customer is, line items, comments, history.
- **Right**, control and money: status change, dangerous actions, payment, details.
- Show "label — value" data as a `.kv` list, and short important values as `.tile`.
- History is a list of events from top to bottom. Collapse it when it gets long.
- "Cancel" and "Delete" are red text, not a red fill, so they do not compete with ordinary actions. The fill appears only in the confirmation dialog.

## Profile

A customer, a player, a team member. Bigger and softer than other screens: `.profile`, radius 30. Instead of the usual header it has `.profile__bar` with the menu button and a back link.

- On the left, `.hero`: a dark cover with the name, tags and actions (`.btn--dark`), overlapped by a white `.hero__body` with groups under `.caps` labels.
- On the right: a `.balance` card (if there is money or bonus credit), short statistics, the rest as `.card--round`.
- On a dark background a progress bar in its usual colors disappears: give the track `--dark-line` and make the fill white. The avatar in the cover is already recolored.
- Order of groups: contacts and state → where they came from → activity.

## Overview

Statistics and finances.

- A row of KPIs with the change against the previous period (`.tag.is-green`, `.tag.is-red`). Growth is not always good: more refunds is red.
- Below, the main chart takes 2/3 of the width and a breakdown takes 1/3, followed by "top" and "by status" lists.
- One series is a 2 px black line or black bars. Two series are black and `--sort`, with a legend. Split more than three into separate charts.
- Horizontal grid lines in `--line`, 4–5 steps. Axis labels are 11 px, `--muted`.
- Counts and money start at zero. A non-zero axis is acceptable for ratings and prices.
- Give the same numbers as text or a table next to the chart: not everyone will be able to see it.
- The period is chosen at the top and applies to the whole screen.

## Conversation

Three columns, `.chat`: conversations 340, the feed, customer details 300.

- A conversation row: avatar, name, date, last message on one line, topic tags. Unread ones are bold with a dot.
- Above the feed, a line with the related record: number, amount, status. Nobody has to look it up.
- Their messages are on the left in white, yours on the right in black, system ones centered with a dashed border.
- The input is fixed at the bottom. Enter sends, Shift+Enter adds a line. Empty messages are not sent.
- When the conversation is closed, replace the input with an explanation and a "Reopen" button.

## Card grid

Segments, templates, integrations, plans. `.grid--3`, cards in a row have equal height.

Inside: `.icon-tile` and a name with a description → condition tags → 2 tiles with numbers → 1–2 buttons. The last card is dashed: "Create …".

## Permissions

A table with sections in rows, roles in columns and centered checkboxes.

- Under each section name, explain what exactly it allows.
- The owner's permissions are shown but cannot be changed.
- Changes accumulate, with a "Cancel / Save" bar at the bottom. Warn about unsaved changes before leaving the page.

## Settings

A list of sections on the left (240), cards with fields on the right.

- Fields in a card are grouped by meaning, 2–3 in a row if they are short.
- Toggles are a list: name, what will happen, the toggle on the right.
- Fields are saved with a button, toggles at once. Do not mix the two in one card.

## Dialog

A `<dialog>` element: trapping focus and closing on Escape come built in.

| Width | For |
|---|---|
| 440, `.modal--sm` | Confirmation |
| 678 | A form of up to 8 fields |
| 1098, `.modal--lg` | A form with a table inside |

- More fields than that need a separate page.
- Buttons are at the bottom right: "Cancel", then the main one. The main one names its action: "Create", "Receive 24 items".
- Confirm only what is irreversible or expensive. Name the object in the title, "Delete 'Straight blue jeans'?", and give the consequences and whether it can be restored in the text.
- If something has been typed into the form, ask before closing: `<form data-guard>` does this for you.
- Never open a dialog on top of a dialog.

## Filter drawer

Slides out on the right, `<dialog class="modal drawer">`, 380 wide.

Groups: checkboxes with counts, a from–to range, sizes as buttons, toggles. At the bottom, "Reset" and "Show 19", where the number updates as you choose. Active filters are visible above the table and can be removed one by one.

## Sign-in

A 420 card in the center, no menu. Logo, title, email, password with a show button, "Remember me", a full-width button.

The error is general: "Email or password is incorrect". Do not say which one. The fields have `autocomplete="username"` and `current-password`.

## States

A screen is not finished without them.

| State | What to show |
|---|---|
| Loading | `.skeleton` placeholders where the rows will be, with header and search already visible. Do not flash anything for the first 300 ms |
| Empty, no data yet | `.empty`: what will appear here and a button to create it |
| Nothing found | Repeat the query and offer "Reset" |
| Loading error | `.empty--error`: what happened and "Try again". Typed input is kept |
| Saving | A button with `aria-busy` that cannot be pressed twice |
| Success | A toast at the bottom right for 5 seconds, with a link to what was created |
| Field error | A red border, text under the field, the cursor in the first invalid field |
| No access | What is missing and whom to ask |
| Page not found | A button to the home page |
| Rows selected | An action bar at the bottom |
| Lots of data | Long names, large sums and hundreds of rows do not break the layout |
