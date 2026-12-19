const { ApiError } = require('../utils/ApiError');

function validateBody(fields, body, partial) {
  if (!body || typeof body !== 'object' || Array.isArray(body) || !Object.keys(body).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Передайте непустой объект JSON.');
  }

  const details = Object.create(null);
  const data = {};
  for (const key of Object.keys(body)) {
    if (!Object.hasOwn(fields, key)) {
      details[key] = 'Неизвестное поле.';
    }
  }

  for (const [key, rule] of Object.entries(fields)) {
    if (!Object.hasOwn(body, key)) {
      if (!partial) details[key] = 'Обязательное поле.';
      continue;
    }
    const value = body[key];
    if (rule.type === 'integer') {
      if (!Number.isSafeInteger(value) || value <= 0) details[key] = 'Ожидается положительное целое число.';
      else data[key] = value;
      continue;
    }
    if (typeof value !== 'string' || !value.trim() || (rule.max && value.trim().length > rule.max)) {
      details[key] = rule.max ? `Ожидается строка от 1 до ${rule.max} символов.` : 'Ожидается непустая строка.';
      continue;
    }
    const normalized = value.trim();
    if (rule.choices && !rule.choices.includes(normalized)) {
      details[key] = `Допустимые значения: ${rule.choices.join(', ')}.`;
      continue;
    }
    data[key] = normalized;
  }

  if (Object.keys(details).length) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Проверьте поля запроса.', details);
  }
  return data;
}

function readId(value) {
  const id = Number(value);
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(id)) {
    throw new ApiError(400, 'INVALID_ID', 'Идентификатор должен быть положительным целым числом.');
  }
  return id;
}

module.exports = { validateBody, readId };
