const db = require('../config/db');

exports.getAllProducts = async (req, res) => {
  try {
    const result = await db.query(`
      SELECT p.*, c.name as category_name,
             COALESCE(SUM(oi.quantity), 0) as total_sold,
             promo.discount_percent,
             (p.price - (p.price * promo.discount_percent / 100)) as discount_price
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id 
      LEFT JOIN order_items oi ON p.id = oi.product_id
      LEFT JOIN promotion_products pp ON p.id = pp.product_id
      LEFT JOIN promotions promo ON pp.promotion_id = promo.id AND promo.status = 'ACTIVE' AND promo.start_date <= NOW() AND promo.end_date >= NOW()
      GROUP BY p.id, c.name, promo.discount_percent
      ORDER BY p.id DESC
    `);
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi lấy danh sách sản phẩm' });
  }
};

exports.getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(`
      SELECT p.*,
             promo.discount_percent,
             (p.price - (p.price * promo.discount_percent / 100)) as discount_price
      FROM products p 
      LEFT JOIN promotion_products pp ON p.id = pp.product_id
      LEFT JOIN promotions promo ON pp.promotion_id = promo.id AND promo.status = 'ACTIVE' AND promo.start_date <= NOW() AND promo.end_date >= NOW()
      WHERE p.id = $1
    `, [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi lấy chi tiết sản phẩm' });
  }
};

exports.createProduct = async (req, res) => {
  const { name, description, price, stock, category_id, imageUrls } = req.body;
  try {
    const mainImage = (imageUrls && imageUrls.length > 0) ? imageUrls[0] : null;
    const result = await db.query(
      'INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
      [name, description, price, stock, mainImage, category_id]
    );
    const product = result.rows[0];

    // Save multiple images
    if (imageUrls && imageUrls.length > 0) {
      for (let i = 0; i < imageUrls.length; i++) {
        await db.query(
          'INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ($1, $2, $3, $4)',
          [product.id, imageUrls[i], i === 0, i]
        );
      }
    }

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi thêm sản phẩm' });
  }
};

exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, price, stock, image_url, category_id } = req.body;
  try {
    const result = await db.query(
      'UPDATE products SET name=$1, description=$2, price=$3, stock=$4, image_url=$5, category_id=$6 WHERE id=$7 RETURNING *',
      [name, description, price, stock, image_url, category_id, id]
    );
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi cập nhật sản phẩm' });
  }
};

exports.deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING *', [id]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    res.json({ message: 'Đã xóa sản phẩm thành công' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi xóa sản phẩm' });
  }
};
