:: ============================================================
:: Розгортання lab6 у Minikube (Windows)
:: Запускати з кореневої папки lab5/
:: ============================================================

:: 1. Налаштувати Docker на використання реєстру Minikube
@echo off
echo === Налаштування Docker env для Minikube ===
FOR /f "tokens=*" %%i IN ('minikube docker-env --shell cmd') DO %%i

:: 2. Зібрати образи всередині Minikube
echo === Збірка образів ===
docker build -t user-service:latest ./user-service
docker build -t catalog-service:latest ./catalog-service
docker build -t billing-service:latest ./billing-service
docker build -t api-gateway:latest ./api-gateway

:: 3. Задеплоїти всі YAML
echo === Деплой у Kubernetes ===
kubectl apply -f k8s/redis.yaml
kubectl apply -f k8s/user-db.yaml
kubectl apply -f k8s/catalog-db.yaml
kubectl apply -f k8s/billing-db.yaml

:: Почекати БД
echo === Очікування БД (30 сек) ===
timeout /t 30

kubectl apply -f k8s/user-service.yaml
kubectl apply -f k8s/catalog-service.yaml
kubectl apply -f k8s/billing-service.yaml
kubectl apply -f k8s/api-gateway.yaml

echo === Готово! Перевірка подів: ===
kubectl get pods

echo.
echo === URL для доступу: ===
minikube service api-gateway --url
