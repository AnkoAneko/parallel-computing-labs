# Лабораторна робота №4 — Мікросервіси. Декомпозиція моноліту

**Предмет:** Архітектура програмного забезпечення  
**Університет:** Національний університет «Львівська політехніка»

---

## Архітектура системи

```
                         ┌─────────────────────────────────┐
  Клієнт (curl/Swagger)  │          API Gateway            │  :3000
  ──────────────────────▶│  /users/*  /plans/*             │
                         │  /subscriptions/*  /payments/*  │
                         └────────┬──────────┬─────────────┘
                                  │          │
               ┌──────────────────┘          └──────────────────┐
               ▼                                                  ▼
  ┌────────────────────┐  REST   ┌────────────────────┐         ┌────────────────────┐
  │   user-service     │◀───────▶│  billing-service   │────────▶│  catalog-service   │
  │   :3001            │         │  :3003             │  REST   │  :3002             │
  │   users CRUD       │         │  subscriptions     │         │  plans CRUD        │
  └────────┬───────────┘         │  payments          │         └──────────┬─────────┘
           │                     └────────┬───────────┘                   │
           ▼                              ▼                                ▼
     ┌──────────┐                  ┌──────────┐                    ┌──────────┐
     │ user_db  │                  │billing_db│                    │catalog_db│
     │ :5433    │                  │ :5435    │                    │ :5434    │
     └──────────┘                  └──────────┘                    └──────────┘
```

### Декомпозиція моноліту (ЛР №3 → ЛР №4)

| Монолітний модуль | Мікросервіс      | Порт | База даних   |
|-------------------|------------------|------|--------------|
| `UsersModule`     | user-service     | 3001 | `user_db`    |
| `PlansModule`     | catalog-service  | 3002 | `catalog_db` |
| `SubscriptionsModule` + `PaymentsModule` | billing-service | 3003 | `billing_db` |
| *(новий)*         | api-gateway      | 3000 | *(немає)*    |

### Міжсервісна взаємодія (REST)

При `POST /subscriptions` **billing-service** виконує два синхронні HTTP-виклики:
1. `GET http://user-service:3001/users/:userId` — перевірка існування користувача
2. `GET http://catalog-service:3002/plans/:planId` — отримання ціни та тривалості плану

Якщо будь-який із сервісів недоступний → `503 Service Unavailable` з описовим повідомленням.

---

## Швидкий старт

### Варіант 1: Docker Compose (рекомендований)

```bash
# Запустити всі сервіси та БД
docker-compose up --build

# Зупинити
docker-compose down

# Зупинити та видалити томи (очистити БД)
docker-compose down -v
```

### Варіант 2: Локальний запуск (потрібен PostgreSQL)

Запустіть три окремих PostgreSQL-бази або один сервер із трьома БД:
```sql
CREATE DATABASE user_db;
CREATE DATABASE catalog_db;
CREATE DATABASE billing_db;
```

Потім у кожній папці:
```bash
# Термінал 1 — user-service
cd user-service
cp .env.example .env
npm install
npm run start:dev

# Термінал 2 — catalog-service
cd catalog-service
cp .env.example .env
npm install
npm run start:dev

# Термінал 3 — billing-service
cd billing-service
cp .env.example .env
npm install
npm run start:dev

# Термінал 4 — api-gateway
cd api-gateway
cp .env.example .env
npm install
npm run start:dev
```

---

## Swagger UI (після запуску)

| Сервіс          | URL                              |
|-----------------|----------------------------------|
| API Gateway     | http://localhost:3000/api        |
| user-service    | http://localhost:3001/api        |
| catalog-service | http://localhost:3002/api        |
| billing-service | http://localhost:3003/api        |

---

## Демонстраційний сценарій міжсервісної взаємодії

### Крок 1 — Створити користувача (user-service)

```bash
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "johndoe@example.com"}'
```

Зберегти `id` з відповіді → `USER_ID`.

### Крок 2 — Створити план підписки (catalog-service)

```bash
curl -X POST http://localhost:3000/plans \
  -H "Content-Type: application/json" \
  -d '{"name": "Pro", "price": 9.99, "durationDays": 30, "description": "Розширений доступ"}'
```

Зберегти `id` з відповіді → `PLAN_ID`.

### Крок 3 — Створити підписку (billing-service ← user-service + catalog-service)

```bash
curl -X POST http://localhost:3000/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"userId": "<USER_ID>", "planId": "<PLAN_ID>"}'
```

**Що відбувається всередині:**
1. API Gateway проксіює запит до `billing-service:3003`
2. `billing-service` викликає `GET user-service:3001/users/<USER_ID>`
3. `billing-service` викликає `GET catalog-service:3002/plans/<PLAN_ID>`
4. Транзакційно створює підписку + перший платіж у `billing_db`

Зберегти `id` підписки → `SUB_ID`.

### Крок 4 — Підтвердити платіж

```bash
# Отримати ID платежу
curl http://localhost:3000/payments/subscription/<SUB_ID>

# Підтвердити оплату (статус PENDING → PAID)
curl -X PUT http://localhost:3000/payments/<PAYMENT_ID> \
  -H "Content-Type: application/json" \
  -d '{"status": "PAID"}'
```

### Крок 5 — Отримати підписки користувача

```bash
curl http://localhost:3000/subscriptions/user/<USER_ID>
```

---

## Тестування відмовостійкості

### Імітація недоступності user-service

```bash
# Зупинити user-service
docker-compose stop user-service

# Спробувати створити підписку → отримаємо 503
curl -X POST http://localhost:3000/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"userId": "<USER_ID>", "planId": "<PLAN_ID>"}'

# Відповідь:
# {
#   "statusCode": 503,
#   "message": "User Service наразі недоступний. Спробуйте пізніше."
# }

# Відновити сервіс
docker-compose start user-service
```

### Імітація недоступності catalog-service

```bash
docker-compose stop catalog-service

curl -X POST http://localhost:3000/subscriptions \
  -H "Content-Type: application/json" \
  -d '{"userId": "<USER_ID>", "planId": "<PLAN_ID>"}'

# Відповідь: 503 "Catalog Service наразі недоступний. Спробуйте пізніше."

docker-compose start catalog-service
```

---

## Порівняння: Моноліт (ЛР №3) vs Мікросервіси (ЛР №4)

| Аспект                | Моноліт (ЛР №3)              | Мікросервіси (ЛР №4)                        |
|-----------------------|------------------------------|---------------------------------------------|
| **Кількість процесів**| 1                            | 4 (3 сервіси + gateway)                     |
| **БД**                | 1 (subscription_db)          | 3 (user_db, catalog_db, billing_db)         |
| **Розгортання**       | Один `docker-compose up`     | Узгоджений запуск із залежностями           |
| **Масштабування**     | Тільки горизонтальне цілком  | Незалежне масштабування кожного сервісу     |
| **Відмовостійкість**  | Падіння = зупинка всього     | Деградація без повного відключення          |
| **Зв'язність**        | Прямі виклики методів        | HTTP REST між сервісами                     |
| **Транзакції**        | Локальні DB-транзакції       | Розподілені (компенсаційні патерни)         |
| **Складність коду**   | Нижча                        | Вища (clients, error handling, 503)         |
| **Складність ops**    | Нижча                        | Вища (мережа, health checks, discovery)     |
