const db = require('../config/db');
const { sendEmail, emailTemplates } = require('../config/email');

const applyForJob = async (req, res, next) => {
  try {
    const { job_id, cover_letter } = req.body;

    // Check if job exists and is active
    const [job] = await db.query(
      'SELECT j.*, c.company_name FROM jobs j JOIN companies c ON j.company_id = c.id WHERE j.id = ? AND j.is_active = 1',
      [job_id]
    );
    if (job.length === 0) return res.status(404).json({ error: 'Job not found or no longer active' });

    // Check if already applied
    const [existing] = await db.query(
      'SELECT id FROM applications WHERE student_id = ? AND job_id = ?',
      [req.user.id, job_id]
    );
    if (existing.length > 0) return res.status(409).json({ error: 'Already applied for this job' });

    const [result] = await db.query(
      'INSERT INTO applications (student_id, job_id, cover_letter) VALUES (?, ?, ?)',
      [req.user.id, job_id, cover_letter || null]
    );

    // Send email notification
    const [student] = await db.query('SELECT full_name, email FROM students WHERE id = ?', [req.user.id]);
    if (student[0]) {
      const template = emailTemplates.applicationReceived(student[0].full_name, job[0].title, job[0].company_name);
      sendEmail({ to: student[0].email, ...template });
    }

    res.status(201).json({ message: 'Application submitted successfully', application_id: result.insertId });
  } catch (error) {
    next(error);
  }
};

const getStudentApplications = async (req, res, next) => {
  try {
    const [applications] = await db.query(
      `SELECT a.*, j.title as job_title, j.location, j.job_type, j.salary, j.required_skills,
              c.company_name, c.logo_url,
              i.interview_date, i.interview_time, i.meeting_link
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       LEFT JOIN interviews i ON a.id = i.application_id
       WHERE a.student_id = ?
       ORDER BY a.applied_at DESC`,
      [req.user.id]
    );
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

const getJobApplicants = async (req, res, next) => {
  try {
    const { jobId } = req.params;

    // Verify company owns this job
    const [job] = await db.query('SELECT company_id FROM jobs WHERE id = ?', [jobId]);
    if (job.length === 0) return res.status(404).json({ error: 'Job not found' });
    if (job[0].company_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const [applicants] = await db.query(
      `SELECT a.*, s.full_name, s.email, s.phone, s.branch, s.graduation_year, s.resume_url,
              GROUP_CONCAT(sk.skill_name) as skills
       FROM applications a
       JOIN students s ON a.student_id = s.id
       LEFT JOIN student_skills ss ON s.id = ss.student_id
       LEFT JOIN skills sk ON ss.skill_id = sk.id
       WHERE a.job_id = ?
       GROUP BY a.id
       ORDER BY a.applied_at DESC`,
      [jobId]
    );
    res.json(applicants);
  } catch (error) {
    next(error);
  }
};

const updateApplicationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['Applied', 'Shortlisted', 'Rejected', 'Selected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    // Verify authorization
    const [app] = await db.query(
      `SELECT a.*, j.company_id, j.title as job_title, s.full_name, s.email
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN students s ON a.student_id = s.id
       WHERE a.id = ?`,
      [req.params.id]
    );
    if (app.length === 0) return res.status(404).json({ error: 'Application not found' });
    if (app[0].company_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await db.query('UPDATE applications SET status = ? WHERE id = ?', [status, req.params.id]);

    // Send status update email
    const template = emailTemplates.statusUpdate(app[0].full_name, app[0].job_title, status);
    sendEmail({ to: app[0].email, ...template });

    res.json({ message: 'Application status updated' });
  } catch (error) {
    next(error);
  }
};

const getAllApplications = async (req, res, next) => {
  try {
    const companyId = req.user.id;
    const [applications] = await db.query(
      `SELECT a.*, j.title as job_title, s.full_name, s.email, s.resume_url
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN students s ON a.student_id = s.id
       WHERE j.company_id = ?
       ORDER BY a.applied_at DESC`,
      [companyId]
    );
    res.json(applications);
  } catch (error) {
    next(error);
  }
};

module.exports = { applyForJob, getStudentApplications, getJobApplicants, updateApplicationStatus, getAllApplications };
