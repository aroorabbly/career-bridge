const db = require('../config/db');

const getAllJobs = async (req, res, next) => {
  try {
    const { search, job_type, location, page = 1, limit = 12, sort = 'newest' } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = ['j.is_active = 1'];
    let params = [];

    if (search) {
      where.push('(j.title LIKE ? OR j.description LIKE ? OR c.company_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (job_type) {
      where.push('j.job_type = ?');
      params.push(job_type);
    }
    if (location) {
      where.push('j.location LIKE ?');
      params.push(`%${location}%`);
    }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';
    const orderBy = sort === 'oldest' ? 'j.created_at ASC' : sort === 'salary' ? 'j.salary DESC' : 'j.created_at DESC';

    const [countResult] = await db.query(
      `SELECT COUNT(*) as total FROM jobs j JOIN companies c ON j.company_id = c.id ${whereClause}`,
      params
    );
    const total = countResult[0].total;

    const [jobs] = await db.query(
      `SELECT j.*, c.company_name, c.logo_url, c.industry
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       ${whereClause}
       ORDER BY ${orderBy}
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      jobs,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getJobById = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      `SELECT j.*, c.company_name, c.logo_url, c.industry, c.website, c.description as company_description, c.location as company_location
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       WHERE j.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Job not found' });

    const job = rows[0];

    // Get application count
    const [appCount] = await db.query('SELECT COUNT(*) as count FROM applications WHERE job_id = ?', [job.id]);
    job.applicant_count = appCount[0].count;

    res.json(job);
  } catch (error) {
    next(error);
  }
};

const createJob = async (req, res, next) => {
  try {
    const { title, description, location, job_type, salary, required_skills, deadline } = req.body;

    const [result] = await db.query(
      `INSERT INTO jobs (company_id, title, description, location, job_type, salary, required_skills, deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, title, description, location || null, job_type || 'Full-Time', salary || null,
       JSON.stringify(required_skills || []), deadline || null]
    );

    res.status(201).json({ message: 'Job posted successfully', job_id: result.insertId });
  } catch (error) {
    next(error);
  }
};

const updateJob = async (req, res, next) => {
  try {
    const { title, description, location, job_type, salary, required_skills, deadline, is_active } = req.body;

    // Verify ownership
    const [existing] = await db.query('SELECT company_id FROM jobs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Job not found' });
    if (existing[0].company_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to edit this job' });
    }

    await db.query(
      `UPDATE jobs SET title = ?, description = ?, location = ?, job_type = ?, salary = ?,
       required_skills = ?, deadline = ?, is_active = ? WHERE id = ?`,
      [title, description, location, job_type, salary,
       JSON.stringify(required_skills || []), deadline, is_active !== undefined ? is_active : 1, req.params.id]
    );

    res.json({ message: 'Job updated successfully' });
  } catch (error) {
    next(error);
  }
};

const deleteJob = async (req, res, next) => {
  try {
    const [existing] = await db.query('SELECT company_id FROM jobs WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Job not found' });
    if (existing[0].company_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this job' });
    }

    await db.query('DELETE FROM jobs WHERE id = ?', [req.params.id]);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getCompanyJobs = async (req, res, next) => {
  try {
    const [jobs] = await db.query(
      `SELECT j.*,
        (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applicant_count
       FROM jobs j WHERE j.company_id = ? ORDER BY j.created_at DESC`,
      [req.user.id]
    );
    res.json(jobs);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllJobs, getJobById, createJob, updateJob, deleteJob, getCompanyJobs };
