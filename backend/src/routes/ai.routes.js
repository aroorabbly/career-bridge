const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const upload = require('../config/multer');
const { getSkillMatch, getJobMatchScore, parseResume } = require('../controllers/ai.controller');

router.post('/match', authenticate, getSkillMatch);
router.get('/match/job/:jobId', authenticate, getJobMatchScore);
router.post('/parse-resume', authenticate, upload.single('resume'), parseResume);

module.exports = router;
