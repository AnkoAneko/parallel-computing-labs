# Subscription Platform — Лабораторна робота №3

NestJS REST API з TypeORM + PostgreSQL.  
Повний CRUD, фільтрація, пагінація, сортування, транзакційність, міграції, глобальна обробка помилок.

---

## Технології

| Шар | Технологія |
|-----|-----------|
| Framework | NestJS 10 |
| ORM | TypeORM 0.3 |
| База даних | PostgreSQL 16 |
| Валідація | class-validator + class-transformer |
| Документація | Swagger / OpenAPI |
| Міграції | TypeORM Migrations |

---

## Запуск

### 1. Підняти базу даних (Docker)

```bash
docker-compose up -d
```

### 2. Встановити залежності

```bash
npm install
```

### 3. Створити `.env` файл

```bash
cp .env.example .env
```

### 4. Запустити міграції вручну (опціонально — вони запускаються автоматично)

```bash
npm run migration:run
```

### 5. Запустити додаток

```bash
# Режим розробки (watch)
npm run start:dev

# Production
npm run build
npm run start:prod
```

### 6. Swagger UI

Відкрити у браузері: **http://localhost:3000/api**

---

## Структура проєкту

```
src/
├── app.module.ts                     # Кореневий модуль (TypeORM config)
├── main.ts                           # Bootstrap (ValidationPipe, ExceptionFilter, Swagger)
│
├── common/
│   ├── filters/
│   │   └── http-exception.filter.ts  # Глобальний обробник винятків
│   └── dto/
│       └── pagination.dto.ts         # Пагінація + PaginatedResponse<T>
│
├── database/
│   ├── data-source.ts                # DataSource для CLI міграцій
│   └── migrations/
│       └── 1700000000000-InitSchema.ts
│
├── users/
│   ├── user.entity.ts
│   ├── users.service.ts
│   ├── users.controller.ts
│   ├── users.module.ts
│   └── dto/
│       ├── user.dto.ts               # CreateUserDto, UpdateUserDto
│       └── filter-users.dto.ts       # FilterUsersDto (пагінація + фільтр + сорт)
│
├── plans/
│   ├── plan.entity.ts
│   ├── plans.service.ts
│   ├── plans.controller.ts
│   ├── plans.module.ts
│   └── dto/plan.dto.ts
│
├── subscriptions/
│   ├── subscription.entity.ts
│   ├── subscriptions.service.ts      # Транзакція: create = підписка + перший платіж
│   ├── subscriptions.controller.ts
│   ├── subscriptions.module.ts
│   └── dto/subscription.dto.ts
│
├── payments/
│   ├── payment.entity.ts
│   ├── payments.service.ts           # Транзакція: update PAID = фіксує paidAt + активує підписку
│   ├── payments.controller.ts
│   ├── payments.module.ts
│   └── dto/payment.dto.ts
│
└── seed/
    ├── seed.service.ts               # Початкові дані (виконується один раз при старті)
    └── seed.module.ts
```

---

## API Endpoints

### Users — `/users`

| Метод | URL | Опис |
|-------|-----|------|
| GET | `/users?page=1&limit=10&name=Андрій&sortBy=createdAt&order=DESC` | Список з фільтром |
| GET | `/users/:id` | Один користувач |
| POST | `/users` | Створити |
| PUT | `/users/:id` | Оновити |
| DELETE | `/users/:id` | Видалити (204) |

### Plans — `/plans`

| Метод | URL | Опис |
|-------|-----|------|
| GET | `/plans?minPrice=5&maxPrice=15&sortBy=price&order=ASC` | Список з ціновим фільтром |
| GET | `/plans/:id` | Один план |
| POST | `/plans` | Створити |
| PUT | `/plans/:id` | Оновити |
| DELETE | `/plans/:id` | Видалити |

### Subscriptions — `/subscriptions`

| Метод | URL | Опис |
|-------|-----|------|
| GET | `/subscriptions?status=ACTIVE&userId=...` | Список з фільтром |
| GET | `/subscriptions/user/:userId` | Підписки конкретного юзера |
| GET | `/subscriptions/:id` | Одна підписка |
| POST | `/subscriptions` | Створити (транзакція: підписка + платіж) |
| PUT | `/subscriptions/:id` | Оновити статус |
| DELETE | `/subscriptions/:id` | Видалити (каскадно видаляє платежі) |

### Payments — `/payments`

| Метод | URL | Опис |
|-------|-----|------|
| GET | `/payments?status=PENDING&minAmount=5` | Список з фільтром |
| GET | `/payments/subscription/:subscriptionId` | Платежі підписки |
| GET | `/payments/:id` | Один платіж |
| POST | `/payments` | Створити |
| PUT | `/payments/:id` | Оновити статус (транзакція: PAID → активує підписку) |
| DELETE | `/payments/:id` | Видалити |

---

## Формат помилки (уніфікований)

```json
{
  "statusCode": 404,
  "timestamp": "2026-03-16T10:00:00.000Z",
  "path": "/users/unknown-id",
  "method": "GET",
  "message": "Користувача з id \"unknown-id\" не знайдено"
}
```

---

## Транзакційні операції

### 1. `POST /subscriptions` — створення підписки
Виконується в одній транзакції:
- Зберігається `SubscriptionEntity`
- Автоматично створюється `PaymentEntity` зі статусом `PENDING`

При помилці — обидва записи відкочуються.

### 2. `PUT /payments/:id` зі статусом `PAID`
Виконується в одній транзакції:
- Оновлюється `PaymentEntity.status = PAID`
- Записується `PaymentEntity.paidAt = now()`
- Оновлюється `SubscriptionEntity.status = ACTIVE`

При помилці — всі зміни відкочуються.

---

## Порівняльний аналіз: in-memory vs БД

| Критерій | In-memory (Map) | PostgreSQL + TypeORM |
|----------|----------------|----------------------|
| Персистентність | ❌ Дані зникають при рестарті | ✅ Дані зберігаються |
| Транзакційність | ❌ Немає | ✅ ACID-транзакції |
| Фільтрація | ручний `.filter()` | SQL WHERE + індекси |
| Сортування | `.sort()` в пам'яті | SQL ORDER BY |
| Пагінація | `slice()` | SQL LIMIT / OFFSET |
| Цілісність даних | ❌ Ручна перевірка | ✅ Foreign keys, constraints |
| Масштабованість | ❌ Обмежена RAM | ✅ Горизонтальне масштабування |
| Тестування | Швидко, без інфраструктури | Потребує БД або тест-контейнера |
