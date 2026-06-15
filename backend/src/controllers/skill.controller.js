const db = require('../config/db');

const getAllSkills = async (req, res, next) => {
  try {
    const { search } = req.query;
    let query = 'SELECT id, skill_name FROM skills';
    let params = [];

    if (search) {
      query += ' WHERE skill_name LIKE ?';
      params.push(`%${search}%`);
    }

    query += ' ORDER BY skill_name ASC LIMIT 50';
    const [skills] = await db.query(query, params);
    res.json(skills);
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllSkills };
