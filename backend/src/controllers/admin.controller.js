const db = require('../config/db');

const getDashboardStats = async (req, res, next) => {
  try {
    const [students] = await db.query('SELECT COUNT(*) as count FROM students');
    const [companies] = await db.query('SELECT COUNT(*) as count FROM companies');
    const [jobs] = await db.query('SELECT COUNT(*) as count FROM jobs');
    const [applications] = await db.query('SELECT COUNT(*) as count FROM applications');
    const [selected] = await db.query("SELECT COUNT(*) as count FROM applications WHERE status = 'Selected'");
    const [placementRate] = await db.query("SELECT metric_value FROM placement_stats WHERE metric_name = 'placement_rate'");

    // Top skills
    const [topSkills] = await db.query(
      `SELECT s.skill_name, COUNT(ss.student_id) as student_count
       FROM skills s
       JOIN student_skills ss ON s.id = ss.skill_id
       GROUP BY s.id, s.skill_name
       ORDER BY student_count DESC
       LIMIT 10`
    );

    // Most applied jobs
    const [mostApplied] = await db.query(
      `SELECT j.title, c.company_name, COUNT(a.id) as application_count
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       JOIN applications a ON j.id = a.job_id
       GROUP BY j.id, j.title, c.company_name
       ORDER BY application_count DESC
       LIMIT 5`
    );

    // Application status distribution
    const [statusDist] = await db.query(
      `SELECT status, COUNT(*) as count FROM applications GROUP BY status`
    );

    // Monthly applications (hiring trends)
    const [monthlyApps] = await db.query(
      `SELECT DATE_FORMAT(applied_at, '%Y-%m') as month, COUNT(*) as count
       FROM applications
       GROUP BY month
       ORDER BY month DESC
       LIMIT 12`
    );

    // Monthly jobs posted
    const [monthlyJobs] = await db.query(
      `SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as count
       FROM jobs
       GROUP BY month
       ORDER BY month DESC
       LIMIT 12`
    );

    res.json({
      totalStudents: students[0].count,
      totalCompanies: companies[0].count,
      totalJobs: jobs[0].count,
      totalApplications: applications[0].count,
      totalSelected: selected[0].count,
      placementRate: placementRate[0]?.metric_value || '0',
      topSkills,
      mostAppliedJobs: mostApplied,
      statusDistribution: statusDist,
      hiringTrends: monthlyApps.reverse(),
      jobPostingTrends: monthlyJobs.reverse()
    });
  } catch (error) {
    next(error);
  }
};

const getAllStudents = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    let params = [];

    if (search) {
      where.push('(s.full_name LIKE ? OR s.email LIKE ? OR s.branch LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

    const [countResult] = await db.query(`SELECT COUNT(*) as total FROM students s ${whereClause}`, params);
    const [students] = await db.query(
      `SELECT s.id, s.full_name, s.email, s.phone, s.branch, s.graduation_year, s.created_at,
              GROUP_CONCAT(sk.skill_name) as skills,
              (SELECT COUNT(*) FROM applications WHERE student_id = s.id) as application_count
       FROM students s
       LEFT JOIN student_skills ss ON s.id = ss.student_id
       LEFT JOIN skills sk ON ss.skill_id = sk.id
       ${whereClause}
       GROUP BY s.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      students,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllCompanies = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = [];
    let params = [];

    if (search) {
      where.push('(c.company_name LIKE ? OR c.email LIKE ? OR c.industry LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereClause = where.length > 0 ? 'WHERE ' + where.join(' AND ') : '';

    const [countResult] = await db.query(`SELECT COUNT(*) as total FROM companies c ${whereClause}`, params);
    const [companies] = await db.query(
      `SELECT c.id, c.company_name, c.email, c.industry, c.location, c.size, c.website, c.created_at,
              (SELECT COUNT(*) FROM jobs WHERE company_id = c.id) as job_count
       FROM companies c
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), offset]
    );

    res.json({
      companies,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [countResult] = await db.query('SELECT COUNT(*) as total FROM jobs');
    const [jobs] = await db.query(
      `SELECT j.*, c.company_name,
              (SELECT COUNT(*) FROM applications WHERE job_id = j.id) as applicant_count
       FROM jobs j
       JOIN companies c ON j.company_id = c.id
       ORDER BY j.created_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );

    res.json({
      jobs,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getAllApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const [countResult] = await db.query('SELECT COUNT(*) as total FROM applications');
    const [applications] = await db.query(
      `SELECT a.*, s.full_name, s.email, j.title as job_title, c.company_name
       FROM applications a
       JOIN students s ON a.student_id = s.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       ORDER BY a.applied_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), offset]
    );

    res.json({
      applications,
      pagination: {
        total: countResult[0].total,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(countResult[0].total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

const getLeaderboard = async (req, res, next) => {
  try {
    const [leaderboard] = await db.query(
      `SELECT s.id, s.full_name, s.branch, s.graduation_year,
              COUNT(DISTINCT ss.skill_id) as skill_count,
              COUNT(DISTINCT a.id) as application_count,
              SUM(CASE WHEN a.status = 'Selected' THEN 1 ELSE 0 END) as selected_count
       FROM students s
       LEFT JOIN student_skills ss ON s.id = ss.student_id
       LEFT JOIN applications a ON s.id = a.student_id
       GROUP BY s.id
       ORDER BY selected_count DESC, skill_count DESC
       LIMIT 20`
    );
    res.json(leaderboard);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getAllStudents, getAllCompanies, getAllJobs, getAllApplications, getLeaderboard };
