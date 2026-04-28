# Subscription Platform — Лабораторна робота №5
## Кешування та контейнеризація Docker

### Що нового у ЛР №5 (порівняно з ЛР №4)

#### 1. Redis-кешування у `catalog-service`

Сервіс каталогу планів підписок тепер використовує **Redis** як зовнішній кеш через `cache-manager` + `cache-manager-ioredis-yet`.

**Що кешується:**
| Метод | Ключ кешу | TTL |
|---|---|---|
| `GET /plans` (зі всіма параметрами фільтрації) | `plans:all:<json-фільтр>` | 30 секунд |
| `GET /plans/:id` | `plans:one:<uuid>` | 120 секунд |

**Політика інвалідації:**
- `POST /plans` → видаляє всі ключі `plans:all:*`
- `PUT /plans/:id` → видаляє `plans:one:<id>` та всі `plans:all:*`
- `DELETE /plans/:id` → видаляє `plans:one:<id>` та всі `plans:all:*`

Redis налаштований з політикою `allkeys-lru` та лімітом пам'яті 128 МБ.

#### 2. Redis-контейнер у docker-compose

Додано сервіс `redis` (образ `redis:7-alpine`) з:
- persistence через `appendonly yes`
- healthcheck через `redis-cli ping`
- `catalog-service` залежить від `redis` через `condition: service_healthy`

#### 3. Оновлені Dockerfile (multi-stage build)

Усі 4 Dockerfile переписані на двоетапну збірку:
1. **builder** — встановлює всі залежності, компілює TypeScript
2. **runtime** — копіює лише `dist/` та production-залежності

Це зменшує розмір образу та прибирає devDependencies з production-образу.

---

### Структура контейнерів

```
┌─────────────────────────────────────────────────┐
│                  docker network                 │
│                                                 │
│  api-gateway :3000                              │
│       │                                         │
│  ┌────┴──────────────────┐                      │
│  │                       │                      │
│  user-service :3001   catalog-service :3002     │
│       │               │         │               │
│   user-db          catalog-db  redis :6379      │
│  :5433             :5434                        │
│                                                 │
│  billing-service :3003                          │
│       │                                         │
│   billing-db :5435                              │
└─────────────────────────────────────────────────┘
```

---

### Запуск

```bash
docker-compose up --build
```

### Перевірка кешування

```bash
# 1-й виклик — іде в PostgreSQL (повільніше)
time curl http://localhost:3000/plans

# 2-й виклик — береться з Redis (швидше)
time curl http://localhost:3000/plans

# Перегляд ключів у Redis
docker exec redis_cache redis-cli keys "plans:*"

# Очистити кеш вручну
docker exec redis_cache redis-cli flushdb
```

### Сервіси та порти

| Сервіс | Порт | Swagger |
|---|---|---|
| api-gateway | 3000 | — |
| user-service | 3001 | http://localhost:3001/docs |
| catalog-service | 3002 | http://localhost:3002/docs |
| billing-service | 3003 | http://localhost:3003/docs |
| Redis | 6379 | — |
| user-db | 5433 | — |
| catalog-db | 5434 | — |
| billing-db | 5435 | — |
