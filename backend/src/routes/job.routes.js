const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const { getAllJobs, getJobById, createJob, updateJob, deleteJob, getCompanyJobs } = require('../controllers/job.controller');

// Public routes
router.get('/', getAllJobs);
router.get('/:id', getJobById);

// Company-only routes
router.post('/', authenticate, roleGuard('company'), createJob);
router.put('/:id', authenticate, roleGuard('company', 'admin'), updateJob);
router.delete('/:id', authenticate, roleGuard('company', 'admin'), deleteJob);

// Company's own jobs
router.get('/company/my-jobs', authenticate, roleGuard('company'), getCompanyJobs);

module.exports = router;
