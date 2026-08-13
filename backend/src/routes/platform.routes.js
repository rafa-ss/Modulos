const router = require('express').Router();
const ctrl = require('../controllers/platform.controller');
const { authenticate } = require('../middlewares/auth');
const { requirePlatformAdmin } = require('../middlewares/moduleAccess');

router.get('/modules', ctrl.modules);

router.use(authenticate, requirePlatformAdmin);
router.get('/summary', ctrl.summary);
router.get('/permissions', ctrl.permissionCatalog);
router.get('/users', ctrl.listUsers);
router.post('/users', ctrl.createUser);
router.put('/users/:id', ctrl.updateUser);
router.put('/users/:id/module-access', ctrl.setModuleAccess);
router.get('/audit', ctrl.audit);

module.exports = router;
