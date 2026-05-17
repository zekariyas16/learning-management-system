const bcrypt = require('bcrypt');
const { pool } = require('../config/db');
const { env } = require('../config/env');
const { hashPassword, verifyPassword } = require('../utils/password');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');

function cookieOptionsFromJwt(refreshToken) {
  const decoded = JSON.parse(Buffer.from(refreshToken.split('.')[1], 'base64').toString('utf8'));
  const expMs = decoded?.exp ? decoded.exp * 1000 : undefined;
  const maxAge = expMs ? Math.max(0, expMs - Date.now()) : undefined;

  return {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
    secure: env.cookies.secure || env.nodeEnv === 'production',
    maxAge,
  };
}

async function issueTokensAndSetCookie(res, user) {
  const accessToken = signAccessToken({
    id: user.id,
    role: user.role,
    email: user.email,
    name: user.name,
  });

  const refreshToken = signRefreshToken({ id: user.id });
  const tokenHash = await bcrypt.hash(refreshToken, 10);
  const decoded = verifyRefreshToken(refreshToken);
  const expiresAt = new Date(decoded.exp * 1000);

  await pool.query(
    'INSERT INTO refresh_tokens (user_id, token_hash, revoked, expires_at) VALUES (?, ?, 0, ?)',
    [user.id, tokenHash, expiresAt]
  );

  res.cookie(env.cookies.refreshName, refreshToken, cookieOptionsFromJwt(refreshToken));
  return { accessToken };
}

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body || {};
    if (!name || !email || !password) return res.status(400).json({ message: 'Missing required fields' });
    if (role !== 'student' && role !== 'instructor') return res.status(400).json({ message: 'Invalid role' });

    const [[existing]] = await pool.query('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing) return res.status(409).json({ message: 'Email already in use' });

    const passwordHash = await hashPassword(password);
    const [result] = await pool.query(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, role]
    );

    const user = { id: result.insertId, name, email, role };
    const { accessToken } = await issueTokensAndSetCookie(res, user);

    return res.status(201).json({ accessToken, user });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });

    const [[user]] = await pool.query('SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1', [
      email,
    ]);
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const ok = await verifyPassword(password, user.password);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });

    const { accessToken } = await issueTokensAndSetCookie(res, user);
    return res.json({ accessToken, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const token = req.cookies?.[env.cookies.refreshName];
    if (!token) return res.status(401).json({ message: 'Missing refresh token' });

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const userId = payload.id;
    const [rows] = await pool.query(
      'SELECT id, token_hash, revoked, expires_at FROM refresh_tokens WHERE user_id = ? AND revoked = 0',
      [userId]
    );

    const now = Date.now();
    const match = await (async () => {
      for (const row of rows) {
        if (row.expires_at && new Date(row.expires_at).getTime() < now) continue;
        if (await bcrypt.compare(token, row.token_hash)) return row;
      }
      return null;
    })();

    if (!match) return res.status(401).json({ message: 'Refresh token not recognized' });

    await pool.query('UPDATE refresh_tokens SET revoked = 1 WHERE id = ?', [match.id]);

    const [[user]] = await pool.query('SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1', [userId]);
    if (!user) return res.status(401).json({ message: 'User not found' });

    const { accessToken } = await issueTokensAndSetCookie(res, user);
    return res.json({ accessToken, user });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const token = req.cookies?.[env.cookies.refreshName];
    if (token) {
      try {
        const payload = verifyRefreshToken(token);
        await pool.query('UPDATE refresh_tokens SET revoked = 1 WHERE user_id = ?', [payload.id]);
      } catch {
        // ignore invalid tokens on logout
      }
    }

    res.clearCookie(env.cookies.refreshName, {
      path: '/',
      httpOnly: true,
      sameSite: 'lax',
      secure: env.cookies.secure || env.nodeEnv === 'production',
    });
    return res.json({ message: 'Logged out' });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = { register, login, refresh, logout, me };

