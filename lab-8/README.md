# Мої 3 найкращі міста світу

Лабораторна робота 8 з дисципліни «WEB-програмування»:
**«Робота з даними з API на TypeScript»**.

Базовий проєкт — багатосторінковий блог із лабораторної роботи 1 (Софія, Будапешт, Загреб).

## Структура
```
my-best-cities/
├── index.html, city-*.html, form.html
├── images/
├── css/main.css          # результат компіляції SCSS
├── src/sensors.ts        # типізоване завантаження та відображення сенсорів
├── dist/sensors.js       # JavaScript для браузера, згенерований TypeScript
├── tsconfig.json         # налаштування компілятора TypeScript
├── scss/
│   ├── _variables.scss   # кольори, відступи, container, breakpoints
│   ├── _mixins.scss      # respond-to, flex-center, container, card, responsive-grid
│   ├── _base.scss        # reset, body, типографіка, img, form controls
│   ├── _layout.scss      # container, header/nav, hero, city, form, footer
│   ├── _components.scss  # button, card, сітки, stat, warning, table, fieldset
│   └── main.scss         # точка входу (@use)
└── package.json
```

## Компіляція SCSS
```
npm install
npm run build     # одноразово: scss/main.scss -> css/main.css
npm run sass      # режим watch
```
(або VS Code + Live Sass Compiler → Watch Sass)

## Компіляція TypeScript
```
npm install
npm run build:ts   # src/sensors.ts -> dist/sensors.js
```

## Адаптивність (Mobile First)
| Стан | Ширина | Що змінюється |
|------|--------|----------------|
| Mobile | < 768px | одна колонка, навігація й footer у колонку |
| Tablet | 768–1024px | рейтинг/цифри/напрями — 2 колонки, hero у 2 колонки, nav/footer у рядок |
| Desktop | > 1024px | рейтинг — 3, «Блог у цифрах» — 5, «Що можна зробити» — 4 колонки, форма 2fr / 1fr |

## Автор
Процака Максим

## Сайт
https://flopi4.github.io/my-best-cities/lab-8/
