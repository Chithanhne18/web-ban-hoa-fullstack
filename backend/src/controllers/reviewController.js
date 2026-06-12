const db = require('../config/db');

exports.getProductReviews = async (req, res) => {
  const { product_id } = req.params;
  try {
    const result = await db.query(`
      SELECT r.*, u.name as user_name 
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = $1 AND r.status = 'APPROVED'
      ORDER BY r.created_at DESC
    `, [product_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy bình luận' });
  }
};

exports.getOrderReviews = async (req, res) => {
  const { order_id } = req.params;
  try {
    const result = await db.query('SELECT product_id FROM reviews WHERE order_id = $1', [order_id]);
    const reviewedProductIds = result.rows.map(row => row.product_id);
    res.json(reviewedProductIds);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy thông tin đánh giá của đơn hàng' });
  }
};

exports.addReview = async (req, res) => {
  const { user_id, product_id, order_id, rating, comment } = req.body;
  try {
    let orderIdToUse = order_id;

    if (order_id) {
      // Xác minh đơn hàng này có thật, là của user này, đã hoàn thành và chứa sản phẩm này
      const checkOrder = await db.query(`
        SELECT o.id 
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        WHERE o.id = $1 AND o.user_id = $2 AND oi.product_id = $3 AND o.status = 'COMPLETED'
        AND NOT EXISTS (
          SELECT 1 FROM reviews r 
          WHERE r.order_id = o.id AND r.product_id = $3
        )
      `, [order_id, user_id, product_id]);

      if (checkOrder.rows.length === 0) {
        return res.status(403).json({ message: 'Đơn hàng này chưa hoàn thành hoặc sản phẩm đã được đánh giá!' });
      }
    } else {
      // Logic cũ: Tự tìm một đơn hàng hợp lệ
      const checkOrder = await db.query(`
        SELECT o.id 
        FROM orders o
        JOIN order_items oi ON o.id = oi.order_id
        WHERE o.user_id = $1 AND oi.product_id = $2 AND o.status = 'COMPLETED'
        AND NOT EXISTS (
          SELECT 1 FROM reviews r 
          WHERE r.order_id = o.id AND r.product_id = $2
        )
        LIMIT 1
      `, [user_id, product_id]);

      if (checkOrder.rows.length === 0) {
        return res.status(403).json({ message: 'Bạn phải mua hoặc cần mua thêm sản phẩm này để có thể đánh giá tiếp!' });
      }
      orderIdToUse = checkOrder.rows[0].id;
    }

    const result = await db.query(
      'INSERT INTO reviews (user_id, product_id, order_id, rating, comment) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [user_id, product_id, orderIdToUse, rating, comment]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi gửi đánh giá' });
  }
};
