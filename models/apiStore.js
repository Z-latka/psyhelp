const resources = require('../config/apiResources');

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
    create(name, data) {
      const collection = collections[name];
      const item = { id: collection.nextId++, ...data };
      collection.items.push(item);
      return item;
    },
    replace(name, id, data) {
      const items = collections[name].items;
      const index = items.findIndex((item) => item.id === id);
      items[index] = { id, ...data };
      return items[index];
    },
    remove(name, id) {
      const items = collections[name].items;
      const index = items.findIndex((item) => item.id === id);
      items.splice(index, 1);
    },
  };
}

module.exports = createApiStore;
