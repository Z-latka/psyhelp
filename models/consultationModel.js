const { store, viewRecord, topicIdFor } = require('./apiStore');

const all = () => store.list('consultations').map(viewRecord);

const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);

// Список (новые сверху)
async function getAll() {
  return all().sort(byNewest);
}

// Обращения конкретного пользователя
async function getByOwner(ownerId) {
  return all().filter((c) => c.ownerId === ownerId).sort(byNewest);
}

// Поиск по id
async function getById(id) {
  return all().find((c) => c.id === id) || null;
}

// Псевдонимы авторов старых обращений (считаются занятыми при регистрации)
async function getNicknames() {
  return all().map((c) => c.nickname);
}

// Уникальное время создания: при совпадении миллисекунд сдвигаем на 1 мс
function uniqueTimestamp(list) {
  let ts = Date.now();
  const last = list.reduce((max, c) => Math.max(max, new Date(c.createdAt).getTime() || 0), 0);
  if (ts <= last) ts = last + 1;
  return new Date(ts).toISOString();
}

// Создание: дубликат (тот же автор и та же тема) не допускается
function create(data) {
  const list = all();
  if (list.some(c => c.ownerId === data.ownerId && c.title.toLowerCase() === data.title.toLowerCase())) {
    return { duplicate: true };
  }
  const record = store.create('consultations', {
    topicId: topicIdFor(data.category), title: data.title, status: 'open',
  }, { ...data, createdAt: uniqueTimestamp(list) });
  return { item: viewRecord(record) };
}

module.exports = { getAll, getByOwner, getById, getNicknames, create };
