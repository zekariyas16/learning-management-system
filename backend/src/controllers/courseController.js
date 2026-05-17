const { pool } = require('../config/db');
const { uploadBuffer } = require('../utils/cloudinary');

async function listCourses(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT c.id, c.title, c.description, c.thumbnail_url, c.created_at,
              u.id AS instructor_id, u.name AS instructor_name
       FROM courses c
       JOIN users u ON u.id = c.instructor_id
       ORDER BY c.created_at DESC`
    );
    res.json({ courses: rows });
  } catch (err) {
    next(err);
  }
}

async function getCourse(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isFinite(id)) return res.status(400).json({ message: 'Invalid course id' });

    const [[course]] = await pool.query(
      `SELECT c.id, c.title, c.description, c.thumbnail_url, c.created_at,
              u.id AS instructor_id, u.name AS instructor_name
       FROM courses c
       JOIN users u ON u.id = c.instructor_id
       WHERE c.id = ?
       LIMIT 1`,
      [id]
    );
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const [lessons] = await pool.query(
      'SELECT id, course_id, title, preview_image_url FROM lessons WHERE course_id = ? ORDER BY id ASC',
      [id]
    );

    res.json({ course, lessons });
  } catch (err) {
    next(err);
  }
}

async function createCourse(req, res, next) {
  try {
    const { title, description } = req.body || {};
    if (!title || !description) return res.status(400).json({ message: 'Missing title or description' });

    let thumbnailUrl = null;
    if (req.file?.buffer) {
      const result = await uploadBuffer({
        buffer: req.file.buffer,
        folder: 'course-management-system/thumbnails',
        resourceType: 'image',
        publicId: `course_${req.user.id}_${Date.now()}`,
        mimeType: req.file.mimetype,
      });
      thumbnailUrl = result.secure_url;
    }

    const [result] = await pool.query(
      'INSERT INTO courses (title, description, thumbnail_url, instructor_id) VALUES (?, ?, ?, ?)',
      [title, description, thumbnailUrl, req.user.id]
    );

    res.status(201).json({
      course: { id: result.insertId, title, description, thumbnail_url: thumbnailUrl, instructor_id: req.user.id },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCourses, getCourse, createCourse };

