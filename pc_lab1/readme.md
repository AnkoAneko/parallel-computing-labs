# Просто вказати n
node sequential.js --n 10000000

# Зберегти вхідні дані у файл
node sequential.js --n 10000000 --save input.json

# Зчитати з файлу
node sequential.js --input input.json

# Зчитати з файлу + зберегти результат
node sequential.js --input input.json --output result.txt
node parallel.js --n 10000000

# Вказати кількість потоків явно
node parallel.js --n 10000000 --threads 8

