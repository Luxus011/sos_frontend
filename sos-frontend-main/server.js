const express = require('express');
const path = require('path');
const crypto = require('crypto');
const mysql = require('mysql2/promise');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_PORT = process.env.DB_PORT || 3306;
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'sos_frontend';

let db;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) => {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return { salt, hash };
};

const verifyPassword = (password, salt, hash) => {
  const candidateHash = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return candidateHash === hash;
};

const createToken = () => crypto.randomBytes(32).toString('hex');

const safeUser = (user) => {
  const { password_hash, password_salt, ...rest } = user;
  return {
    id: rest.id,
    first_name: rest.first_name,
    last_name: rest.last_name,
    email: rest.email,
    createdAt: rest.created_at,
  };
};

const getTokenFromHeader = (req) => {
  const authHeader = req.headers.authorization || '';
  const [type, token] = authHeader.split(' ');
  return type === 'Bearer' ? token : null;
};

const ensureDatabase = async () => {
  const initConnection = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
  });

  await initConnection.query('CREATE DATABASE IF NOT EXISTS `' + DB_NAME + '`;');
  await initConnection.query('USE `' + DB_NAME + '`;');
  await initConnection.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(255) NOT NULL,
      last_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash VARCHAR(128) NOT NULL,
      password_salt VARCHAR(64) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await initConnection.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      token VARCHAR(64) PRIMARY KEY,
      user_id INT NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await initConnection.end();

  db = mysql.createPool({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    database: DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
};

const query = async (sql, params = []) => {
  const [rows] = await db.query(sql, params);
  return rows;
};

app.post('/api/auth/register', async (req, res) => {
  const { first_name, last_name, email, password } = req.body;
  if (!first_name || !last_name || !email || !password) {
    return res.status(400).json({ error: 'Missing required registration fields.' });
  }

  const existingUsers = await query('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
  if (existingUsers.length > 0) {
    return res.status(400).json({ error: 'Email already registered.' });
  }

  const { salt, hash } = hashPassword(password);
  const result = await query(
    'INSERT INTO users (first_name, last_name, email, password_hash, password_salt) VALUES (?, ?, ?, ?, ?)',
    [first_name, last_name, email.toLowerCase(), hash, salt]
  );

  const users = await query('SELECT * FROM users WHERE id = ?', [result.insertId]);
  const user = users[0];

  const token = createToken();
  await query('INSERT INTO sessions (token, user_id) VALUES (?, ?)', [token, user.id]);

  return res.status(201).json({ token, user: safeUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const users = await query('SELECT * FROM users WHERE email = ?', [email.toLowerCase()]);
  const user = users[0];
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = createToken();
  await query('INSERT INTO sessions (token, user_id) VALUES (?, ?)', [token, user.id]);

  return res.json({ token, user: safeUser(user) });
});

app.get('/api/auth/me', async (req, res) => {
  const token = getTokenFromHeader(req);
  if (!token) {
    return res.status(401).json({ error: 'Authorization token missing.' });
  }

  const sessions = await query('SELECT user_id FROM sessions WHERE token = ?', [token]);
  if (sessions.length === 0) {
    return res.status(401).json({ error: 'Session expired or invalid token.' });
  }

  const userRows = await query('SELECT * FROM users WHERE id = ?', [sessions[0].user_id]);
  if (userRows.length === 0) {
    return res.status(404).json({ error: 'User not found.' });
  }

  return res.json({ user: safeUser(userRows[0]) });
});

app.post('/api/auth/logout', async (req, res) => {
  const token = getTokenFromHeader(req);
  if (token) {
    await query('DELETE FROM sessions WHERE token = ?', [token]);
  }

  return res.json({ success: true });
});

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, async () => {
  await ensureDatabase();
  console.log(`Server running on http://localhost:${PORT}`);
});