const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const { scheduleInterview, getCompanyInterviews, getStudentInterviews } = require('../controllers/interview.controller');

router.post('/', authenticate, roleGuard('company'), scheduleInterview);
router.get('/company', authenticate, roleGuard('company'), getCompanyInterviews);
router.get('/student', authenticate, roleGuard('student'), getStudentInterviews);

module.exports = router;
