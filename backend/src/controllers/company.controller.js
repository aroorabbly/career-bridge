const db = require('../config/db');

const getProfile = async (req, res, next) => {
  try {
    const [rows] = await db.query(
      'SELECT id, company_name, email, description, website, logo_url, industry, location, size, created_at FROM companies WHERE id = ?',
      [req.user.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Company not found' });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { company_name, description, website, industry, location, size } = req.body;
    await db.query(
      'UPDATE companies SET company_name = ?, description = ?, website = ?, industry = ?, location = ?, size = ? WHERE id = ?',
      [company_name, description || null, website || null, industry || null, location || null, size || null, req.user.id]
    );
    res.json({ message: 'Company profile updated successfully' });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const companyId = req.user.id;

    const [totalJobs] = await db.query('SELECT COUNT(*) as count FROM jobs WHERE company_id = ?', [companyId]);
    const [activeJobs] = await db.query('SELECT COUNT(*) as count FROM jobs WHERE company_id = ? AND is_active = 1', [companyId]);
    const [totalApplicants] = await db.query(
      'SELECT COUNT(*) as count FROM applications a JOIN jobs j ON a.job_id = j.id WHERE j.company_id = ?',
      [companyId]
    );
    const [shortlisted] = await db.query(
      `SELECT COUNT(*) as count FROM applications a JOIN jobs j ON a.job_id = j.id
       WHERE j.company_id = ? AND a.status = 'Shortlisted'`,
      [companyId]
    );
    const [upcoming] = await db.query(
      `SELECT COUNT(*) as count FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       WHERE j.company_id = ? AND i.interview_date >= CURDATE()`,
      [companyId]
    );

    res.json({
      totalJobs: totalJobs[0].count,
      activeJobs: activeJobs[0].count,
      totalApplicants: totalApplicants[0].count,
      shortlisted: shortlisted[0].count,
      upcomingInterviews: upcoming[0].count
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, getDashboardStats };
