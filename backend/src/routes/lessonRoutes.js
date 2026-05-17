const express = require('express');
const { requireInstructor } = require('../middlewares/requireInstructor');
const { requireAuth } = require('../middlewares/requireAuth');
const { requireEnrolledForLesson } = require('../middlewares/requireEnrolled');
const { upload } = require('../middlewares/multer');
const { addLesson, getLesson, deleteLesson } = require('../controllers/lessonController');

const router = express.Router();

router.post(
  '/courses/:courseId/lessons',
  requireInstructor,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'pdf', maxCount: 1 },
  ]),
  addLesson
);

router.get('/lessons/:id', requireAuth, requireEnrolledForLesson, getLesson);
router.delete('/lessons/:id', requireInstructor, deleteLesson);

module.exports = { lessonRoutes: router };

