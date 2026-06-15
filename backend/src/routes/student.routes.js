const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { roleGuard } = require('../middleware/roleGuard');
const upload = require('../config/multer');
const {
  getProfile, updateProfile, uploadResume, uploadAvatar,
  getSkills, addSkill, removeSkill, addMultipleSkills,
  getSavedJobs, saveJob, unsaveJob
} = require('../controllers/student.controller');

router.use(authenticate);
router.use(roleGuard('student'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/resume', upload.single('resume'), uploadResume);
router.post('/avatar', upload.single('avatar'), uploadAvatar);

router.get('/skills', getSkills);
router.post('/skills', addSkill);
router.post('/skills/bulk', addMultipleSkills);
router.delete('/skills/:skillId', removeSkill);

router.get('/saved-jobs', getSavedJobs);
router.post('/saved-jobs', saveJob);
router.delete('/saved-jobs/:jobId', unsaveJob);

module.exports = router;
