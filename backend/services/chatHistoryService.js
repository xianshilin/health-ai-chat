const { pool } = require('../database/db');

async function createChat(userId) {
  const [result] = await pool.execute(
    'INSERT INTO chat_history (user_id, chat_title) VALUES (?, ?)',
    [userId, '新对话']
  );

  return {
    id: result.insertId,
    user_id: userId,
    chat_title: '新对话',
    last_message: '',
    created_at: new Date()
  };
}

async function getChatsByUserId(userId) {
  const [rows] = await pool.execute(
    'SELECT id, chat_title, last_message, created_at, updated_at FROM chat_history WHERE user_id = ? ORDER BY updated_at DESC',
    [userId]
  );

  return rows;
}

async function getChatById(chatId) {
  const [rows] = await pool.execute(
    'SELECT * FROM chat_history WHERE id = ?',
    [chatId]
  );

  if (rows.length === 0) {
    return null;
  }

  return rows[0];
}

async function updateChat(chatId, data) {
  const fields = [];
  const values = [];

  if (data.chat_title) {
    fields.push('chat_title = ?');
    values.push(data.chat_title);
  }
  if (data.last_message !== undefined) {
    fields.push('last_message = ?');
    values.push(data.last_message);
  }

  if (fields.length === 0) {
    throw new Error('没有需要更新的字段');
  }

  values.push(chatId);

  await pool.execute(
    `UPDATE chat_history SET ${fields.join(', ')} WHERE id = ?`,
    values
  );

  return getChatById(chatId);
}

async function deleteChat(chatId) {
  await pool.execute('DELETE FROM chat_history WHERE id = ?', [chatId]);
}

async function addMessage(chatId, role, content) {
  const [result] = await pool.execute(
    'INSERT INTO chat_messages (chat_id, role, content) VALUES (?, ?, ?)',
    [chatId, role, content]
  );

  return {
    id: result.insertId,
    chat_id: chatId,
    role,
    content,
    timestamp: new Date()
  };
}

async function getMessagesByChatId(chatId) {
  const [rows] = await pool.execute(
    'SELECT id, role, content, timestamp FROM chat_messages WHERE chat_id = ? ORDER BY timestamp ASC',
    [chatId]
  );

  return rows;
}

module.exports = {
  createChat,
  getChatsByUserId,
  getChatById,
  updateChat,
  deleteChat,
  addMessage,
  getMessagesByChatId
};
