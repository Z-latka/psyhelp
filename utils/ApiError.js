class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

function apiNotFound(req, res, next) {
  next(new ApiError(404, 'NOT_FOUND', 'Маршрут API не найден.'));
}

function apiErrorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  let error = err;
  if (err.type === 'entity.too.large') {
    error = new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Тело запроса превышает допустимый размер.');
  } else if (['charset.unsupported', 'encoding.unsupported'].includes(err.type)) {
    error = new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Кодировка тела запроса не поддерживается.');
  } else if (!(err instanceof ApiError) && err.status === 400) {
    error = new ApiError(400, 'BAD_REQUEST', 'Некорректное тело запроса или адрес.');
  } else if (!(err instanceof ApiError)) {
    console.error('Ошибка REST API:', err);
    error = new ApiError(500, 'INTERNAL_ERROR', 'При обработке запроса возникла ошибка.');
  }

  const { status, code, message, details } = error;
  if (status === 401) res.set('WWW-Authenticate', 'Bearer realm="psyhelp-api"');
  return res.status(status).json({ error: { code, message, ...(details && { details }) } });
}

module.exports = { ApiError, apiNotFound, apiErrorHandler };
