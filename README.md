# Signal Asset Tracker (SAT)

Система обліку військового майна для вузлів зв'язку. Дозволяє вести каталог матеріальних засобів, закріплювати їх за особовим складом або посадами, імпортувати дані з роздаткових відомостей та штатних розписів.

## Технології

| Рівень | Стек |
|--------|------|
| Frontend | Vue 3, PrimeVue 4 (Aura), Vue Router, Pinia |
| Backend | NestJS 10, TypeORM, Passport JWT |
| БД | PostgreSQL 16 |
| Інфраструктура | Docker Compose, pnpm workspaces |

## Структура проекту

```
signal-asset-tracker/
├── apps/
│   ├── api/          # NestJS REST API
│   └── web/          # Vue 3 SPA
├── packages/
│   └── shared/       # Спільні типи та enum (Role, Condition тощо)
├── docker-compose.yml
└── docker-compose.prod.yml
```

## Функціональність

- **Каталог майна** — CRUD, пошук, фільтри за категорією/станом/тегами, пагінація, сортування
- **Картка майна** — деталі, поточне закріплення, історія передач (timeline)
- **Закріплення / повернення** — передача майна на особу або посаду
- **Особовий склад** — список, картка з закріпленим майном
- **Посади** — довідник посад з прив'язкою до штатної структури
- **Категорії та теги** — ієрархічні категорії, довільні теги
- **Імпорт роздаткової відомості** — завантаження XLSX з автоматичним розбором
- **Імпорт штатного розпису** — завантаження XLSX
- **Експорт** — вивантаження каталогу в XLSX та DOCX
- **Користувачі** — управління обліковими записами (admin)
- **Журнал дій** — аудит-лог усіх операцій (admin)
- **Ролі** — Reader, Operator, Admin з розмежуванням доступу

## Запуск (development)

```bash
docker compose up --build
```

Сервіси:

| Сервіс | URL |
|--------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3033 |
| PostgreSQL | localhost:5432 |

При першому запуску API автоматично створює таблиці та seed-дані (адмін: `admin` / `admin`).

## Запуск (production)

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

## Змінні середовища (API)

| Змінна | Опис | За замовчуванням |
|--------|------|------------------|
| `DB_HOST` | Хост PostgreSQL | `postgres` |
| `DB_PORT` | Порт PostgreSQL | `5432` |
| `DB_USERNAME` | Користувач БД | `sat` |
| `DB_PASSWORD` | Пароль БД | `sat_secret` |
| `DB_DATABASE` | Назва БД | `signal_asset_tracker` |
| `JWT_SECRET` | Секрет для JWT токенів | — |
| `JWT_EXPIRES_IN` | Час життя токена | `24h` |

## Дизайн

Військова зелена тема (`#2E7D32` primary, `#1B5E20` sidebar). Макет — `design.pen` / `design.svg`.
