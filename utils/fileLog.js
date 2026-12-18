const fs = require('fs/promises');
const path = require('path');
const { fromFsError } = require('./AppError');

const LOG_DIR = path.join(__dirname, '..', 'logs');
const REQUEST_LOG = path.join(LOG_DIR, 'requests.log');
const ERROR_LOG = path.join(LOG_DIR, 'errors.log');

// Папка и файл журнала создаются при необходимости.
async function appendLine(file, line) {
  const rel = path.relative(path.join(__dirname, '..'), file).replace(/\\/g, '/');
  const title = file === REQUEST_LOG ? 'Ошибка доступа к журналу запросов' : 'Ошибка доступа к журналу ошибок';

  try {
    await fs.mkdir(LOG_DIR, { recursive: true });
  } catch (err) {
    throw fromFsError(err, { title, action: 'создать папку журнала logs', file: 'папка logs' });
  }

  // Проверяем тип объекта: подмена файла папкой с тем же именем
  try {
    const stat = await fs.stat(file);
    if (!stat.isFile()) {
      const e = new Error(`${file} is not a file`);
      e.code = stat.isDirectory() ? 'EISDIR' : 'EEXIST';
      throw e;
    }
  } catch (err) {
    if (err.code !== 'ENOENT') throw fromFsError(err, { title, action: `открыть файл журнала ${rel}`, file: `файл ${rel}` });
  }

  try {
    await fs.appendFile(file, `${line}\n`, 'utf8');
  } catch (err) {
    throw fromFsError(err, { title, action: `записать в файл журнала ${rel}`, file: `файл ${rel}` });
  }
}

// Безопасная запись: никогда не бросает исключение (используется в обработчике ошибок,
// чтобы сбой журнала не помешал показать страницу 500)
async function appendLineSafe(file, line) {
  try {
    await appendLine(file, line);
    return true;
  } catch (err) {
    console.error(`[журнал недоступен] ${err.message}`);
    return false;
  }
}

module.exports = { appendLine, appendLineSafe, REQUEST_LOG, ERROR_LOG };
