const express = require('express');
const { requireInstructor } = require('../middlewares/requireInstructor');
const { myCourses } = require('../controllers/instructorController');

const router = express.Router();

router.get('/courses', requireInstructor, myCourses);

module.exports = { instructorRoutes: router };

