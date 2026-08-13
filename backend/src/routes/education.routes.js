const router = require('express').Router();
const ctrl = require('../controllers/education.controller');
const upload = require('../middlewares/upload');
const { authenticate } = require('../middlewares/auth');
const { requireModuleAccess } = require('../middlewares/moduleAccess');
const { MODULES, EDUCATION_PERMISSIONS } = require('../config/modules');

router.use(authenticate);
router.get('/dashboard', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.DASHBOARD), ctrl.dashboard);
router.get('/assessments', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.VIEW), ctrl.listAssessments);
router.post('/assessments', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.MANUAL_CREATE), ctrl.createAssessment);
router.post('/results', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.MANUAL_CREATE), ctrl.manualResult);
router.post('/import/preview', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.IMPORT), upload.single('file'), ctrl.previewImport);
router.post('/import/confirm', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.IMPORT), upload.single('file'), ctrl.confirmImport);
router.get('/priority-criteria', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.VIEW), ctrl.getCriteria);
router.put('/priority-criteria', requireModuleAccess(MODULES.EDUCATION_ANALYTICS, EDUCATION_PERMISSIONS.PRIORITY_CONFIG), ctrl.updateCriteria);

module.exports = router;
