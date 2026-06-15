const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const { getProfile, updateProfile, getDashboardStats } = require('../controllers/company.controller');

router.use(authenticate);
router.use(roleGuard('company'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.get('/dashboard', getDashboardStats);

module.exports = router;
