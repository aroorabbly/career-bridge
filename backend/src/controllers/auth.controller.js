const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { body } = require('express-validator');const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
};

const registerValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/(?=.*[a-z])/).withMessage('Password must contain a lowercase letter')
    .matches(/(?=.*[A-Z])/).withMessage('Password must contain an uppercase letter')
    .matches(/(?=.*\d)/).withMessage('Password must contain a number')
    .matches(/(?=.*[!@#$%^&*])/).withMessage('Password must contain a special character'),
  body('role').isIn(['student', 'company']).withMessage('Role must be student or company')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  body('role').isIn(['student', 'company', 'admin']).withMessage('Valid role is required')
];

const register = async (req, res, next) => {
  try {
    const { email, password, role, full_name, company_name, phone, branch, graduation_year, description, website, industry, location, size } = req.body;

    const hashedPassword = await bcrypt.hash(password, 12);

    if (role === 'student') {
      if (!full_name) return res.status(400).json({ error: 'Full name is required' });

      const [existing] = await db.query('SELECT id FROM students WHERE email = ?', [email]);
      if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' });

      const [result] = await db.query(
        'INSERT INTO students (full_name, email, password, phone, branch, graduation_year) VALUES (?, ?, ?, ?, ?, ?)',
        [full_name, email, hashedPassword, phone || null, branch || null, graduation_year || null]
      );

      return res.status(201).json({ message: 'Registration successful. You can now log in.', email, role });
    } else if (role === 'company') {
      if (!company_name) return res.status(400).json({ error: 'Company name is required' });

      const [existing] = await db.query('SELECT id FROM companies WHERE email = ?', [email]);
      if (existing.length > 0) return res.status(409).json({ error: 'Email already registered' });

      const [result] = await db.query(
        'INSERT INTO companies (company_name, email, password, description, website, industry, location, size) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [company_name, email, hashedPassword, description || null, website || null, industry || null, location || null, size || null]
      );

      return res.status(201).json({ message: 'Registration successful. You can now log in.', email, role });
    }
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    let user = null;
    let table = '';

    if (role === 'student') {
      table = 'students';
      const [rows] = await db.query('SELECT * FROM students WHERE email = ?', [email]);
      user = rows[0];
    } else if (role === 'company') {
      table = 'companies';
      const [rows] = await db.query('SELECT * FROM companies WHERE email = ?', [email]);
      user = rows[0];
    } else if (role === 'admin') {
      table = 'admins';
      const [rows] = await db.query('SELECT id, full_name, email, password FROM admins WHERE email = ?', [email]);
      user = rows[0];
    }

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }


    const token = generateToken({ id: user.id, email: user.email, role });

    const userData = { id: user.id, email: user.email, role };
    if (role === 'student' || role === 'admin') userData.full_name = user.full_name;
    if (role === 'company') userData.company_name = user.company_name;

    res.json({ message: 'Login successful', token, user: userData });
  } catch (error) {
    next(error);
  }
};


module.exports = { 
  register, 
  login, 
  registerValidation, 
  loginValidation 
};
