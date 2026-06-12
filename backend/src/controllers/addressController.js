const db = require('../config/db');

exports.getAddresses = async (req, res) => {
  const { user_id } = req.query;
  try {
    const result = await db.query('SELECT * FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, id DESC', [user_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy sổ địa chỉ' });
  }
};

exports.addAddress = async (req, res) => {
  const { user_id, receiver_name, phone, province, district, ward, street_address, is_default } = req.body;
  try {
    // If this is default, set others to not default
    if (is_default) {
      await db.query('UPDATE user_addresses SET is_default = false WHERE user_id = $1', [user_id]);
    }
    const result = await db.query(
      'INSERT INTO user_addresses (user_id, receiver_name, phone, province, district, ward, street_address, is_default) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
      [user_id, receiver_name, phone, province, district, ward, street_address, is_default || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm địa chỉ' });
  }
};

exports.deleteAddress = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM user_addresses WHERE id = $1', [id]);
    res.json({ message: 'Đã xóa địa chỉ' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa địa chỉ' });
  }
};
