<a href="README.md">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/switch-en-dark.webp">
    <img alt="English version: read in English" src="docs/switch-en-light.webp" width="100%">
  </picture>
</a>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/ru/header-dark.webp">
  <img alt="calm-panel: скилл для Claude, который делает спокойные рабочие панели" src="docs/ru/header-light.webp">
</picture>

<br>

**calm-panel** учит Claude делать админки, CRM, дашборды и кабинеты в одном спокойном стиле. Серый фон, белые карточки, одна чёрная кнопка. Цвет появляется только там, где он что-то сообщает.

Вы пишете «сделай панель для сервисного центра» и получаете рабочие экраны: с поиском, фильтрами, формами, пустыми состояниями и ошибками.

**[Открыть живое демо →](https://shq-shq.github.io/calm-panel/demo/ru/)**

```bash
npx skills add shq-shq/calm-panel
```

[Установка](#установка) · [Как пользоваться](#как-пользоваться) · [Что умеет](#что-умеет) · [Живой пример](#живой-пример) · [Что внутри](#что-внутри)

## Живой пример

Панель сервисного центра по ремонту техники. Восемь связанных экранов на чистом HTML, CSS и JS. Нажмите на экран, чтобы открыть его вживую.

<table>
  <tr>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/ru/#/repairs"><img alt="Список заявок с показателями, вкладками и таблицей" src="docs/ru/screen-list.webp"></a><br><sub><b>Список.</b> Показатели, вкладки, поиск, сортировка</sub></td>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/ru/#/repairs/1331"><img alt="Карточка заявки: смета, оплата, история" src="docs/ru/screen-card.webp"></a><br><sub><b>Карточка записи.</b> Смета, оплата, история</sub></td>
  </tr>
  <tr>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/ru/#/clients/3"><img alt="Профиль клиента с тёмной обложкой" src="docs/ru/screen-profile.webp"></a><br><sub><b>Профиль.</b> Контакты, баланс, прошлые заявки</sub></td>
    <td width="50%"><a href="https://shq-shq.github.io/calm-panel/demo/ru/#/stats"><img alt="Сводка с графиком выручки по дням" src="docs/ru/screen-stats.webp"></a><br><sub><b>Сводка.</b> График, разбивка, сравнение периодов</sub></td>
  </tr>
</table>

Данные вымышленные, изменения живут до перезагрузки страницы. Демо работает и без интернета: скачайте репозиторий и откройте [`demo/ru/index.html`](demo/ru/index.html) двойным щелчком.

## Установка

**Одной командой.** Нужен Node.js:

```bash
npx skills add shq-shq/calm-panel
```

[Установщик](https://github.com/vercel-labs/skills) спросит, для какого агента ставить. Добавьте `-g`, чтобы скилл работал во всех проектах.

**Вручную, для Claude Code.** Скопируйте папку [`skills/calm-panel`](skills/calm-panel) в папку скиллов.

macOS и Linux:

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

Чтобы скилл работал только в одном проекте, положите папку в `.claude/skills/` внутри него.

**Приложение Claude.** Упакуйте папку `skills/calm-panel` в `.zip` и загрузите там, где настраиваются скиллы.

## Как пользоваться

Пишите обычными словами, скилл подключится сам:

> Сделай панель для кофейни: заказы, меню и смены бариста

> Добавь в нашу админку экран «Поставщики»

> Переделай эту таблицу, в ней невозможно ничего найти

Или вызовите напрямую: `/calm-panel`.

Сам скилл написан на английском, но интерфейс Claude делает на том языке, на котором вы просите.

Скилл только для панелей. Лендинги, витрины, мобильные приложения и презентации он не делает: там другие задачи и другой дизайн.

## Что умеет

### Один стиль во всём

<img alt="Кнопки, статусы, цвета, поля, переключатели, меню и уведомления" src="docs/ru/components.webp">

Все цвета заданы переменными в начале [`panel.css`](skills/calm-panel/assets/panel.css). Поменяйте `--primary`, и панель станет вашего цвета.

### Состояния, про которые забывают

<img alt="Загрузка, ошибка, пустой список и проверка формы" src="docs/ru/states.webp">

Загрузка, пусто, ничего не нашлось, ошибка, нет доступа, неверно заполненная форма. Окно переспросит, если закрыть его с введёнными данными.

### Телефон

<img alt="Список, профиль и карточка на экране телефона" src="docs/ru/mobile.webp">

Панель рассчитана на компьютер, но на узком экране не ломается: меню выезжает, колонки складываются, таблица прокручивается внутри себя.

### 126 иконок

<img alt="Все 126 линейных иконок" src="docs/icons.webp">

Один набор, одна толщина линии. Какая что означает, написано в [справочнике](skills/calm-panel/references/icons.md).

## Что внутри

```text
skills/calm-panel/
├── SKILL.md                  когда применять, как делать панель, чек-лист
├── references/
│   ├── screens.md            типы экранов и их строение
│   ├── components.md         готовая разметка элементов
│   └── icons.md              что означает каждая иконка
└── assets/
    ├── panel.css             стили
    ├── panel.js              меню, окна, уведомления, без библиотек
    ├── icons.js              код иконок
    └── example.html          рабочий экран «Заказы»
demo/                         панель сервисного центра на английском
demo/ru/                      она же на русском
docs/                         картинки для этой страницы
```

Стили и скрипты работают и без Claude: подключите `panel.css`, `icons.js` и `panel.js` к своей странице.

## Благодарности

- Иконки: [Lucide](https://lucide.dev), [лицензия ISC](licenses/lucide.txt).
- Шрифты: [Geist и Geist Mono](https://vercel.com/font), загружаются с Google Fonts.

## Лицензия

[MIT](LICENSE), © 2026 shq-shq. На иконки действует [лицензия Lucide](licenses/lucide.txt).
