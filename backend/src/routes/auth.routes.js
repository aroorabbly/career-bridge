const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const { 
  register, 
  login,
  registerValidation, 
  loginValidation 
} = require('../controllers/auth.controller');
const { validate } = require('../middleware/validate');

// Rate limiters
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 login requests per windowMs
  message: { error: 'Too many login attempts, please try again after 15 minutes' }
});



router.post('/register', registerValidation, validate, register);
router.post('/login', loginLimiter, loginValidation, validate, login);


module.exports = router;
