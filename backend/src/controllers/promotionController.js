const db = require('../config/db');

exports.validatePromotion = async (req, res) => {
  const { code } = req.body;
  try {
    const result = await db.query(
      'SELECT * FROM promotions WHERE name = $1 AND status = $2 AND start_date <= NOW() AND end_date >= NOW()',
      [code, 'ACTIVE']
    );
    if (result.rows.length === 0) {
      return res.status(400).json({ message: 'Mã giảm giá không hợp lệ hoặc đã hết hạn' });
    }
    
    const promo = result.rows[0];
    const productsRes = await db.query('SELECT product_id FROM promotion_products WHERE promotion_id = $1', [promo.id]);
    promo.product_ids = productsRes.rows.map(r => r.product_id);
    
    res.json(promo);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi kiểm tra mã giảm giá' });
  }
};

exports.getAllPromotions = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM promotions ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy mã giảm giá' });
  }
};

exports.createPromotion = async (req, res) => {
  const { name, discount_percent, start_date, end_date, user_id } = req.body;
  try {
    const result = await db.query(
      'INSERT INTO promotions (name, discount_percent, start_date, end_date, created_by) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name, discount_percent, start_date, end_date, user_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi tạo mã giảm giá' });
  }
};

exports.updatePromotionStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    await db.query('UPDATE promotions SET status = $1 WHERE id = $2', [status, id]);
    res.json({ message: 'Cập nhật trạng thái thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật mã giảm giá' });
  }
};

exports.updatePromotion = async (req, res) => {
  const { id } = req.params;
  const { name, discount_percent, start_date, end_date } = req.body;
  try {
    await db.query(
      'UPDATE promotions SET name = $1, discount_percent = $2, start_date = $3, end_date = $4 WHERE id = $5',
      [name, discount_percent, start_date, end_date, id]
    );
    res.json({ message: 'Cập nhật mã giảm giá thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật mã giảm giá' });
  }
};

exports.getOccupiedProducts = async (req, res) => {
  const { excludePromoId } = req.query;
  try {
    let query = 'SELECT DISTINCT pp.product_id FROM promotion_products pp JOIN promotions p ON pp.promotion_id = p.id WHERE p.status = $1';
    let params = ['ACTIVE'];
    if (excludePromoId) {
      query += ' AND p.id != $2';
      params.push(excludePromoId);
    }
    const result = await db.query(query, params);
    res.json(result.rows.map(r => r.product_id));
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách sản phẩm bị trùng' });
  }
};

exports.getPromotionProducts = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      'SELECT p.* FROM promotion_products pp JOIN products p ON pp.product_id = p.id WHERE pp.promotion_id = $1',
      [id]
    );
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách hoa' });
  }
};

exports.addPromotionProduct = async (req, res) => {
  const { id } = req.params;
  const { product_id } = req.body;
  try {
    await db.query(
      'INSERT INTO promotion_products (promotion_id, product_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [id, product_id]
    );
    res.json({ message: 'Thêm hoa vào đợt giảm giá thành công' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm hoa vào đợt giảm giá' });
  }
};

exports.removePromotionProduct = async (req, res) => {
  const { id, productId } = req.params;
  try {
    await db.query(
      'DELETE FROM promotion_products WHERE promotion_id = $1 AND product_id = $2',
      [id, productId]
    );
    res.json({ message: 'Đã xóa hoa khỏi đợt giảm giá' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa hoa' });
  }
};
