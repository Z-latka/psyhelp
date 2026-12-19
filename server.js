const path = require('path');
const express = require('express');

// Ограничения из config/limits.json загружаются первыми: при ошибке в файле сервер не стартует
const limits = require('./config/limits');

const { logger } = require('./middleware/logger');
const { authenticate } = require('./middleware/auth');
const viewLocals = require('./middleware/viewLocals');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandlers');
const routes = require('./routes');
const apiRouter = require('./routes/api');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Настройка шаблонизатора EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// Статические файлы отдаются до обработки маршрутов.
app.use(express.static(path.join(__dirname, 'public')));

const client = path.join(__dirname, 'spa', 'dist');
app.use('/assets', express.static(path.join(client, 'assets')));

// Авторизация и общие данные для шаблонов.
app.use(authenticate);
app.use(viewLocals);

// Логирование запросов в консоль и в файл logs/requests.log
app.use(logger);
app.use('/api/v1', apiRouter);

// Разбор тела формы: ограничение размера и числа полей (защита от вставки огромных данных)
const bodyLimit = `${limits.request.bodyLimitKb}kb`;
app.use(express.urlencoded({ extended: false, limit: bodyLimit, parameterLimit: limits.request.maxFormFields }));
app.use(express.json({ limit: bodyLimit }));

// Маршруты приложения
app.use('/', routes);

// Прямое открытие клиентских маршрутов и обновление страницы.
app.get('*', (req, res, next) => {
  if (!req.accepts('html') || /^\/(item|tests|api|assets)(\/|$)/.test(req.path)) return next();
  const known = /^\/(catalog(\/[^/]+)?|login|dashboard|about|plan|state-demo)?\/?$/i.test(req.path);
  res.status(known ? 200 : 404).sendFile(path.join(client, 'index.html'));
});

// Обработка ошибок: 404 и 500 строго после всех маршрутов
app.use(notFoundHandler);
app.use(errorHandler);

// Последний рубеж: непойманные ошибки пишутся в консоль, сервер продолжает работу
process.on('unhandledRejection', (reason) => console.error('Необработанный отказ промиса:', reason));
process.on('uncaughtException', (err) => console.error('Непойманное исключение:', err));

const server = app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});

// Понятное сообщение, если порт занят или недоступен
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') console.error(`Порт ${PORT} уже занят. Закройте другой сервер или задайте PORT.`);
  else if (err.code === 'EACCES') console.error(`Нет прав на использование порта ${PORT}.`);
  else console.error('Ошибка запуска сервера:', err.message);
  process.exit(1);
});

// Ограничения на размер заголовков и время запроса (защита от «медленных» запросов)
server.headersTimeout = 15000;
server.requestTimeout = 30000;
