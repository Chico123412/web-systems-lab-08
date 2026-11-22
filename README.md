# Study Planner — лабораторна робота №11

Продовження Study Planner із REST API, маршрутизацією та автентифікацією.

Варіант 8. Потрібні Node.js 22.22+ і npm. Використано React 19.3.1,
TypeScript 5.9 та React Router 8. Гілка: `feature/routing-auth`.

## Реалізовано

- React Router 8 у Declarative Mode для парного варіанта №8;
- маршрути `/tasks`, `/tasks/:taskId`, `/login`, `/profile`;
- route params для сторінки деталей і query params для фільтра та пагінації;
- спільний layout і навігація без перезавантаження сторінки;
- Login через DummyJSON, Auth Context, logout та protected route;
- React Hook Form і Zod для Login та форми завдання;
- один `TaskFormDialog` у режимах create та edit;
- CRUD-дії лише для авторизованого користувача;
- статистика, фільтри, підтвердження та скасування видалення протягом 5 секунд;
- централізований `Authorization: Bearer <token>`;
- SCSS зі структурованими BEM-класами;
- сторінка 404 та відновлення сесії після перезавантаження.

## Тестовий користувач

- username: `emilys`
- password: `emilyspass`

## Запуск

```bash
npm install
npm run dev
```

## Перевірка

```bash
npm run lint
npm test
npm run build
```

## Що залишилось із попередніх робіт

Додавання, редагування, checkbox виконання, статистика та progress bar.
Фільтри за статусом і пріоритетом, пошук, пагінація, порожній стан.
Спільний стан через Context API + useReducer, власні hooks, localStorage,
підтвердження видалення і Undo на 5 секунд. Таймер живе у TasksProvider,
тому перехід на іншу сторінку не скасовує його.
Заголовок вкладки відображає кількість активних завдань. Hook
`useLocalStorage<T>` використано для останнього username, але не пароля.

## Робота з API

API layer: `src/api/httpClient.ts`. Repository: `src/repositories/taskRepository.ts`.
GET списку використовує `limit` та `skip`, завантажені сторінки об'єднуються;
пагінація та фільтрація у UI працюють по всій колекції.
GET деталей виконується за ID. Для POST, PATCH і DELETE передається Bearer token.
AbortController скасовує GET при демонтуванні компонента.

DummyJSON — демонстраційний API: він повертає відповідь на POST/PATCH/DELETE,
але не змінює серверну базу. Тому клієнт зберігає створені записи, зміни та
видалення у `study-planner-lab11-changes` в localStorage. Створені записи мають
локальні ID. PATCH/DELETE для них повертають 404, який обробляється лише для
відомого клієнтського запису; його зміни зберігаються локально. Для звичайних
серверних записів помилки не приховуються.

`createdBy` і `createdAt` — client-owned metadata, бо /todos не надає цих полів.
Для нових завдань вони беруться із сесії та поточного часу. Для початкових
завдань показується ID користувача, а дата позначається як невідома.

## Де дивитись код

- `src/App.tsx`, `src/main.tsx` — Declarative routing для варіанта 8.
- `src/routes/ProtectedRoute.tsx` — захист профілю.
- `src/context/AuthContext.tsx` — login, logout, відновлення сесії.
- `src/context/TasksProvider.tsx`, `src/reducers/taskReducer.ts` — завдання та Undo.
- `src/components/TaskFormDialog.tsx` — єдина форма create/edit.
- `src/schemas/` — Zod-схеми.
- `src/api/httpClient.ts` — централізований Authorization header.
- `tests/` — reducer, repository, валідація та DOM-сценарії.

Token збережений у localStorage лише для навчальної демонстрації. Таке сховище
доступне JavaScript і вразливе при XSS; у production потрібна продумана серверна
сесія та захист на backend. Приховування кнопок не замінює серверної авторизації.

Додатково: 404, nested layout routes, повернення після Login, відновлення сесії.
Реєстрація, admin-маршрут та refresh-token flow не реалізовані.
