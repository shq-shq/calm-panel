# Panel elements

Ready-made markup. Styles are in `assets/panel.css`, behavior is in `assets/panel.js`, and it all works together in `assets/example.html`. The text in the examples is English; write yours in the user's language.

Contents: [Frame](#frame) · [Menu](#menu) · [Header](#header) · [Buttons](#buttons) · [Fields](#fields) · [Choices](#choices) · [Tabs and filters](#tabs-and-filters) · [KPIs and cards](#kpis-and-cards) · [Table](#table) · [Statuses and tags](#statuses-and-tags) · [Action menu](#action-menu) · [Dialogs](#dialogs) · [Toasts](#toasts) · [Empty state and loading](#empty-state-and-loading) · [Conversation](#conversation) · [Pagination and row selection](#pagination-and-row-selection) · [Profile](#profile) · [Charts](#charts) · [History](#history) · [Settings](#settings) · [Filter drawer](#filter-drawer)

## Frame

```html
<div class="app">
  <aside class="side">…menu…</aside>
  <main class="main">…header and blocks…</main>
</div>
<script src="icons.js"></script>
<script src="panel.js"></script>
```

The menu is 240 wide and always in place; the content scrolls. Blocks are 17 apart.

## Menu

```html
<a class="nav" href="/stats"><i data-icon="chart"></i><span>Statistics</span></a>

<button class="nav" data-toggle aria-expanded="true" aria-controls="g-orders">
  <i data-icon="cart"></i><span>Orders and payments</span><i class="nav__arrow" data-icon="right" data-size="14"></i>
</button>
<div class="nav__sub" id="g-orders">
  <a class="nav" href="/orders" aria-current="page"><i data-icon="cart"></i><span>Orders</span></a>
  <a class="nav" href="/chats"><i data-icon="message"></i><span>Chats</span><span class="nav__count">3</span></a>
</div>
```

- `aria-current="page"` marks the open section, and the style follows from it.
- The group with the open section is expanded, the others are up to you.
- 6–9 items at the top level, 2–5 in a group. Settings sit apart at the bottom.
- Show a counter only where something is waiting for action.
- Give every item a `title` for the collapsed menu, where labels are hidden.

## Header

```html
<header class="head">
  <button class="icon-btn icon-btn--box menu-open" data-menu-open aria-label="Open menu"><i data-icon="list"></i></button>
  <div class="head__title"><h1>Orders</h1><p>All orders: payment, packing and delivery.</p></div>
  <div class="row">
    <button class="btn"><i data-icon="download"></i>Export</button>
    <button class="btn btn--primary"><i data-icon="plus"></i>New order</button>
  </div>
</header>
```

On a record page, put this above the title: `<a class="back" href="/orders"><i data-icon="arrowLeft"></i>Back to orders</a>`.

## Buttons

| Class | When |
|---|---|
| `btn btn--primary` | The main action, one per screen or dialog |
| `btn` | Other actions |
| `btn btn--ghost` | Minor actions next to ordinary ones |
| `btn btn--danger` | A dangerous action on a screen |
| `btn btn--delete` | Confirming deletion in a dialog |
| `btn btn--dark` | On a dark cover and in the selection bar |
| `icon-btn` | A single icon, `aria-label` is required |

Sizes: 34 by default, `btn--sm` is 30 for use inside cards, `btn--lg` is 40 for sign-in.

```html
<button class="btn btn--primary" aria-busy="true"><i data-icon="loader"></i>Saving…</button>
<button class="btn btn--primary" disabled>Create</button>
```

A disabled button must explain itself: what is missing should be visible nearby. If it is not obvious, keep the button active and show the errors after it is pressed.

## Fields

```html
<div class="field">
  <label for="sku">SKU</label>
  <input class="input" id="sku" value="FT-01" aria-invalid="true" aria-describedby="sku-err">
  <span class="error" id="sku-err">This SKU is already taken</span>
</div>

<div class="field">
  <label for="city">City</label>
  <select class="input" id="city"><option>Boston</option></select>
  <span class="hint">Affects delivery time</span>
</div>

<label class="drop"><i data-icon="upload" data-size="18"></i>Drop photos here or choose a file<span class="hint">PNG or JPG, up to 50 MB</span><input class="sr-only" type="file"></label>
```

- Put short fields in a row inside `.form-row`: on a phone they stack by themselves.
- The label is always above the field. A placeholder is an example, not a name.
- Field width hints at length: year and quantity are narrow, a name takes the full width.
- Validate on blur or on submit, not on every keystroke. An error disappears as soon as it is fixed.
- Most fields are usually required, so mark the optional ones: "Comment (optional)".

## Choices

```html
<label class="row"><input class="check" type="checkbox"> Print labels</label>
<label class="row"><input class="check" type="radio" name="d"> Courier</label>
<label class="row"><input class="toggle" type="checkbox" role="switch"> Show on the site</label>
```

A checkbox is ticked now and saved later. A toggle takes effect at once. Radio buttons are for 2–4 options, all visible. For more use a `select`, for more than 10 a searchable list.

## Tabs and filters

```html
<div class="tabs" role="tablist" aria-label="Status">
  <button role="tab" aria-selected="true">All<span>64</span></button>
  <button role="tab" aria-selected="false">New<span>12</span></button>
</div>
<button class="chip" aria-pressed="false"><i data-icon="dashed" data-size="14"></i>In stock</button>
<button class="chip" aria-pressed="true"><i data-icon="check" data-size="14"></i>Hidden</button>
```

A tab shows one part of the list; chips can be combined.

## KPIs and cards

```html
<section class="grid grid--4">
  <dl class="kpi"><dt>Awaiting payment</dt><dd style="color:var(--orange)">12</dd><small>today</small></dl>
</section>

<section class="card">
  <div class="card__head"><h2>Payment</h2><span class="tag is-green">Verified</span></div>
  <dl class="kv">
    <div><dt>Amount</dt><dd>$149</dd></div>
    <div><dt>Method</dt><dd>Card</dd></div>
  </dl>
</section>

<div class="tile"><span>Spent</span><b>$2,890</b></div>
<div class="note"><i data-icon="info"></i>New permissions apply from the next sign-in.</div>
<div class="bar" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100" aria-label="Completed"><i style="width:62%"></i></div>
```

Do not nest a card in a card: use tiles, `.kv` or lines inside.

## Table

```html
<section class="panel">
  <div class="panel__tools">…tabs, search, filters…</div>
  <div class="table-wrap"><table class="table">
    <thead><tr>
      <th>Number</th><th>Customer</th>
      <th class="num" aria-sort="descending"><button class="sort">Amount<i data-icon="updown" data-size="12"></i></button></th>
      <th>Status</th><th class="fit"><span class="sr-only">Actions</span></th>
    </tr></thead>
    <tbody><tr>
      <td class="mono">10482</td>
      <td><div class="two"><b>Anna Brooks</b><span>anna@example.com</span></div></td>
      <td class="num"><span class="strong">$129</span></td>
      <td><span class="status is-green">Paid</span></td>
      <td><button class="icon-btn" data-menu="#rowMenu" aria-haspopup="menu" aria-expanded="false" aria-label="Actions for order 10482"><i data-icon="more"></i></button></td>
    </tr></tbody>
  </table></div>
</section>
```

The header is 39 high, a row is 54. Text in cells does not wrap; give a long description the `text` class. For a title instead of tabs use `.panel__head` with an `h2`, for totals use `tfoot`. On a narrow screen the table scrolls sideways inside its panel; the page does not.

## Statuses and tags

`.status` is the state of a record and has a dot. `.tag` is an attribute: a role, a category, a discount. Use only one of them in a row, because their heights differ.

| Class | Meaning | Examples |
|---|---|---|
| `is-green` | Good, finished | Paid, Delivered, Active |
| `is-orange` | Waiting for someone, or about to become a problem | Awaiting payment, In review, Running low |
| `is-blue` | Running on its own, nothing to do | On the way, In repair, Sending |
| `is-red` | Bad, stopped | Canceled, Error, Declined |
| `is-purple` | New, scheduled | New, Scheduled |
| no color | Neutral | Draft, Completed, Archived |
| `is-indigo`, `is-black` | Tags only: role, channel, section | Manager, Owner |

The meaning is always written out. The same status has the same color across the whole panel.

## Action menu

```html
<div class="menu" id="rowMenu" role="menu" hidden>
  <button role="menuitem"><i data-icon="edit"></i>Edit</button>
  <hr>
  <button role="menuitem" class="danger"><i data-icon="trash"></i>Delete</button>
</div>
```

Delete comes last, after a line. One menu serves every row: when it opens, it fires `menu:open` with the pressed button in `event.detail`, and the record number comes from there.

## Dialogs

```html
<button class="btn" data-open="#dlg">Open</button>
<dialog class="modal modal--sm" id="dlg" aria-labelledby="dlgT">
  <div class="modal__head"><h2 id="dlgT">Delete this product?</h2><button class="icon-btn" data-close aria-label="Close"><i data-icon="x"></i></button></div>
  <div class="modal__body"><p class="muted">You can restore it from the archive for 30 days.</p></div>
  <div class="modal__foot"><button class="btn" data-close>Cancel</button><button class="btn btn--delete">Delete</button></div>
</dialog>
```

With `<form data-guard>` inside, a dialog that is being closed with unsaved input asks first, in its own footer. After saving, call `form.reset()` and `dialog.close()`. On opening, focus goes to the first field, not to the close button. Open a dialog created by a script with `panelOpen(dialog)` and close it with `panelClose(dialog)`.

`panel.js` has four strings of its own. For another language, set them before the script loads:

```html
<script>window.panelText = { close: 'Закрыть', ask: 'Закрыть без сохранения?', stay: 'Продолжить', drop: 'Закрыть' }</script>
<script src="panel.js"></script>
```

## Toasts

`toast('ok', 'Product created', 'Already visible on the site', { href: '/products/14', label: 'Open' })`, where the last part is optional. Types: `ok`, `fail`, `warning`, `info`. If an error needs action, show it in place rather than in a toast, because a toast disappears.

## Empty state and loading

```html
<div class="empty">
  <span class="icon-tile"><i data-icon="box" data-size="26"></i></span>
  <div><h2>Your products will appear here</h2><p>Add the first one by hand or upload a list.</p></div>
  <div class="row"><button class="btn"><i data-icon="upload"></i>Import</button><button class="btn btn--primary"><i data-icon="plus"></i>Add</button></div>
</div>

<tr aria-hidden="true"><td><span class="skeleton" style="width:40px"></span></td><td><span class="skeleton" style="width:160px"></span></td></tr>
```

Give the container that is loading `aria-busy="true"`.

## Conversation

```html
<section class="panel chat">
  <div>…<button class="dialog" aria-current="true"><span class="avatar">A</span><span class="two"><b>Anna</b><span>When will it arrive?</span></span></button></div>
  <div class="feed"><div class="msg">When will it arrive?<time>16:23</time></div><div class="msg msg--out">Tomorrow before 6 pm.<time>16:28</time></div></div>
  <aside>…customer details…</aside>
</section>
```

## Pagination and row selection

```html
<nav class="pages" aria-label="Pages">
  <span class="muted">1–50 of 212</span><span class="spacer"></span>
  <button aria-label="Previous page" disabled><i data-icon="left" data-size="14"></i></button>
  <button aria-current="page">1</button><button>2</button>
  <button aria-label="Next page"><i data-icon="right" data-size="14"></i></button>
</nav>

<div class="bulk" id="bulk" hidden><span>Selected: 4</span>
  <button class="btn btn--dark"><i data-icon="printer"></i>Print</button>
  <button class="icon-btn" aria-label="Clear selection"><i data-icon="x"></i></button>
</div>
```

`.pages` goes inside `.panel` under the table; `.bulk` goes outside it and is fixed to the bottom.

## Profile

```html
<div class="profile__bar">
  <button class="icon-btn icon-btn--box menu-open" data-menu-open aria-label="Open menu"><i data-icon="list"></i></button>
  <a class="back" href="/customers"><i data-icon="arrowLeft"></i>Back to customers</a>
</div>
<div class="profile">
  <section class="hero">
    <div class="hero__top">
      <div class="cell"><span class="avatar">OD</span><div><h1>Oliver Dean</h1><span class="muted">Customer since 4 Nov 2026</span></div></div>
      <div class="row"><span class="tag is-indigo">Regular</span></div>
      <div class="row"><button class="btn btn--dark"><i data-icon="message"></i>Message</button></div>
    </div>
    <div class="hero__body">
      <h2 class="caps">Contacts</h2>
      <div class="form-row"><div class="tile"><span>Email</span><b>oliver@example.com</b></div><div class="tile"><span>Phone</span><b>+1 555 010 0104</b></div></div>
      <h2 class="caps">Came from</h2>
      <div class="block"><span class="icon-tile"><i data-icon="globe"></i></span><div class="two"><b>Website</b><span>Recommended by a friend</span></div></div>
    </div>
  </section>
  <div class="stack">
    <section class="balance"><h2 class="caps">Bonus credit</h2><p style="font-size:28px;font-weight:600">$150</p></section>
    <section class="card card--round"><div class="card__head"><h2>Recent orders</h2></div>…</section>
  </div>
</div>
```

There is no usual header here, so `.profile__bar` is required: without it the menu cannot be opened on a phone.

## Charts

Bars without a library. The height of each `i` is a percentage of the top step; there are five steps including zero.

```html
<section class="card">
  <div class="card__head"><h2>Revenue by day, $</h2></div>
  <div class="plot" role="img" aria-label="Revenue this week: from $400 to $1,800, highest on Friday">
    <div class="plot__y"><span>2,000</span><span>1,500</span><span>1,000</span><span>500</span><span>0</span></div>
    <div class="plot__area"><i style="height:20%" title="Mon: $400"></i><i style="height:90%" title="Fri: $1,800"></i></div>
    <div class="plot__x"><span>Mon</span><span>Fri</span></div>
  </div>
</section>
<div class="meter"><div><span>Search</span><b class="strong">134, 43%</b></div><div class="bar"><i style="width:43%"></i></div></div>
```

- For a line use SVG with a `viewBox`, `stroke="#161616"`, `stroke-width="2"`, `vector-effect="non-scaling-stroke"` and no fill.
- Choose a round top step slightly above the maximum.
- `title` is visible only with a mouse, so give the numbers in a table inside `<details>` as well.
- For a chart next to a breakdown use `.split.split--stats`.

## History

```html
<ul class="log"><li><time>22 Dec 14:05</time><div>Prepayment $40, card</div></li></ul>
```

Newest first. For more than six events add a "Show all" button.

## Settings

```html
<div class="settings">
  <nav aria-label="Settings sections"><a class="nav" href="/settings" aria-current="page"><i data-icon="store"></i><span>General</span></a></nav>
  <div class="stack">
    <section class="card"><div class="card__head"><h2>Operation</h2></div>
      <label class="option"><span class="two"><b>Accept orders</b><span>When this is off, the Buy button disappears</span></span><input class="toggle" type="checkbox" role="switch" checked></label>
    </section>
  </div>
</div>
```

## Filter drawer

```html
<dialog class="modal drawer" id="filters" aria-labelledby="fT"><form method="dialog">
  <div class="modal__head"><h2 id="fT">Filters</h2><button type="button" class="icon-btn" data-close aria-label="Close"><i data-icon="x"></i></button></div>
  <div class="modal__body"><h3 class="caps">Category</h3><label class="row"><input class="check" type="checkbox"> T-shirts</label></div>
  <div class="modal__foot"><button type="reset" class="btn">Reset</button><button class="btn btn--primary">Show 19</button></div>
</form></dialog>
```

The last card in a grid: `<button class="new-card"><i data-icon="plus" data-size="20"></i>Create segment</button>`.
