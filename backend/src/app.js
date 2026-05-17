const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');

const { env } = require('./config/env');
const { authRoutes } = require('./routes/authRoutes');
const { courseRoutes } = require('./routes/courseRoutes');
const { lessonRoutes } = require('./routes/lessonRoutes');
const { enrollmentRoutes } = require('./routes/enrollmentRoutes');
const { instructorRoutes } = require('./routes/instructorRoutes');

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(
  cors({
    origin: env.cors.clientOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api', lessonRoutes);
app.use('/api/enrollments', enrollmentRoutes);
app.use('/api/instructor', instructorRoutes);

// Basic error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err?.code === 'ENOTFOUND' && String(err?.hostname || '').includes('cloudinary.com')) {
    return res.status(503).json({
      message: 'Cannot reach Cloudinary (DNS lookup failed for api.cloudinary.com). Check internet/DNS settings and try again.',
    });
  }

  // Avoid leaking internal error details in production.
  const message = env.nodeEnv === 'production' ? 'Internal server error' : err.message;
  // eslint-disable-next-line no-console
  if (env.nodeEnv !== 'production') console.error(err);
  res.status(err.statusCode || 500).json({ message });
});

module.exports = { app };
