const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const { applyForJob, getStudentApplications, getJobApplicants, updateApplicationStatus, getAllApplications } = require('../controllers/application.controller');

// Student routes
router.post('/', authenticate, roleGuard('student'), applyForJob);
router.get('/my-applications', authenticate, roleGuard('student'), getStudentApplications);

// Company routes
router.get('/job/:jobId', authenticate, roleGuard('company', 'admin'), getJobApplicants);
router.put('/:id/status', authenticate, roleGuard('company', 'admin'), updateApplicationStatus);
router.get('/company/all', authenticate, roleGuard('company'), getAllApplications);

module.exports = router;
