const db = require('../config/db');
const bcrypt = require('bcrypt');

exports.getAllUsers = async (req, res) => {
  try {
    const result = await db.query('SELECT id, name, email, role, created_at FROM users ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách tài khoản' });
  }
};

exports.getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = $1', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy thông tin người dùng' });
  }
};

exports.updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;
  try {
    const result = await db.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role',
      [role, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật quyền' });
  }
};

exports.updateProfile = async (req, res) => {
  const { id } = req.params;
  const { name, phone, address } = req.body;
  try {
    const result = await db.query(
      'UPDATE users SET name = $1, phone = $2, address = $3 WHERE id = $4 RETURNING id, name, email, role, phone, address',
      [name, phone, address, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy người dùng' });
    res.json({ user: result.rows[0] });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật hồ sơ' });
  }
};

exports.changePassword = async (req, res) => {
  const { id } = req.params;
  const { oldPassword, newPassword } = req.body;
  try {
    const userRes = await db.query('SELECT password FROM users WHERE id = $1', [id]);
    if (userRes.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy người dùng' });

    const user = userRes.rows[0];
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Mật khẩu cũ không đúng!' });

    const hashedNew = await bcrypt.hash(newPassword, 10);
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedNew, id]);
    res.json({ message: 'Đổi mật khẩu thành công!' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi đổi mật khẩu' });
  }
};
