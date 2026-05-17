const express = require('express');
const { listCourses, getCourse, createCourse } = require('../controllers/courseController');
const { requireInstructor } = require('../middlewares/requireInstructor');
const { upload } = require('../middlewares/multer');

const router = express.Router();

router.get('/', listCourses);
router.get('/:id', getCourse);

router.post('/', requireInstructor, upload.single('thumbnail'), createCourse);

module.exports = { courseRoutes: router };

