const resources = require('../config/apiResources');

const { CATEGORIES } = require('../utils/helpers');

// Публичная проекция API отделена от полей анкеты, включая контакты.
const details = new Map();
const keys = new Map();
function createApiStore() {
  const collections = Object.fromEntries(
    Object.keys(resources).map((name) => [name, { nextId: 1, items: [] }]),
  );

  return {
    list(name) {
      return collections[name].items.slice();
    },
    find(name, id) {
      return collections[name].items.find((item) => item.id === id);
    },
    create(name, data, form) {
      const collection = collections[name];
      const id = form?.id ?? collection.nextId;
      collection.nextId = Math.max(collection.nextId, id + 1);
      const item = { id, ...data };
      if (name === 'topics') {
        const key = form?.category || 'topic-' + item.id;
        keys.set(item.id, key);
        CATEGORIES[key] = item.name;
      }
      if (name === 'consultations') {
        details.set(item.id, form || {
          nickname: 'Аноним', description: '', createdAt: new Date().toISOString(),
        });
      }
      collection.items.push(item);
      return item;
    },
    replace(name, id, data) {
      const items = collections[name].items;
      const index = items.findIndex((item) => item.id === id);
      if (name === 'topics') CATEGORIES[keys.get(id)] = data.name;
      items[index] = { id, ...data };
      return items[index];
    },
    remove(name, id) {
      const items = collections[name].items;
      const index = items.findIndex((item) => item.id === id);
      if (name === 'topics') {
        delete CATEGORIES[keys.get(id)];
        keys.delete(id);
      }
      if (name === 'consultations') details.delete(id);
      items.splice(index, 1);
    },
  };
}

const store = createApiStore();
for (const [category, name] of Object.entries(CATEGORIES)) {
  store.create('topics', { name, description: name }, { category });
}

function topicIdFor(category) {
  return store.list('topics').find(topic => keys.get(topic.id) === category)?.id;
}

function viewRecord(item) {
  return { ...details.get(item.id), ...item, category: keys.get(item.topicId) };
}

// Исходные обращения ПЗ 1 остаются на диске без изменений.
const seed = require('../data/consultations.json');
for (const row of seed.slice().sort((a, b) => a.id - b.id)) {
  const topicId = topicIdFor(row.category) || topicIdFor('other');
  store.create('consultations', { topicId, title: row.title, status: 'open' }, row);
}

module.exports = { store, viewRecord, topicIdFor };
