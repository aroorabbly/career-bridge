const router = require('express').Router();
const { getAllSkills } = require('../controllers/skill.controller');

router.get('/', getAllSkills);

module.exports = router;
