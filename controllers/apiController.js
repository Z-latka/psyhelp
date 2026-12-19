const resources = require('../config/apiResources');
const { ApiError } = require('../utils/ApiError');
const { validateBody, readId } = require('../validators/apiValidator');

function createApiController(store, name) {
  const { fields } = resources[name];

  function findItem(rawId) {
    const item = store.find(name, readId(rawId));
    if (!item) throw new ApiError(404, 'NOT_FOUND', 'Запись не найдена.');
    return item;
  }

  function readData(body, partial) {
    const data = validateBody(fields, body, partial);
    for (const [key, value] of Object.entries(data)) {
      const parent = fields[key].refersTo;
      if (parent && !store.find(parent, value)) {
        throw new ApiError(404, 'REFERENCE_NOT_FOUND', 'Связанная запись не найдена.', {
          [key]: 'Укажите идентификатор существующей записи.',
        });
      }
    }
    return data;
  }

  function update(req, res, partial) {
    const current = findItem(req.params.id);
    const data = readData(req.body, partial);
    const record = partial ? { ...current, ...data } : data;
    res.json(store.replace(name, current.id, record));
  }

  return {
    list(req, res) {
      res.json(store.list(name));
    },
    detail(req, res) {
      res.json(findItem(req.params.id));
    },
    create(req, res) {
      const item = store.create(name, readData(req.body, false));
      res.location(`${req.baseUrl}/${name}/${item.id}`).status(201).json(item);
    },
    replace(req, res) {
      update(req, res, false);
    },
    patch(req, res) {
      update(req, res, true);
    },
    remove(req, res) {
      const { id } = findItem(req.params.id);
      for (const [child, { fields: childFields }] of Object.entries(resources)) {
        const link = Object.keys(childFields).find((key) => childFields[key].refersTo === name);
        if (link && store.list(child).some((item) => item[link] === id)) {
          throw new ApiError(409, 'HAS_DEPENDENTS', 'Сначала удалите или перенесите связанные записи.');
        }
      }
      store.remove(name, id);
      res.status(204).end();
    },
    children(child, link) {
      return (req, res) => {
        const { id } = findItem(req.params.id);
        res.json(store.list(child).filter((item) => item[link] === id));
      };
    },
  };
}

module.exports = createApiController;
