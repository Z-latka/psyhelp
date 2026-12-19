const express = require('express');
const consultations = require('../controllers/consultationController');
const tests = require('../controllers/testController');
const auth = require('../controllers/authController');
const { requireAuth, requireGuest } = require('../middleware/auth');
const { requireRequestLog } = require('../middleware/logger');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Обращения: список и детальная — всем; форма и «Мои обращения» — только после входа.
// Async-обработчики обёрнуты в asyncHandler: сбой чтения/записи файла данных → страница 500
router.get('/consultations', requireRequestLog, asyncHandler(consultations.list));
router.get('/item/:id', requireRequestLog, asyncHandler(consultations.detail));
router.get('/my', requireAuth, requireRequestLog, asyncHandler(consultations.my));
router.get('/add', requireAuth, consultations.showForm);
router.post('/add', requireAuth, requireRequestLog, asyncHandler(consultations.create));

// Тесты для самопроверки
router.get('/tests', tests.list);
router.get('/tests/:slug', tests.show);
router.post('/tests/:slug', tests.submit);

// Анонимная учётная запись: вход по псевдониму и коду, регистрация уникального псевдонима
router.get('/site/session', (req, res) => {
  res.set('Cache-Control', 'no-store').json({ nickname: req.user.isAuth ? req.user.name : '' });
});
router.get('/site/requests', requireRequestLog, asyncHandler(consultations.summary));
router.get('/account', requireGuest, auth.showLogin);
router.post('/login', requireGuest, requireRequestLog, asyncHandler(auth.login));
router.post('/register', requireGuest, requireRequestLog, asyncHandler(auth.register));
router.get('/welcome', requireAuth, auth.welcome);
router.get('/logout', auth.logout);

module.exports = router;
