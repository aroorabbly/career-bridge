const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const { getDashboardStats, getAllStudents, getAllCompanies, getAllJobs, getAllApplications, getLeaderboard } = require('../controllers/admin.controller');

router.use(authenticate);
router.use(roleGuard('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/students', getAllStudents);
router.get('/companies', getAllCompanies);
router.get('/jobs', getAllJobs);
router.get('/applications', getAllApplications);
router.get('/leaderboard', getLeaderboard);

module.exports = router;
