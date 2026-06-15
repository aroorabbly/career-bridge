const db = require('../config/db');
const { sendEmail, emailTemplates } = require('../config/email');

const scheduleInterview = async (req, res, next) => {
  try {
    const { application_id, interview_date, interview_time, meeting_link, notes } = req.body;

    // Verify the application belongs to a job owned by this company
    const [app] = await db.query(
      `SELECT a.*, j.company_id, j.title as job_title, s.full_name, s.email
       FROM applications a
       JOIN jobs j ON a.job_id = j.id
       JOIN students s ON a.student_id = s.id
       WHERE a.id = ?`,
      [application_id]
    );
    if (app.length === 0) return res.status(404).json({ error: 'Application not found' });
    if (app[0].company_id !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    // Check if interview already exists
    const [existing] = await db.query('SELECT id FROM interviews WHERE application_id = ?', [application_id]);
    if (existing.length > 0) {
      // Update existing
      await db.query(
        'UPDATE interviews SET interview_date = ?, interview_time = ?, meeting_link = ?, notes = ? WHERE application_id = ?',
        [interview_date, interview_time, meeting_link || null, notes || null, application_id]
      );
    } else {
      await db.query(
        'INSERT INTO interviews (application_id, interview_date, interview_time, meeting_link, notes) VALUES (?, ?, ?, ?, ?)',
        [application_id, interview_date, interview_time, meeting_link || null, notes || null]
      );
    }

    // Update application status to shortlisted if not already
    if (app[0].status === 'Applied') {
      await db.query('UPDATE applications SET status = ? WHERE id = ?', ['Shortlisted', application_id]);
    }

    // Send email
    const template = emailTemplates.interviewScheduled(
      app[0].full_name, app[0].job_title, interview_date, interview_time, meeting_link
    );
    sendEmail({ to: app[0].email, ...template });

    res.status(201).json({ message: 'Interview scheduled successfully' });
  } catch (error) {
    next(error);
  }
};

const getCompanyInterviews = async (req, res, next) => {
  try {
    const [interviews] = await db.query(
      `SELECT i.*, a.status as app_status, j.title as job_title,
              s.full_name, s.email, s.phone
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       JOIN students s ON a.student_id = s.id
       WHERE j.company_id = ?
       ORDER BY i.interview_date ASC, i.interview_time ASC`,
      [req.user.id]
    );
    res.json(interviews);
  } catch (error) {
    next(error);
  }
};

const getStudentInterviews = async (req, res, next) => {
  try {
    const [interviews] = await db.query(
      `SELECT i.*, j.title as job_title, c.company_name,
              a.status as app_status
       FROM interviews i
       JOIN applications a ON i.application_id = a.id
       JOIN jobs j ON a.job_id = j.id
       JOIN companies c ON j.company_id = c.id
       WHERE a.student_id = ?
       ORDER BY i.interview_date ASC, i.interview_time ASC`,
      [req.user.id]
    );
    res.json(interviews);
  } catch (error) {
    next(error);
  }
};

module.exports = { scheduleInterview, getCompanyInterviews, getStudentInterviews };
