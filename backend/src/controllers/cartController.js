const db = require('../config/db');

exports.getCart = async (req, res) => {
  const { user_id } = req.params;
  try {
    const cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [user_id]);
    if (cartResult.rows.length === 0) {
      return res.json([]);
    }
    const cartId = cartResult.rows[0].id;
    const itemsResult = await db.query(`
      SELECT ci.id as cart_item_id, ci.product_id, ci.quantity, p.*,
             promo.discount_percent,
             (p.price - (p.price * promo.discount_percent / 100)) as discount_price 

      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN promotion_products pp ON p.id = pp.product_id
      LEFT JOIN promotions promo ON pp.promotion_id = promo.id AND promo.status = 'ACTIVE' AND promo.start_date <= NOW() AND promo.end_date >= NOW()
      WHERE ci.cart_id = $1
      ORDER BY ci.id ASC
    `, [cartId]);
    res.json(itemsResult.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy giỏ hàng' });
  }
};

exports.addToCart = async (req, res) => {
  const { user_id, product_id, quantity } = req.body;
  try {
    let cartResult = await db.query('SELECT * FROM carts WHERE user_id = $1', [user_id]);
    let cartId;
    if (cartResult.rows.length === 0) {
      const newCart = await db.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [user_id]);
      cartId = newCart.rows[0].id;
    } else {
      cartId = cartResult.rows[0].id;
    }

    const checkItem = await db.query('SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2', [cartId, product_id]);
    if (checkItem.rows.length > 0) {
      await db.query('UPDATE cart_items SET quantity = quantity + $1 WHERE id = $2', [quantity, checkItem.rows[0].id]);
    } else {
      await db.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)', [cartId, product_id, quantity]);
    }
    await db.query('UPDATE carts SET updated_at = CURRENT_TIMESTAMP WHERE id = $1', [cartId]);
    
    res.status(201).json({ message: 'Đã thêm vào giỏ hàng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi thêm vào giỏ hàng' });
  }
};

exports.removeFromCart = async (req, res) => {
  const { id } = req.params; // cart_item_id
  try {
    await db.query('DELETE FROM cart_items WHERE id = $1', [id]);
    res.json({ message: 'Đã xóa sản phẩm khỏi giỏ hàng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi xóa sản phẩm khỏi giỏ hàng' });
  }
};

exports.updateQuantity = async (req, res) => {
  const { id } = req.params;
  const { quantity } = req.body;
  try {
    if (quantity <= 0) {
      await db.query('DELETE FROM cart_items WHERE id = $1', [id]);
    } else {
      await db.query('UPDATE cart_items SET quantity = $1 WHERE id = $2', [quantity, id]);
    }
    res.json({ message: 'Đã cập nhật số lượng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi cập nhật số lượng' });
  }
};

exports.clearCart = async (req, res) => {
  const { user_id } = req.params;
  try {
    const cartResult = await db.query('SELECT id FROM carts WHERE user_id = $1', [user_id]);
    if (cartResult.rows.length > 0) {
      await db.query('DELETE FROM cart_items WHERE cart_id = $1', [cartResult.rows[0].id]);
    }
    res.json({ message: 'Đã làm sạch giỏ hàng' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi clear giỏ hàng' });
  }
};
