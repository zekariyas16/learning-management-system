const express = require('express');
const { requireAuth } = require('../middlewares/requireAuth');
const { enroll, myEnrollments } = require('../controllers/enrollmentController');

const router = express.Router();

router.post('/', requireAuth, enroll);
router.get('/me', requireAuth, myEnrollments);

module.exports = { enrollmentRoutes: router };

