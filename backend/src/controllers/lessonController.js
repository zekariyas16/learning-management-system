const { pool } = require('../config/db');
const {
  uploadBuffer,
  videoPreviewImageUrlFromPublicId,
  tryExtractCloudinaryPublicIdFromUrl,
  signedPdfUrlFromPublicId,
  destroyAssetByPublicId,
} = require('../utils/cloudinary');

async function addLesson(req, res, next) {
  try {
    const courseId = Number(req.params.courseId);
    if (!Number.isFinite(courseId)) return res.status(400).json({ message: 'Invalid course id' });

    const { title } = req.body || {};
    if (!title) return res.status(400).json({ message: 'Missing lesson title' });

    const [[course]] = await pool.query('SELECT id, instructor_id FROM courses WHERE id = ? LIMIT 1', [courseId]);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (course.instructor_id !== req.user.id) return res.status(403).json({ message: 'Not your course' });

    const videoFile = req.files?.video?.[0];
    const pdfFile = req.files?.pdf?.[0];
    if (!videoFile?.buffer) return res.status(400).json({ message: 'Video file is required' });

    const videoRes = await uploadBuffer({
      buffer: videoFile.buffer,
      folder: 'course-management-system/videos',
      resourceType: 'video',
      publicId: `lesson_${courseId}_${Date.now()}`,
      mimeType: videoFile.mimetype,
    });

    let pdfUrl = null;
    if (pdfFile?.buffer) {
      const pdfRes = await uploadBuffer({
        buffer: pdfFile.buffer,
        folder: 'course-management-system/pdfs',
        resourceType: 'raw',
        // Include .pdf to help Cloudinary serve with correct content-type/filename.
        publicId: `lesson_pdf_${courseId}_${Date.now()}.pdf`,
        mimeType: pdfFile.mimetype,
      });
      pdfUrl = pdfRes.secure_url;
    }

    const previewImageUrl = videoPreviewImageUrlFromPublicId(videoRes.public_id);

    const [result] = await pool.query(
      'INSERT INTO lessons (course_id, title, video_url, pdf_url, preview_image_url) VALUES (?, ?, ?, ?, ?)',
      [courseId, title, videoRes.secure_url, pdfUrl, previewImageUrl]
    );

    res.status(201).json({
      lesson: {
        id: result.insertId,
        course_id: courseId,
        title,
        video_url: videoRes.secure_url,
        pdf_url: pdfUrl,
        preview_image_url: previewImageUrl,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getLesson(req, res) {
  // `requireEnrolledForLesson` attaches `req.lesson`
  const lesson = { ...req.lesson };

  if (lesson.pdf_url) {
    const publicId = tryExtractCloudinaryPublicIdFromUrl(lesson.pdf_url);
    if (publicId) {
      // Return a short-lived signed URL for better compatibility with Cloudinary security settings.
      lesson.pdf_url = signedPdfUrlFromPublicId(publicId);
    }
  }

  res.json({ lesson });
}

async function deleteLesson(req, res, next) {
  try {
    const lessonId = Number(req.params.id);
    if (!Number.isFinite(lessonId)) return res.status(400).json({ message: 'Invalid lesson id' });

    const [[lesson]] = await pool.query(
      `SELECT l.id, l.course_id, l.video_url, l.pdf_url, c.instructor_id
       FROM lessons l
       JOIN courses c ON c.id = l.course_id
       WHERE l.id = ?
       LIMIT 1`,
      [lessonId]
    );
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    if (lesson.instructor_id !== req.user.id) return res.status(403).json({ message: 'Not your course' });

    // Best-effort cleanup in Cloudinary. We delete DB record even if Cloudinary deletion partially fails.
    const videoPublicId = tryExtractCloudinaryPublicIdFromUrl(lesson.video_url);
    const pdfPublicId = tryExtractCloudinaryPublicIdFromUrl(lesson.pdf_url);

    const errors = [];
    if (videoPublicId) {
      try {
        await destroyAssetByPublicId(videoPublicId, { resourceType: 'video' });
      } catch (e) {
        errors.push(`video: ${e.message}`);
      }
    }
    if (pdfPublicId) {
      try {
        await destroyAssetByPublicId(pdfPublicId, { resourceType: 'raw' });
      } catch (e) {
        errors.push(`pdf: ${e.message}`);
      }
    }

    await pool.query('DELETE FROM lessons WHERE id = ?', [lessonId]);

    res.json({
      message: errors.length ? 'Lesson deleted (with cleanup warnings)' : 'Lesson deleted',
      cleanupWarnings: errors.length ? errors : undefined,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { addLesson, getLesson, deleteLesson };

