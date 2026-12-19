const express = require('express');
const { timingSafeEqual } = require('node:crypto');
const resources = require('../config/apiResources');
const createApiController = require('../controllers/apiController');
const createApiStore = require('../models/apiStore');
const { ApiError, apiNotFound, apiErrorHandler } = require('../utils/ApiError');
const { request } = require('../config/limits');
const { requireRequestLog } = require('../middleware/logger');

const router = express.Router();
const store = createApiStore();
const token = Buffer.from(process.env.PSYHELP_API_TOKEN || '', 'utf8');

router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  const match = /^Bearer ([!-~]+)$/i.exec(req.get('Authorization') || '');
  const received = Buffer.from(match ? match[1] : '', 'utf8');
  if (!token.length || token.length !== received.length || !timingSafeEqual(token, received)) {
    return next(new ApiError(401, 'UNAUTHORIZED', 'Требуется действительный токен Bearer.'));
  }
  return next();
});

const bodyParser = express.json({ limit: `${request.bodyLimitKb}kb` });
function parseJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new ApiError(415, 'UNSUPPORTED_MEDIA_TYPE', 'Используйте Content-Type: application/json.'));
  }
  return bodyParser(req, res, next);
}

for (const name of Object.keys(resources)) {
  const controller = createApiController(store, name);
  const collection = `/${name}`;
  const detail = `${collection}/:id`;
  router.route(collection)
    .get(requireRequestLog, controller.list)
    .post(requireRequestLog, parseJson, controller.create);
  router.route(detail)
    .get(requireRequestLog, controller.detail)
    .put(requireRequestLog, parseJson, controller.replace)
    .patch(requireRequestLog, parseJson, controller.patch)
    .delete(requireRequestLog, controller.remove);
}
router.get('/topics/:id/consultations', requireRequestLog,
  createApiController(store, 'topics').children('consultations', 'topicId'));
router.get('/consultations/:id/notes', requireRequestLog,
  createApiController(store, 'consultations').children('notes', 'consultationId'));

router.use(apiNotFound);
router.use(apiErrorHandler);
module.exports = router;
