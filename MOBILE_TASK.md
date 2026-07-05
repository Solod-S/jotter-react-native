# Задание для AI агента: мобильное приложение Jotter на Expo React Native

## 1. Цель задачи

Нужно разработать мобильное приложение для заметок **Jotter** на базе уже существующего Django backend.

Приложение будет писаться в отдельном уже созданном шаблоне **Expo React Native**. Backend находится в проекте `jotter-django` и предоставляет REST API для мобильного клиента.

Главная цель мобильного приложения: дать пользователю быстрый, спокойный и минимальный интерфейс для создания, просмотра, редактирования, поиска и удаления личных заметок.

Приложение должно ощущаться как рабочий инструмент для заметок, а не как демонстрационный экран. Основной фокус: текст пользователя, быстрый доступ к заметкам, понятная авторизация, устойчивое API-взаимодействие.

## 2. Технический стек мобильного приложения

Использовать:

- React Native
- Expo
- Expo Router
- Vanilla JavaScript
- Файлы `.js`, не `.ts` и не `.tsx`
- `fetch` для HTTP-запросов
- `expo-secure-store` для хранения JWT токенов
- `@tanstack/react-query` для загрузки, кеширования и мутаций данных
- Нативные компоненты React Native: `View`, `Text`, `TextInput`, `Pressable`, `FlatList`, `ScrollView`, `RefreshControl`

Не использовать:

- TypeScript
- axios
- AsyncStorage для JWT токенов
- web-only элементы: `div`, `span`, `img`, `button`, `input`
- Tailwind, CSS-файлы или HTML-подходы, если они не предусмотрены текущим Expo шаблоном
- жестко зашитый production API URL
- хранение секретов в `EXPO_PUBLIC_` переменных
- изменения в Django backend из мобильного проекта

Рекомендуемые зависимости для мобильного проекта:

```bash
npx expo install expo-secure-store
npx expo install react-native-safe-area-context react-native-screens expo-linking expo-constants
npm install @tanstack/react-query
```

Опционально, если будет реализован индикатор сети:

```bash
npx expo install @react-native-community/netinfo
```

## 3. Как запускать мобильное приложение

Сначала пробовать запуск через Expo Go:

```bash
npx expo start
```

Не создавать custom native build без необходимости.

Custom build нужен только если появятся библиотеки с кастомным native code. Для текущей задачи приложение должно работать в Expo Go.

## 4. Backend: что уже существует

Backend — Django-приложение Jotter.

Он умеет:

- регистрировать пользователя
- выдавать JWT access/refresh токены
- обновлять access token через refresh token
- хранить личные заметки пользователя
- хранить категории пользователя
- хранить теги пользователя
- создавать, читать, редактировать и удалять заметки
- создавать, читать, редактировать и удалять категории
- создавать, читать, редактировать и удалять теги
- автоматически привязывать данные к текущему authenticated user
- автоматически создавать `slug` для категорий и тегов
- отдавать Swagger документацию

Важно: все заметки, категории и теги изолированы по пользователю. Пользователь не должен видеть чужие данные.

## 5. Подготовка backend перед мобильной разработкой

Перед интеграционным тестированием мобильного приложения backend должен быть запущен.

На macOS:

```bash
cd /Users/serg/Documents/dev/python/jotter-django
python3.11 -m pipenv install
python3.11 -m pipenv run python manage.py migrate
python3.11 -m pipenv run python manage.py runserver
```

На Windows PowerShell для этого проекта используется такой паттерн:

```powershell
py -3.11 -m pipenv run python manage.py runserver
```

Swagger после запуска backend:

```text
http://127.0.0.1:8000/api/docs/
```

OpenAPI schema:

```text
http://127.0.0.1:8000/api/schema/
```

## 6. Конфигурация API URL в Expo

В мобильном проекте API URL должен задаваться через env-переменную:

```env
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
```

Для iOS Simulator обычно можно использовать:

```env
EXPO_PUBLIC_API_URL=http://127.0.0.1:8000
```

Для Android Emulator часто нужен адрес:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:8000
```

Для физического телефона в Expo Go нужно использовать LAN IP компьютера, например:

```env
EXPO_PUBLIC_API_URL=http://192.168.1.10:8000
```

После изменения `.env` нужно перезапустить Expo dev server.

В коде мобильного приложения не должно быть жестко зашитого API URL. Использовать:

```js
const API_URL = process.env.EXPO_PUBLIC_API_URL;
```

Если `EXPO_PUBLIC_API_URL` не задан, приложение должно показать понятную ошибку разработки, например: `API URL is not configured`.

## 7. Backend API endpoints

Все пути имеют trailing slash.

### Auth

```text
POST /api/auth/register/
POST /api/auth/token/
POST /api/auth/token/refresh/
```

### Notes

```text
GET    /api/notes/
POST   /api/notes/
GET    /api/notes/{id}/
PATCH  /api/notes/{id}/
DELETE /api/notes/{id}/
```

### Categories

```text
GET    /api/categories/
POST   /api/categories/
GET    /api/categories/{id}/
PATCH  /api/categories/{id}/
DELETE /api/categories/{id}/
```

### Tags

```text
GET    /api/tags/
POST   /api/tags/
GET    /api/tags/{id}/
PATCH  /api/tags/{id}/
DELETE /api/tags/{id}/
```

### Docs

```text
GET /api/schema/
GET /api/docs/
```

## 8. Авторизация и JWT

Мобильное приложение должно использовать JWT.

Для всех защищенных запросов отправлять:

```text
Authorization: Bearer <access>
```

Access token хранить в `expo-secure-store`.

Refresh token тоже хранить в `expo-secure-store`.

Не хранить JWT в AsyncStorage.

### Login request

Endpoint:

```text
POST /api/auth/token/
```

Body:

```json
{
  "username": "serg",
  "password": "StrongPass123"
}
```

Response:

```json
{
  "access": "jwt-access-token",
  "refresh": "jwt-refresh-token"
}
```

### Register request

Endpoint:

```text
POST /api/auth/register/
```

Body:

```json
{
  "username": "serg",
  "password": "StrongPass123",
  "password2": "StrongPass123"
}
```

Response:

```json
{
  "user": {
    "id": 1,
    "username": "serg"
  },
  "access": "jwt-access-token",
  "refresh": "jwt-refresh-token"
}
```

### Refresh token request

Endpoint:

```text
POST /api/auth/token/refresh/
```

Body:

```json
{
  "refresh": "jwt-refresh-token"
}
```

Response:

```json
{
  "access": "new-jwt-access-token"
}
```

### Token refresh behavior

API client должен:

1. Выполнять запрос с access token.
2. Если backend возвращает `401`, попробовать обновить access token через refresh token.
3. Повторить исходный запрос один раз с новым access token.
4. Если refresh token недействителен, очистить токены и отправить пользователя на login.

Не делать бесконечные повторы запросов.

## 9. Формат данных

### Note

```json
{
  "id": 1,
  "title": "Project ideas",
  "content": "<p>Note body as HTML</p>",
  "status": "draft",
  "is_pinned": false,
  "is_archived": false,
  "category": 1,
  "category_detail": {
    "id": 1,
    "name": "Work",
    "slug": "work"
  },
  "tags": [1, 2],
  "tags_detail": [
    {
      "id": 1,
      "name": "Idea",
      "slug": "idea"
    }
  ],
  "created_at": "2026-07-05T10:00:00Z",
  "updated_at": "2026-07-05T10:30:00Z"
}
```

Поля:

- `id`: number, read-only
- `title`: string, required
- `content`: string, HTML
- `status`: string
- `is_pinned`: boolean
- `is_archived`: boolean
- `category`: category id или `null`
- `category_detail`: объект категории, read-only
- `tags`: массив tag id
- `tags_detail`: массив объектов тегов, read-only
- `created_at`: ISO datetime, read-only
- `updated_at`: ISO datetime, read-only

Разрешенные статусы:

```text
draft
active
completed
archived
```

Важно: backend хранит `content` как HTML, потому что web-редактор Django сохраняет rich text.

Для мобильного MVP можно сделать простой plain text editor, но при сохранении нужно приводить текст к HTML. Минимальный вариант:

- при отображении preview удалить HTML-теги
- при открытии editor преобразовать простой HTML в читаемый текст
- при сохранении преобразовать plain text в HTML, например в `<p>...</p>`

Не показывать пользователю HTML-теги в списке заметок.

### Create note

Endpoint:

```text
POST /api/notes/
```

Body:

```json
{
  "title": "New note",
  "content": "<p>Start writing...</p>",
  "status": "draft",
  "is_pinned": false,
  "is_archived": false,
  "category": null,
  "tags": []
}
```

### Update note

Endpoint:

```text
PATCH /api/notes/{id}/
```

Body can be partial:

```json
{
  "title": "Updated title",
  "content": "<p>Updated body</p>"
}
```

### Category

```json
{
  "id": 1,
  "name": "Work",
  "slug": "work"
}
```

Create category:

```json
{
  "name": "Work"
}
```

`slug` создается backend автоматически.

### Tag

```json
{
  "id": 1,
  "name": "Idea",
  "slug": "idea"
}
```

Create tag:

```json
{
  "name": "Idea"
}
```

`slug` создается backend автоматически.

## 10. Ожидаемая структура мобильного проекта

Использовать Expo Router.

Ожидаемая структура routes:

```text
app/
├── _layout.js
├── index.js
├── (auth)/
│   ├── _layout.js
│   ├── login.js
│   └── register.js
└── (app)/
    ├── _layout.js
    ├── notes/
    │   ├── index.js
    │   ├── new.js
    │   └── [id].js
    ├── categories.js
    ├── tags.js
    └── settings.js
```

Ожидаемая структура общей логики:

```text
components/
├── button.js
├── text-field.js
├── note-card.js
├── empty-state.js
├── error-state.js
├── loading-state.js
├── confirm-delete.js
├── status-badge.js
└── tag-chip.js

lib/
├── api/
│   ├── client.js
│   ├── auth.js
│   ├── notes.js
│   ├── categories.js
│   └── tags.js
├── auth/
│   ├── storage.js
│   └── session.js
└── utils/
    ├── html.js
    └── dates.js

hooks/
├── use-auth.js
├── use-notes.js
├── use-categories.js
└── use-tags.js

constants/
└── theme.js
```

Не складывать компоненты, hooks и API-клиент внутрь `app/`. В `app/` должны быть routes.

## 11. Навигация

`app/index.js` должен быть стартовым экраном.

Он должен:

1. Проверить наличие сохраненных токенов.
2. Если токены есть, перейти в `/(app)/notes`.
3. Если токенов нет, перейти в `/(auth)/login`.
4. Во время проверки показать спокойное loading state.

Auth group:

- `/(auth)/login` — вход
- `/(auth)/register` — регистрация

App group:

- `/(app)/notes` — список заметок
- `/(app)/notes/new` — создание заметки
- `/(app)/notes/[id]` — просмотр и редактирование заметки
- `/(app)/categories` — управление категориями
- `/(app)/tags` — управление тегами
- `/(app)/settings` — настройки и logout

Можно использовать Stack navigation. Bottom tabs не обязательны. Если текущий Expo template уже использует tabs, допустимо оставить tabs только для основных разделов:

- Notes
- Categories
- Tags
- Settings

Но не превращать приложение в перегруженный dashboard.

## 12. Требуемые экраны

### Login screen

Должен содержать:

- username input
- password input
- submit button
- link to register
- validation error state
- loading state на кнопке

После успешного login:

- сохранить `access`
- сохранить `refresh`
- перейти к notes list

### Register screen

Должен содержать:

- username input
- password input
- password confirmation input
- submit button
- link back to login
- validation error state

После успешной регистрации:

- сохранить `access`
- сохранить `refresh`
- перейти к notes list

### Notes list screen

Должен содержать:

- navigation title `Notes`
- search input
- button/action `New note`
- FlatList со списком заметок
- pull-to-refresh
- empty state `No notes yet`
- network error state

Карточка заметки должна показывать:

- title или `Untitled`
- preview без HTML-тегов
- status
- category name, если есть
- несколько tags, если есть
- updated date
- pinned marker, если `is_pinned = true`
- archived marker или фильтр, если `is_archived = true`

Локальный поиск:

- фильтровать по `title`
- фильтровать по очищенному от HTML `content`
- не делать отдельный backend endpoint для поиска

### New note screen

Должен содержать:

- title input
- content editor через multiline `TextInput`
- status selector
- category selector
- tags selector
- switches для `is_pinned` и `is_archived`
- save action
- cancel/back action

При сохранении:

- отправить `POST /api/notes/`
- инвалидировать React Query cache для notes
- перейти на экран созданной заметки или обратно в список

### Note detail/edit screen

Для MVP можно объединить просмотр и редактирование на одном экране.

Должен содержать:

- title input
- content multiline input
- status selector
- category selector
- tags selector
- pinned switch
- archived switch
- save action
- delete action

При открытии:

- загрузить note по id или взять из кеша
- загрузить categories и tags для selectors

При сохранении:

- отправить `PATCH /api/notes/{id}/`
- обновить кеш
- показать спокойное подтверждение, например `Saved`

При удалении:

- показать confirmation
- отправить `DELETE /api/notes/{id}/`
- удалить note из кеша
- вернуться в список

### Categories screen

Должен уметь:

- показать список категорий
- создать категорию
- редактировать название категории
- удалить категорию
- показать validation errors

Не нужно вручную вводить slug. Backend создает slug сам.

### Tags screen

Должен уметь:

- показать список тегов
- создать тег
- редактировать название тега
- удалить тег
- показать validation errors

Не нужно вручную вводить slug. Backend создает slug сам.

### Settings screen

Должен содержать:

- текущий API URL
- информацию о текущей сессии, если доступна
- logout button

Logout должен:

- удалить access token
- удалить refresh token
- очистить React Query cache
- перейти на login screen

## 13. API client requirements

Создать единый API client.

Минимальные обязанности клиента:

- читать `EXPO_PUBLIC_API_URL`
- добавлять `Content-Type: application/json`
- добавлять `Authorization: Bearer <access>` для защищенных запросов
- парсить JSON response
- корректно обрабатывать empty response для `DELETE 204`
- выбрасывать понятную ошибку для `400`, `401`, `403`, `404`, `500`
- при `401` пробовать refresh token
- повторять исходный запрос только один раз

Пример ожидаемой формы API client:

```js
export async function apiRequest(path, options = {}) {
  // path: "/api/notes/"
  // options: { method, body, auth }
}
```

Отдельные API modules:

```js
// lib/api/auth.js
login(username, password)
register(username, password, password2)
refreshAccessToken(refresh)

// lib/api/notes.js
getNotes()
getNote(id)
createNote(payload)
updateNote(id, payload)
deleteNote(id)

// lib/api/categories.js
getCategories()
createCategory(payload)
updateCategory(id, payload)
deleteCategory(id)

// lib/api/tags.js
getTags()
createTag(payload)
updateTag(id, payload)
deleteTag(id)
```

## 14. React Query requirements

Настроить `QueryClientProvider` в root layout.

Рекомендуемые query keys:

```js
["notes"]
["notes", id]
["categories"]
["tags"]
```

После mutations инвалидировать связанные queries:

- create/update/delete note -> invalidate `["notes"]` и конкретный `["notes", id]`
- create/update/delete category -> invalidate `["categories"]` и `["notes"]`
- create/update/delete tag -> invalidate `["tags"]` и `["notes"]`

Для pull-to-refresh использовать `refetch`.

Для loading states не использовать огромные спиннеры в центре пустого экрана. Лучше спокойные skeleton rows или короткое состояние `Loading notes`.

## 15. Auth storage requirements

Использовать `expo-secure-store`.

Ключи:

```text
jotter_access_token
jotter_refresh_token
```

Нужны функции:

```js
getAccessToken()
setAccessToken(token)
getRefreshToken()
setRefreshToken(token)
clearTokens()
```

Не хранить пароль пользователя.

Не логировать токены в console.

## 16. UI direction

Использовать тон Jotter:

- calm
- focused
- minimal
- content-first

Интерфейс должен быть спокойным и быстрым.

Запрещено:

- декоративные gradients
- glassmorphism
- яркий tutorial-template стиль
- перегруженные dashboard screens
- emoji в UI copy
- playful copy
- огромные marketing hero sections
- тяжелые карточные сетки

Рекомендуемый визуальный стиль:

- белый фон
- темный основной текст
- мягкие серые границы
- один основной indigo accent для главных действий
- teal только для вторичных статусов или links
- минимум теней
- удобные touch targets минимум 44px

Тексты интерфейса:

- `New note`
- `No notes yet`
- `Create your first note`
- `Saved`
- `Could not save. Check your connection.`
- `Delete this note?`
- `This action cannot be undone.`

Не использовать:

- `Oops`
- `Yikes`
- чрезмерно веселые сообщения
- восклицательные знаки без необходимости

## 17. Components to create

Создать reusable components:

- `Button`
- `TextField`
- `NoteCard`
- `EmptyState`
- `ErrorState`
- `LoadingState`
- `ConfirmDelete`
- `StatusBadge`
- `TagChip`

Компоненты должны быть простыми, нативными и переиспользуемыми.

`NoteCard` должен быть оптимизирован для списка:

- стабильная высота или аккуратная адаптация
- title в 1 строку
- preview в 1-2 строки
- touch feedback через `Pressable`
- не использовать тяжелую вложенную карточную композицию

## 18. Error handling

Обработать:

- backend не запущен
- нет сети
- неверный username/password
- username уже занят
- password и password2 не совпадают
- validation error от backend
- access token expired
- refresh token expired
- попытка открыть удаленную заметку
- пустой список заметок
- пустой результат поиска

Ошибки должны быть понятными и спокойными.

Не показывать raw stack trace пользователю.

## 19. Acceptance criteria

Задача считается выполненной, если:

- приложение запускается через `npx expo start`
- используется Expo Router
- код написан на JavaScript
- TypeScript-файлов для новой логики нет
- login работает через `/api/auth/token/`
- register работает через `/api/auth/register/`
- токены сохраняются в SecureStore
- logout очищает токены
- notes list загружается с backend
- можно создать заметку
- можно открыть заметку
- можно отредактировать заметку
- можно удалить заметку
- можно создать, изменить и удалить категорию
- можно создать, изменить и удалить тег
- можно выбрать категорию и теги для заметки
- pull-to-refresh обновляет список
- локальный поиск фильтрует заметки
- при истечении access token используется refresh token
- при недоступном backend показывается error state
- UI остается минимальным, спокойным и удобным на телефоне

## 20. Manual test plan

Перед завершением работы проверить:

1. Запустить backend.
2. Открыть Swagger:

```text
http://127.0.0.1:8000/api/docs/
```

3. Запустить Expo:

```bash
npx expo start
```

4. Открыть приложение в Expo Go.
5. Зарегистрировать нового пользователя.
6. Проверить, что пользователь попадает в notes list.
7. Создать заметку.
8. Вернуться в список и увидеть заметку.
9. Открыть заметку.
10. Изменить title и content.
11. Сохранить и обновить список.
12. Создать категорию.
13. Создать тег.
14. Назначить категорию и тег заметке.
15. Проверить search.
16. Проверить pull-to-refresh.
17. Удалить заметку.
18. Выйти через logout.
19. Перезапустить приложение.
20. Проверить, что без токенов открывается login screen.

## 21. Что не входит в первую версию

Не делать в первой версии:

- offline editing queue
- push notifications
- biometric auth
- rich text editor с форматированием
- markdown editor
- attachments/images
- совместное редактирование
- cloud sync вне текущего Django backend
- production deployment
- изменение Django backend

## 22. Ожидаемый результат от мобильного агента

В результате должен быть готовый Expo React Native проект, который:

- запускается в Expo Go
- подключается к Jotter Django backend
- использует JWT auth
- позволяет полноценно работать с заметками
- имеет аккуратную структуру файлов
- использует Expo Router
- написан на vanilla JavaScript
- содержит понятный API client
- содержит reusable UI components
- проходит ручной сценарий проверки из этого документа

Финальный ответ мобильного агента должен содержать:

- список созданных файлов
- список установленных зависимостей
- как запустить приложение
- какой `EXPO_PUBLIC_API_URL` использовать
- что проверено вручную
- какие ограничения остались
