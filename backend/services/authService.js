const bcrypt = require('bcrypt');
const { pool } = require('../database/db');

const SALT_ROUNDS = 10;

async function register(username, email, password) {
  try {
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, nickname) VALUES (?, ?, ?, ?)',
      [username, email, hashedPassword, username]
    );

    return {
      id: result.insertId,
      username,
      email,
      nickname: username
    };
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      if (error.message.includes('username')) {
        throw new Error('用户名已存在');
      } else if (error.message.includes('email')) {
        throw new Error('邮箱已被注册');
      }
    }
    throw error;
  }
}

async function login(loginId, password) {
  let [rows] = await pool.execute(
    'SELECT * FROM users WHERE email = ?',
    [loginId]
  );

  if (rows.length === 0) {
    [rows] = await pool.execute(
      'SELECT * FROM users WHERE username = ?',
      [loginId]
    );
  }

  if (rows.length === 0) {
    throw new Error('用户名或密码错误');
  }

  const user = rows[0];
  const isValid = await bcrypt.compare(password, user.password);

  if (!isValid) {
    throw new Error('邮箱或密码错误');
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
    nickname: user.nickname,
    avatar_url: user.avatar_url
  };
}

async function getUserById(userId) {
  const [rows] = await pool.execute(
    'SELECT id, username, email, nickname, avatar_url, created_at FROM users WHERE id = ?',
    [userId]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
}

async function updateUser(userId, data) {
  const fields = [];
  const values = [];

  if (data.nickname) {
    fields.push('nickname = ?');
    values.push(data.nickname);
  }
  if (data.avatar_url) {
    fields.push('avatar_url = ?');
    values.push(data.avatar_url);
  }
  if (data.password) {
    const hashedPassword = await bcrypt.hash(data.password, SALT_ROUNDS);
    fields.push('password = ?');
    values.push(hashedPassword);
  }

  if (fields.length === 0) {
    throw new Error('没有需要更新的字段');
  }

  values.push(userId);

  await pool.execute(
    `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  return getUserById(userId);
}

module.exports = {
  register,
  login,
  getUserById,
  updateUser
};
