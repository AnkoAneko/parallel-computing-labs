# Лабораторна робота №6 — Kubernetes
## Покрокова інструкція

---

## 1. Запуск (один раз)

```cmd
minikube start --driver=docker
```

Перейти в папку lab5 (де лежать сервіси) і скопіювати туди папку k8s:

```cmd
cd lab5
```

Налаштувати Docker щоб збирав образи всередині Minikube:

```cmd
minikube docker-env --shell cmd
:: Скопіювати і виконати команди SET які виведе
```

Зібрати образи:

```cmd
docker build -t user-service:latest ./user-service
docker build -t catalog-service:latest ./catalog-service
docker build -t billing-service:latest ./billing-service
docker build -t api-gateway:latest ./api-gateway
```

---

## 2. Деплой

```cmd
:: БД та Redis
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/user-db.yaml
kubectl apply -f k8s/catalog-db.yaml
kubectl apply -f k8s/billing-db.yaml

:: Зачекати ~30 секунд поки БД піднімуться

:: Сервіси
kubectl apply -f k8s/user-service.yaml
kubectl apply -f k8s/catalog-service.yaml
kubectl apply -f k8s/billing-service.yaml
kubectl apply -f k8s/api-gateway.yaml
```

---

## 3. Перевірка (скріни для звіту)

```cmd
:: Переглянути всі поди — мають бути Running
kubectl get pods

:: Переглянути всі сервіси
kubectl get services

:: Детальна інформація про Deployment
kubectl get deployments
```

Отримати URL для доступу ззовні:
```cmd
minikube service api-gateway --url
```

---

## 4. Масштабування (СКРІН)

```cmd
:: Збільшити catalog-service до 3 реплік
kubectl scale deployment catalog-service --replicas=3

:: Перевірити — має з'явитись 3 поди catalog-service
kubectl get pods
```

---

## 5. Видалення Pod (СКРІН)

```cmd
:: Отримати ім'я одного з подів
kubectl get pods

:: Видалити под (підставити реальне ім'я)
kubectl delete pod catalog-service-<hash>

:: Одразу перевірити — Kubernetes автоматично створить новий
kubectl get pods
```

---

## 6. Rolling Update (СКРІН)

```cmd
:: Оновити образ catalog-service (імітація нової версії)
kubectl set image deployment/catalog-service catalog-service=catalog-service:latest

:: Переглянути процес оновлення
kubectl rollout status deployment/catalog-service

:: Історія оновлень
kubectl rollout history deployment/catalog-service
```

---

## 7. Перевірка логів

```cmd
:: Логи конкретного поду
kubectl logs <pod-name>

:: Логи в реальному часі
kubectl logs -f <pod-name>
```

---

## 8. Зупинка

```cmd
:: Видалити всі ресурси
kubectl delete -f k8s/

:: Зупинити Minikube
minikube stop
```

kubectl port-forward service/catalog-service 3002:3002
kubectl port-forward svc/catalog-service 3002:3002