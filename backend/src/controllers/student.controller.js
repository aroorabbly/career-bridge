const db = require('../config/db');
const path = require('path');

const getProfile = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, full_name, email, phone, branch, graduation_year, resume_url, avatar_url, bio, created_at FROM students WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });

    const student = rows[0];

    // Get student skills
    const [skills] = await db.query(
      `SELECT s.id, s.skill_name FROM skills s
       INNER JOIN student_skills ss ON s.id = ss.skill_id
       WHERE ss.student_id = ?`,
      [req.user.id]
    );
    student.skills = skills;

    res.json(student);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { full_name, phone, branch, graduation_year, bio } = req.body;
    await db.query(
      'UPDATE students SET full_name = ?, phone = ?, branch = ?, graduation_year = ?, bio = ? WHERE id = ?',
      [full_name, phone || null, branch || null, graduation_year || null, bio || null, req.user.id]
    );
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const resumeUrl = `/uploads/${req.file.filename}`;
    await db.query('UPDATE students SET resume_url = ? WHERE id = ?', [resumeUrl, req.user.id]);

    res.json({ message: 'Resume uploaded successfully', resume_url: resumeUrl });
  } catch (error) {
    next(error);
  }
};

const uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    const avatarUrl = `/uploads/${req.file.filename}`;
    await db.query('UPDATE students SET avatar_url = ? WHERE id = ?', [avatarUrl, req.user.id]);

    res.json({ message: 'Avatar uploaded successfully', avatar_url: avatarUrl });
  } catch (error) {
    next(error);
  }
};

const getSkills = async (req, res, next) => {
  try {
    const [skills] = await db.query(
      `SELECT s.id, s.skill_name FROM skills s
       INNER JOIN student_skills ss ON s.id = ss.skill_id
       WHERE ss.student_id = ?`,
      [req.user.id]
    );
    res.json(skills);
  } catch (error) {
    next(error);
  }
};

const addSkill = async (req, res, next) => {
  try {
    const { skill_name } = req.body;
    if (!skill_name) return res.status(400).json({ error: 'Skill name is required' });

    // Upsert skill into master list
    let [existing] = await db.query('SELECT id FROM skills WHERE skill_name = ?', [skill_name.trim()]);
    let skillId;

    if (existing.length > 0) {
      skillId = existing[0].id;
    } else {
      const [result] = await db.query('INSERT INTO skills (skill_name) VALUES (?)', [skill_name.trim()]);
      skillId = result.insertId;
    }

    // Link to student
    await db.query(
      'INSERT IGNORE INTO student_skills (student_id, skill_id) VALUES (?, ?)',
      [req.user.id, skillId]
    );

    res.status(201).json({ message: 'Skill added', skill: { id: skillId, skill_name: skill_name.trim() } });
  } catch (error) {
    next(error);
  }
};

const removeSkill = async (req, res, next) => {
  try {
    const { skillId } = req.params;
    await db.query('DELETE FROM student_skills WHERE student_id = ? AND skill_id = ?', [req.user.id, skillId]);
    res.json({ message: 'Skill removed' });
  } catch (error) {
    next(error);
  }
};

const addMultipleSkills = async (req, res, next) => {
  try {
    const { skills } = req.body;
    if (!skills || !Array.isArray(skills)) return res.status(400).json({ error: 'Skills array is required' });

    const addedSkills = [];
    for (const skillName of skills) {
      let [existing] = await db.query('SELECT id FROM skills WHERE skill_name = ?', [skillName.trim()]);
      let skillId;
      if (existing.length > 0) {
        skillId = existing[0].id;
      } else {
        const [result] = await db.query('INSERT INTO skills (skill_name) VALUES (?)', [skillName.trim()]);
        skillId = result.insertId;
      }
      await db.query('INSERT IGNORE INTO student_skills (student_id, skill_id) VALUES (?, ?)', [req.user.id, skillId]);
      addedSkills.push({ id: skillId, skill_name: skillName.trim() });
    }

    res.status(201).json({ message: 'Skills added', skills: addedSkills });
  } catch (error) {
    next(error);
  }
};

const getSavedJobs = async (req, res, next) => {
  try {
    const [jobs] = await db.query(
      `SELECT j.*, c.company_name, sj.saved_at
       FROM saved_jobs sj
       JOIN jobs j ON sj.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE sj.student_id = ?
       ORDER BY sj.saved_at DESC`,
      [req.user.id]
    );
    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

const saveJob = async (req, res, next) => {
  try {
    const { job_id } = req.body;
    await db.query('INSERT IGNORE INTO saved_jobs (student_id, job_id) VALUES (?, ?)', [req.user.id, job_id]);
    res.status(201).json({ message: 'Job saved' });
  } catch (error) {
    next(error);
  }
};

const unsaveJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    await db.query('DELETE FROM saved_jobs WHERE student_id = ? AND job_id = ?', [req.user.id, jobId]);
    res.json({ message: 'Job unsaved' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile, updateProfile, uploadResume, uploadAvatar,
  getSkills, addSkill, removeSkill, addMultipleSkills,
  getSavedJobs, saveJob, unsaveJob
};
