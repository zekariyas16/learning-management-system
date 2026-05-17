const { pool } = require('../config/db');

async function enroll(req, res, next) {
  try {
    const { course_id } = req.body || {};
    const courseId = Number(course_id);
    if (!Number.isFinite(courseId)) return res.status(400).json({ message: 'Invalid course_id' });

    const [[course]] = await pool.query('SELECT id FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    await pool.query(
      'INSERT IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)',
      [req.user.id, courseId]
    );

    res.status(201).json({ message: 'Enrolled', course_id: courseId });
  } catch (err) {
    next(err);
  }
}

async function myEnrollments(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.title, c.description, c.thumbnail_url, c.created_at,
              e.joined_at,
              u.id AS instructor_id, u.name AS instructor_name
       FROM enrollments e
       JOIN courses c ON c.id = e.course_id
       JOIN users u ON u.id = c.instructor_id
       WHERE e.user_id = ?
       ORDER BY e.joined_at DESC`,
      [req.user.id]
    );
    res.json({ courses: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { enroll, myEnrollments };

