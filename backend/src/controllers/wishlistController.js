const db = require('../config/db');

exports.getWishlist = async (req, res) => {
  const { user_id } = req.query;
  try {
    const result = await db.query(`
      SELECT w.id as wishlist_id, p.* 
      FROM wishlists w 
      JOIN products p ON w.product_id = p.id 
      WHERE w.user_id = $1
    `, [user_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách yêu thích' });
  }
};

exports.addToWishlist = async (req, res) => {
  const { user_id, product_id } = req.body;
  try {
    await db.query(
      'INSERT INTO wishlists (user_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [user_id, product_id]
    );
    res.status(201).json({ message: 'Đã thêm vào danh sách yêu thích' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm vào yêu thích' });
  }
};

exports.removeFromWishlist = async (req, res) => {
  const { id } = req.params; // wishlist_id
  try {
    await db.query('DELETE FROM wishlists WHERE id = $1', [id]);
    res.json({ message: 'Đã xóa khỏi danh sách yêu thích' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa yêu thích' });
  }
};
