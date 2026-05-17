const { pool } = require('../config/db');

async function requireEnrolledForLesson(req, res, next) {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isFinite(lessonId)) return res.status(400).json({ message: 'Invalid lesson id' });

    const [[lesson]] = await pool.query(
      'SELECT id, course_id, title, video_url, pdf_url FROM lessons WHERE id = ?',
      [lessonId]
    );
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });

    const [[enrollment]] = await pool.query(
      'SELECT user_id, course_id FROM enrollments WHERE user_id = ? AND course_id = ? LIMIT 1',
      [req.user.id, lesson.course_id]
    );
    if (!enrollment) return res.status(403).json({ message: 'You must enroll to access this lesson.' });

    req.lesson = lesson;
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = { requireEnrolledForLesson };

