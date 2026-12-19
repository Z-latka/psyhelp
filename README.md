# Тихая гавань — ПЗ №2

Учебное приложение на Express и EJS. В ветке **pz22** добавлен REST API для направлений консультаций, обращений и заметок.

## Запуск

Нужен Node.js 18 или новее. Из корня репозитория в PowerShell:

~~~powershell
npm ci
$env:PSYHELP_API_TOKEN = 'replace-with-a-private-token'
npm run dev
~~~

Для Bash или Zsh используйте `export PSYHELP_API_TOKEN='replace-with-a-private-token'` перед запуском. API доступен по адресу `http://localhost:3000/api/v1`. Учебный интерфейс сайта доступен по адресу `http://localhost:3000/`. Если токен не задан, API возвращает `401`, а веб-интерфейс остаётся доступен.

## Документация и проверка

- [API.md](API.md) — эндпоинты, схемы полей, примеры запросов и ответов, ошибки.
- [Коллекция Postman](postman/pz22.postman_collection.json) — последовательный прогон CRUD и проверка ошибок.

Импортируйте коллекцию, задайте в ней переменную `token` со значением `PSYHELP_API_TOKEN` и запустите Collection Runner. После перезапуска сервера массивы API снова пусты. Учебные записи API отделены от данных веб-интерфейса.

Для прежнего задания по middleware и EJS см. [ветку pz21](https://github.com/Z-latka/psyhelp/tree/pz21).
