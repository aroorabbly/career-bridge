const axios = require('axios');
const db = require('../config/db');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:5001';

const getSkillMatch = async (req, res, next) => {
  try {
    const { student_skills, job_skills } = req.body;

    if (!student_skills || !job_skills) {
      return res.status(400).json({ error: 'Both student_skills and job_skills are required' });
    }

    // Try AI service first, fallback to local calculation
    try {
      const response = await axios.post(`${AI_SERVICE_URL}/match`, {
        student_skills,
        job_skills
      }, { timeout: 5000 });
      return res.json(response.data);
    } catch {
      // Fallback: local Jaccard similarity
      const studentSet = new Set(student_skills.map(s => s.toLowerCase()));
      const jobSet = new Set(job_skills.map(s => s.toLowerCase()));

      const intersection = new Set([...studentSet].filter(s => jobSet.has(s)));
      const union = new Set([...studentSet, ...jobSet]);

      const matchScore = union.size === 0 ? 0 : Math.round((intersection.size / jobSet.size) * 100);
      const missingSkills = job_skills.filter(s => !studentSet.has(s.toLowerCase()));
      const recommendations = missingSkills.map(s => `Learn ${s}`);

      return res.json({ matchScore, missingSkills, recommendations });
    }
  } catch (error) {
    next(error);
  }
};

const getJobMatchScore = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const studentId = req.user.id;

    // Get student skills
    const [studentSkills] = await db.query(
      `SELECT s.skill_name FROM skills s
       JOIN student_skills ss ON s.id = ss.skill_id
       WHERE ss.student_id = ?`,
      [studentId]
    );

    // Get job required skills
    const [job] = await db.query('SELECT required_skills FROM jobs WHERE id = ?', [jobId]);
    if (job.length === 0) return res.status(404).json({ error: 'Job not found' });

    const studentSkillNames = studentSkills.map(s => s.skill_name);
    let jobSkillNames = [];
    try {
      jobSkillNames = typeof job[0].required_skills === 'string'
        ? JSON.parse(job[0].required_skills)
        : job[0].required_skills || [];
    } catch { jobSkillNames = []; }

    if (jobSkillNames.length === 0) {
      return res.json({ matchScore: 100, missingSkills: [], recommendations: [] });
    }

    // Calculate match
    const studentSet = new Set(studentSkillNames.map(s => s.toLowerCase()));
    const matchedSkills = jobSkillNames.filter(s => studentSet.has(s.toLowerCase()));
    const missingSkills = jobSkillNames.filter(s => !studentSet.has(s.toLowerCase()));
    const matchScore = Math.round((matchedSkills.length / jobSkillNames.length) * 100);
    const recommendations = missingSkills.map(s => `Learn ${s}`);

    res.json({ matchScore, missingSkills, matchedSkills, recommendations });
  } catch (error) {
    next(error);
  }
};

const parseResume = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
      const fs = require('fs');
      const formData = require('form-data');
      const FormData = formData;
      const form = new FormData();
      form.append('resume', fs.createReadStream(req.file.path));

      const response = await axios.post(`${AI_SERVICE_URL}/parse-resume`, form, {
        headers: form.getHeaders(),
        timeout: 15000
      });
      return res.json(response.data);
    } catch {
      // Fallback: use pdf-parse locally
      const pdfParse = require('pdf-parse');
      const fs = require('fs');
      const dataBuffer = fs.readFileSync(req.file.path);
      const pdfData = await pdfParse(dataBuffer);
      const text = pdfData.text;

      // Simple skill extraction
      const knownSkills = [
        'JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C#', 'Go', 'Rust', 'Ruby', 'PHP', 'Swift', 'Kotlin',
        'React', 'Angular', 'Vue.js', 'Vue', 'Next.js', 'Node.js', 'Express.js', 'Express', 'Django', 'Flask', 'Spring Boot', 'Spring',
        'HTML', 'CSS', 'SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'REST API',
        'Git', 'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'CI/CD', 'Jenkins', 'Terraform',
        'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Data Science', 'NLP',
        'Tailwind CSS', 'Bootstrap', 'Sass', 'LESS', 'Webpack', 'Vite',
        'Linux', 'Agile', 'Scrum', 'Jira', 'Figma'
      ];

      const foundSkills = knownSkills.filter(skill =>
        text.toLowerCase().includes(skill.toLowerCase())
      );

      return res.json({ skills: [...new Set(foundSkills)], text: text.substring(0, 500) });
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getSkillMatch, getJobMatchScore, parseResume };
