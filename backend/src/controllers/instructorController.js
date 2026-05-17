const { pool } = require('../config/db');

async function myCourses(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT id, title, description, thumbnail_url, created_at
       FROM courses
       WHERE instructor_id = ?
       ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json({ courses: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { myCourses };

