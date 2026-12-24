# Icons

126 icons; the code for each is in `assets/icons.js`. This page says what each one means. Use the same icon for the same action across the whole panel: people recognize it before they read the label.

## Menu sections

| Name | When to use |
|---|---|
| `chart` | Statistics, reports |
| `grid` | Catalog, a group of sections |
| `box` | Products, an item |
| `warehouse` | Warehouse, stock |
| `tree` | Assortment, a nested list |
| `message` | Chat, message |
| `broadcast` | Mailing, broadcast |
| `cart` | Orders, cart |
| `card` | Payments, bank card |
| `truck` | Delivery |
| `users` | Customers, users |
| `crown` | VIP, rank |
| `team` | Team, staff |
| `shield` | Roles, permissions, security |
| `file` | Pages, document |
| `star` | Reviews, rating, favorite |
| `gift` | Promotions, gift, bonus |
| `wallet` | Finances, balance |
| `layout` | Panel, layout |
| `settings` | Settings |
| `home` | Home |
| `store` | Store, pickup |

## Actions

| Name | When to use |
|---|---|
| `plus` | Add, create |
| `minus` | Remove, active filter |
| `x` | Close, clear |
| `edit` | Edit a record |
| `pencil` | Change a line or field |
| `trash` | Delete |
| `copy` | Copy, duplicate |
| `save` | Save |
| `upload` | Import, upload a file |
| `download` | Export, download |
| `printer` | Print |
| `refresh` | Refresh, retry |
| `undo` | Undo, return, reset |
| `redo` | Redo |
| `external` | Open in a new tab |
| `link` | Link |
| `send` | Send |
| `paperclip` | Attach a file |
| `archive` | Archive |
| `circleMinus` | Remove from a group |
| `power` | Turn on |
| `powerOff` | Turn off |
| `play` | Start |
| `login` | Sign in |
| `logout` | Sign out |

## Navigation

| Name | When to use |
|---|---|
| `down` | Expand a list, select |
| `up` | Collapse a list |
| `left` | Back, previous page |
| `right` | Forward, expand a group |
| `updown` | Sorting, choosing a value |
| `arrowUp` | Move up, expense |
| `arrowDown` | Move down, income |
| `arrowLeft` | Back to the list |
| `arrowRight` | Go on |
| `arrowUpRight` | Open a related record |
| `sidebar` | Collapse the menu |
| `more` | Row menu |
| `moreH` | More actions in a row of buttons |
| `grip` | Drag |

## Search and view

| Name | When to use |
|---|---|
| `search` | Search |
| `sliders` | Table filters |
| `filter` | Filter, funnel |
| `list` | List, menu on a phone |
| `eye` | Show, preview |
| `eyeOff` | Hide |
| `calendar` | Date, period |
| `dashed` | Filter that is not selected |
| `check` | Selected, done |

## Statuses and hints

| Name | When to use |
|---|---|
| `ok` | Success, paid |
| `fail` | Error, declined |
| `alert` | Pending, needs attention |
| `warning` | Warning |
| `info` | Explanation |
| `help` | Help next to a title |
| `ban` | Block, cancel |
| `clock` | Time, waiting |
| `history` | Change history |
| `loader` | Loading, spins |
| `wifiOff` | No connection |
| `lock` | Locked, password |
| `unlock` | Unlocked |
| `key` | Access key |
| `shieldCheck` | Protection on, verified |
| `shieldOff` | Protection off |
| `bell` | Notifications |
| `bellOff` | Notifications off |
| `flag` | Mark, report, goal |
| `bookmark` | Bookmark |
| `lifebuoy` | Support, ticket |

## People and contact

| Name | When to use |
|---|---|
| `user` | Profile, one person |
| `userPlus` | Invite, add |
| `mail` | Email |
| `phone` | Phone, SMS |
| `messages` | All conversations |
| `messagePlus` | New conversation |
| `megaphone` | Announcement |
| `thumbsUp` | Like, recommendation |
| `heart` | Favorite, regular customer |
| `pin` | Address, city |
| `globe` | Website, language, domain |

## Money and sales

| Name | When to use |
|---|---|
| `banknote` | Cash, transfer |
| `bank` | Bank, account |
| `receipt` | Receipt |
| `percent` | Discount, percentage |
| `ticket` | Promo code, ticket |
| `tag` | Category, label, price |
| `bag` | Purchase |
| `trendUp` | Growth |
| `trendDown` | Decline |
| `pie` | Shares, structure |
| `activity` | Activity, load |

## Things and files

| Name | When to use |
|---|---|
| `shirt` | Clothing |
| `ruler` | Size |
| `barcode` | SKU, barcode |
| `palette` | Color, appearance |
| `layers` | Layers, variants |
| `image` | No photo, picture |
| `camera` | Take a photo |
| `folder` | Folder |
| `folderPlus` | New folder |
| `inbox` | Inbox, empty |
| `code` | Code, integrations |
| `sun` | Light theme |
| `moon` | Dark theme |

## Rules

- **Size:** 16 by default, 14 in dense rows and for arrows, 12 for sorting, 18 in toasts, 26 in empty states.
- **Color** follows the text. `--icon` by default, `--text` on the active item, `--red` for deletion.
- **Without a label** an icon is fine only for familiar actions: close, search, more, copy. Such a button needs an `aria-label`.
- **Next to text** an icon decorates rather than explains, so screen readers skip it.
- **Missing an icon?** Draw it on the same grid: a 24×24 field, the drawing within 2–22, a 2 px line, `stroke-linecap="round"`, `stroke-linejoin="round"`, no fill. Add a line to `ICONS` and to this page.
- **Do not mix** with other sets, emoji or filled glyphs: a different line weight shows at once.

## React example

Copy the `ICONS` object into your own module and add an export:

```jsx
export const Icon = ({ name, size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}
    dangerouslySetInnerHTML={{ __html: ICONS[name] }} />
);
```

Pass the name only from code, never from user data.
