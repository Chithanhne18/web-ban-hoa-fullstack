const db = require('../config/db');

exports.getDashboardStats = async (req, res) => {
  try {
    // 1. Tổng số khách hàng
    const usersResult = await db.query("SELECT COUNT(*) FROM users WHERE role = 'CUSTOMER'");
    const totalCustomers = parseInt(usersResult.rows[0].count);

    // 2. Tổng số đơn hàng
    const ordersResult = await db.query('SELECT COUNT(*) FROM orders');
    const totalOrders = parseInt(ordersResult.rows[0].count);

    // 3. Tổng doanh thu (Chỉ tính các đơn hàng đã thanh toán hoặc hoàn thành tùy logic, ở đây tính tổng)
    const revenueResult = await db.query("SELECT SUM(total_amount) FROM orders WHERE status != 'CANCELLED'");
    const totalRevenue = parseFloat(revenueResult.rows[0].sum) || 0;

    // 4. Lấy 10 đơn hàng mới nhất (Theo kiến trúc mới)
    const recentOrdersResult = await db.query(`
      SELECT o.id, o.total_amount, o.status, o.created_at, u.name as customer_name 
      FROM orders o 
      LEFT JOIN users u ON o.user_id = u.id 
      ORDER BY o.created_at DESC 
      LIMIT 10
    `);

    res.json({
      stats: {
        totalCustomers,
        totalOrders,
        totalRevenue
      },
      recentOrders: recentOrdersResult.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi lấy dữ liệu thống kê' });
  }
};
