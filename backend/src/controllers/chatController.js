const db = require('../config/db');

exports.getMessages = async (req, res) => {
  const { session_id } = req.params;
  try {
    // Mark messages from customer as read when Admin opens the session
    await db.query(
      "UPDATE chat_messages SET is_read = true WHERE session_id = $1 AND sender_type != 'ADMIN'",
      [session_id]
    );

    const result = await db.query(
      'SELECT * FROM chat_messages WHERE session_id = $1 ORDER BY sent_at ASC',
      [session_id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy tin nhắn' });
  }
};

exports.getAllSessions = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT c.session_id, MAX(u.name) as customer_name,
             SUM(CASE WHEN c.sender_type != 'ADMIN' AND c.is_read = false THEN 1 ELSE 0 END) as unread_count
      FROM chat_messages c
      LEFT JOIN users u ON u.id = c.sender_id AND c.sender_type != 'ADMIN'
      GROUP BY c.session_id
      ORDER BY MAX(c.sent_at) DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách chat' });
  }
};

exports.sendMessage = async (req, res) => {
  const { sender_id, receiver_id, sender_type, message, session_id } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO chat_messages (sender_id, receiver_id, sender_type, message, session_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [sender_id, receiver_id, sender_type, message, session_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi gửi tin nhắn' });
  }
};

exports.getUnreadTotal = async (req, res) => {
  try {
    const result = await db.query("SELECT COUNT(*) as total FROM chat_messages WHERE sender_type != 'ADMIN' AND is_read = false");
    res.json({ total: parseInt(result.rows[0].total) });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi đếm tin nhắn' });
  }
};
