const db = require('../config/db');

exports.createOrder = async (req, res) => {
  const { user_id, items, address, message_card, subtotal, discount_amount, shipping_fee, total_amount, payment_method, delivery_at } = req.body;
  
  if (!items || items.length === 0) {
    return res.status(400).json({ message: 'Giỏ hàng trống!' });
  }

  try {
    await db.query('BEGIN');

    // Insert order
    const orderResult = await db.query(
      `INSERT INTO orders (user_id, address_id, recipient_name, recipient_phone, snap_province, snap_district, snap_ward, snap_street, message_card, subtotal, discount_amount, shipping_fee, total_amount, status, payment_method, delivery_at) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING id`,
      [user_id, address.id, address.receiver_name, address.phone, address.province, address.district, address.ward, address.street_address, message_card, subtotal, discount_amount, shipping_fee, total_amount, 'PENDING', payment_method || 'COD', delivery_at || null]
    );
    const orderId = orderResult.rows[0].id;

    // Insert items with snapshot info and deduct stock
    for (let item of items) {
      await db.query(
        'INSERT INTO order_items (order_id, product_id, quantity, unit_price, discount_price, snapshot_name, snapshot_price) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [orderId, item.product_id, item.quantity, item.price, item.discount_price || 0, item.name, item.price]
      );
      // Deduct stock
      await db.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1',
        [item.quantity, item.product_id]
      );
    }

    // Clear only purchased items from cart
    if (user_id) {
      const purchasedCartItemIds = items.filter(i => i.cart_item_id).map(i => i.cart_item_id);
      if (purchasedCartItemIds.length > 0) {
        await db.query('DELETE FROM cart_items WHERE id = ANY($1::int[])', [purchasedCartItemIds]);
      }
    }

    await db.query('COMMIT');
    
    // Tạo VNPay Payment URL
    if (payment_method === 'ONLINE') {
      const crypto = require('crypto');
      const querystring = require('querystring');
      
      const tmnCode = process.env.vnp_TmnCode;
      const secretKey = process.env.vnp_HashSecret;
      const vnpUrl = process.env.vnp_Url;
      const returnUrl = process.env.vnp_ReturnUrl;

      const date = new Date();
      // Chuyển sang múi giờ VN (UTC+7)
      const vnTime = new Date(date.getTime() + 7 * 60 * 60 * 1000);
      const pad = (n) => (n < 10 ? '0' + n : n);
      const createDate = '' + vnTime.getUTCFullYear() + pad(vnTime.getUTCMonth() + 1) + pad(vnTime.getUTCDate()) + pad(vnTime.getUTCHours()) + pad(vnTime.getUTCMinutes()) + pad(vnTime.getUTCSeconds());
      
      let ipAddr = req.headers['x-forwarded-for'] || req.connection.remoteAddress || '127.0.0.1';
      if (ipAddr === '::1' || ipAddr.includes(':')) ipAddr = '127.0.0.1'; // Fix IPv6 issue

      let vnp_Params = {
        'vnp_Version': '2.1.0',
        'vnp_Command': 'pay',
        'vnp_TmnCode': tmnCode,
        'vnp_Locale': 'vn',
        'vnp_CurrCode': 'VND',
        'vnp_TxnRef': orderId + '_' + date.getTime(),
        'vnp_OrderInfo': 'Thanh toan don hang ' + orderId,
        'vnp_OrderType': 'other',
        'vnp_Amount': Math.round(total_amount * 100), // Ép kiểu nguyên
        'vnp_ReturnUrl': returnUrl,
        'vnp_IpAddr': ipAddr,
        'vnp_CreateDate': createDate,
        'vnp_BankCode': 'VNBANK' // Chuyển thẳng tới trang chọn Ngân Hàng nội địa
      };

      // Sắp xếp tham số
      let sortedParams = {};
      let keys = Object.keys(vnp_Params).sort();
      for (let i = 0; i < keys.length; i++) {
          sortedParams[keys[i]] = encodeURIComponent(vnp_Params[keys[i]]).replace(/%20/g, "+");
      }

      const signData = querystring.stringify(sortedParams, '&', '=', { encodeURIComponent: (s) => s });
      const hmac = crypto.createHmac('sha512', secretKey);
      const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex'); 
      vnp_Params['vnp_SecureHash'] = signed;

      // Không dùng querystring.stringify thông thường cho vnp_Params ở đây vì sẽ bị lỗi encode, ta chỉ việc ghép string từ sortedParams
      sortedParams['vnp_SecureHash'] = signed;
      const paymentUrl = vnpUrl + '?' + querystring.stringify(sortedParams, '&', '=', { encodeURIComponent: (s) => s });

      return res.status(201).json({ message: 'Đang chuyển hướng đến cổng thanh toán VNPay...', order_id: orderId, payment_url: paymentUrl });
    }

    res.status(201).json({ message: 'Đặt hàng thành công!', order_id: orderId });
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Order Error:', error);
    res.status(500).json({ message: 'Lỗi khi đặt hàng' });
  }
};

exports.getUserOrders = async (req, res) => {
  const { user_id } = req.params;
  try {
    const result = await db.query('SELECT * FROM orders WHERE user_id = $1 ORDER BY id DESC', [user_id]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy danh sách đơn hàng' });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM orders ORDER BY id DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy đơn hàng' });
  }
};

exports.getOrderDetails = async (req, res) => {
  const { id } = req.params;
  try {
    const orderRes = await db.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (orderRes.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy đơn' });

    const itemsRes = await db.query(`
      SELECT oi.*, 
             COALESCE(p.name, oi.snapshot_name) as product_name, 
             p.image_url 
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id
      WHERE oi.order_id = $1
    `, [id]);

    res.json({ ...orderRes.rows[0], items: itemsRes.rows });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi lấy chi tiết đơn' });
  }
};

exports.updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status, payment_status } = req.body;
  try {
    await db.query('BEGIN');
    const orderRes = await db.query('SELECT status, payment_status FROM orders WHERE id = $1', [id]);
    if (orderRes.rows.length === 0) throw new Error('Order not found');
    const oldStatus = orderRes.rows[0].status;
    const oldPaymentStatus = orderRes.rows[0].payment_status;

    let updateQuery = 'UPDATE orders SET ';
    let updateParams = [];
    let paramIndex = 1;

    if (status) {
      updateQuery += `status = $${paramIndex++} `;
      updateParams.push(status);
    }
    if (payment_status) {
      if (status) updateQuery += ', ';
      updateQuery += `payment_status = $${paramIndex++} `;
      updateParams.push(payment_status);
    }

    if (updateParams.length > 0) {
      updateQuery += `WHERE id = $${paramIndex}`;
      updateParams.push(id);
      await db.query(updateQuery, updateParams);
    }

    // Nếu chuyển sang CANCELLED và trước đó không phải CANCELLED -> Hoàn kho
    if (status === 'CANCELLED' && oldStatus !== 'CANCELLED') {
      const itemsRes = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [id]);
      for (let item of itemsRes.rows) {
        await db.query('UPDATE products SET stock = stock + $1 WHERE id = $2', [item.quantity, item.product_id]);
      }
      
      // Tính năng khóa tài khoản nếu "bom" hàng 3 lần
      // Bom hàng chỉ tính khi đơn vị giao hàng đã đi giao (DELIVERING) nhưng khách từ chối nhận (chuyển thành CANCELLED)
      if (oldStatus === 'DELIVERING') {
        const orderUserRes = await db.query('SELECT user_id FROM orders WHERE id = $1', [id]);
        if (orderUserRes.rows.length > 0) {
          const userId = orderUserRes.rows[0].user_id;
          
          // Tăng biến đếm bom_count của user đó lên 1
          await db.query('UPDATE users SET bom_count = bom_count + 1 WHERE id = $1', [userId]);
          
          // Kiểm tra xem đã bom đủ 3 lần chưa
          const userRes = await db.query('SELECT bom_count FROM users WHERE id = $1', [userId]);
          if (userRes.rows.length > 0) {
            const currentBomCount = parseInt(userRes.rows[0].bom_count);
            if (currentBomCount >= 3) {
              await db.query("UPDATE users SET role = 'BANNED' WHERE id = $1", [userId]);
              console.log(`[BANNED] User ${userId} đã bị khóa do bom hàng quá 3 lần.`);
            }
          }
        }
      }
    }
    
    // Gửi email nếu trạng thái thanh toán chuyển sang PAID
    if (payment_status === 'PAID' && oldPaymentStatus !== 'PAID') {
      const orderInfoRes = await db.query('SELECT o.total_amount, u.email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = $1', [id]);
      if (orderInfoRes.rows.length > 0) {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
        });
        try {
          await transporter.sendMail({
            from: '"Tiệm Hoa" <no-reply@tiemhoa.com>',
            to: orderInfoRes.rows[0].email,
            subject: `[Tiệm Hoa] Xác nhận thanh toán thành công đơn hàng #${id}`,
            text: `Chào bạn, đơn hàng #${id} trị giá ${Number(orderInfoRes.rows[0].total_amount).toLocaleString('vi-VN')} VND của bạn đã được xác nhận THANH TOÁN THÀNH CÔNG. Chúng tôi sẽ tiến hành giao hoa theo đúng lịch trình bạn đã chọn. Xin cảm ơn!`
          });
          console.log(`[Email Sent] Đã gửi thư báo PAID cho ${orderInfoRes.rows[0].email} (đơn ${id})`);
        } catch (mailErr) {
          console.log('Không thể gửi mail, bỏ qua lỗi mô phỏng (Log Console).');
        }
      }
    }
    await db.query('COMMIT');
    res.json({ message: 'Cập nhật thành công' });
  } catch (error) {
    await db.query('ROLLBACK');
    res.status(500).json({ message: 'Lỗi cập nhật trạng thái' });
  }
};

exports.vnpayReturn = async (req, res) => {
  let vnp_Params = req.query;
  const secureHash = vnp_Params['vnp_SecureHash'];

  delete vnp_Params['vnp_SecureHash'];
  delete vnp_Params['vnp_SecureHashType'];

  let sortedParams = {};
  let keys = Object.keys(vnp_Params).sort();
  for (let i = 0; i < keys.length; i++) {
      sortedParams[keys[i]] = encodeURIComponent(vnp_Params[keys[i]]).replace(/%20/g, "+");
  }

  const crypto = require('crypto');
  const querystring = require('querystring');
  const secretKey = process.env.vnp_HashSecret;
  const signData = querystring.stringify(sortedParams, '&', '=', { encodeURIComponent: (s) => s });
  const hmac = crypto.createHmac('sha512', secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

  if (secureHash === signed) {
    const orderId = vnp_Params['vnp_TxnRef'].split('_')[0]; // Extract original orderId
    if (vnp_Params['vnp_ResponseCode'] === '00') {
      try {
        await db.query("UPDATE orders SET payment_status = 'PAID' WHERE id = $1", [orderId]);
        
        // Gửi email tự động khi VNPay trả về thành công
        const orderInfoRes = await db.query('SELECT o.total_amount, u.email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = $1', [orderId]);
        if (orderInfoRes.rows.length > 0) {
          const nodemailer = require('nodemailer');
          const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
          });
          try {
            await transporter.sendMail({
              from: '"Tiệm Hoa" <no-reply@tiemhoa.com>',
              to: orderInfoRes.rows[0].email,
              subject: `[Tiệm Hoa] Xác nhận thanh toán thành công đơn hàng #${orderId}`,
              text: `Chào bạn, đơn hàng #${orderId} trị giá ${Number(orderInfoRes.rows[0].total_amount).toLocaleString('vi-VN')} VND của bạn đã thanh toán qua VNPay thành công. Chúng tôi đang chuẩn bị hoa để giao đến bạn. Xin cảm ơn!`
            });
            console.log(`[Email Sent] Đã gửi thư báo PAID từ VNPay cho ${orderInfoRes.rows[0].email} (đơn ${orderId})`);
          } catch (mailErr) {
            console.log('Không thể gửi mail, bỏ qua lỗi mô phỏng (Log Console).');
          }
        }

        res.json({ success: true, message: 'Thanh toán VNPay thành công!' });
      } catch (error) {
        res.status(500).json({ success: false, message: 'Lỗi cập nhật CSDL' });
      }
    } else {
      try {
        await db.query('BEGIN');
        const orderRes = await db.query('SELECT status, user_id FROM orders WHERE id = $1', [orderId]);
        if (orderRes.rows.length > 0 && orderRes.rows[0].status !== 'CANCELLED') {
          const userId = orderRes.rows[0].user_id;
          await db.query("UPDATE orders SET status = 'CANCELLED' WHERE id = $1", [orderId]);
          
          // Lấy cart_id của user
          let cartResult = await db.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
          let cartId;
          if (cartResult.rows.length === 0) {
            const newCart = await db.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [userId]);
            cartId = newCart.rows[0].id;
          } else {
            cartId = cartResult.rows[0].id;
          }

          // Hoàn kho và Hoàn giỏ hàng
          const itemsRes = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [orderId]);
          for (let item of itemsRes.rows) {
            await db.query('UPDATE products SET stock = stock + $1 WHERE id = $2', [item.quantity, item.product_id]);
            
            // Re-insert vào giỏ hàng để khách mua lại
            const checkItem = await db.query('SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2', [cartId, item.product_id]);
            if (checkItem.rows.length > 0) {
              await db.query('UPDATE cart_items SET quantity = quantity + $1 WHERE id = $2', [item.quantity, checkItem.rows[0].id]);
            } else {
              await db.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)', [cartId, item.product_id, item.quantity]);
            }
          }
        }
        await db.query('COMMIT');
        res.json({ success: false, message: 'Thanh toán thất bại hoặc bị hủy' });
      } catch (error) {
        await db.query('ROLLBACK');
        res.status(500).json({ success: false, message: 'Lỗi hoàn kho khi hủy' });
      }
    }
  } else {
    res.status(400).json({ success: false, message: 'Sai chữ ký bảo mật (Invalid Signature)' });
  }
};

exports.processRefund = async (req, res) => {
  const { id } = req.params;
  const { action, amount } = req.body; // action: REJECT_REFUND or REFUND_PARTIAL
  try {
    const orderRes = await db.query('SELECT o.*, u.email FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = $1', [id]);
    if (orderRes.rows.length === 0) return res.status(404).json({ message: 'Không tìm thấy đơn' });
    const order = orderRes.rows[0];

    if (order.payment_status !== 'PAID') {
      return res.status(400).json({ message: 'Đơn hàng chưa thanh toán hoặc đã xử lý!' });
    }

    let newStatus = 'CANCELLED';
    let newPaymentStatus = 'UNPAID';
    let statementMessage = '';
    
    if (action === 'REJECT_REFUND') {
      statementMessage = 'Từ chối hoàn tiền (Lý do: Khách hàng bom hàng/Hỏng hoa). Cửa hàng giữ lại 100% giá trị.';
      newStatus = 'CANCELLED';
      newPaymentStatus = 'PAID'; // Giữ nguyên tiền
    } else if (action === 'REFUND_PARTIAL') {
      statementMessage = `Đã duyệt hoàn tiền: ${amount} VND. Tiền dư sẽ được chuyển lại vào tài khoản của quý khách.`;
      newStatus = 'CANCELLED';
      newPaymentStatus = 'REFUNDED';
    }

    await db.query('UPDATE orders SET status = $1, payment_status = $2 WHERE id = $3', [newStatus, newPaymentStatus, id]);

    // Send statement email
    const nodemailer = require('nodemailer');
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
      }
    });

    try {
      await transporter.sendMail({
        from: '"Tiệm Hoa" <no-reply@tiemhoa.com>',
        to: order.email,
        subject: `[Thông báo] Quyết định xử lý hoàn tiền đơn hàng #${id}`,
        text: `Chào bạn, đơn hàng #${id} của bạn đã bị hủy.\nChi tiết sao kê: ${statementMessage}\nCảm ơn bạn đã sử dụng dịch vụ!`
      });
      console.log('Đã gửi sao kê email cho ' + order.email);
    } catch (mailErr) {
      console.log('Không thể gửi mail thực tế, bỏ qua lỗi mô phỏng (Log Console): ', statementMessage);
    }

    res.json({ message: 'Đã xử lý hoàn tiền thành công!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi hệ thống khi hoàn tiền' });
  }
};

exports.cancelPayment = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('BEGIN');
    const orderRes = await db.query('SELECT status, payment_status, user_id FROM orders WHERE id = $1', [id]);
    if (orderRes.rows.length > 0 && orderRes.rows[0].status !== 'CANCELLED' && orderRes.rows[0].payment_status !== 'PAID') {
      const userId = orderRes.rows[0].user_id;
      await db.query("UPDATE orders SET status = 'CANCELLED' WHERE id = $1", [id]);
      
      let cartResult = await db.query('SELECT id FROM carts WHERE user_id = $1', [userId]);
      let cartId;
      if (cartResult.rows.length === 0) {
        const newCart = await db.query('INSERT INTO carts (user_id) VALUES ($1) RETURNING id', [userId]);
        cartId = newCart.rows[0].id;
      } else {
        cartId = cartResult.rows[0].id;
      }

      const itemsRes = await db.query('SELECT product_id, quantity FROM order_items WHERE order_id = $1', [id]);
      for (let item of itemsRes.rows) {
        await db.query('UPDATE products SET stock = stock + $1 WHERE id = $2', [item.quantity, item.product_id]);
        
        const checkItem = await db.query('SELECT * FROM cart_items WHERE cart_id = $1 AND product_id = $2', [cartId, item.product_id]);
        if (checkItem.rows.length > 0) {
          await db.query('UPDATE cart_items SET quantity = quantity + $1 WHERE id = $2', [item.quantity, checkItem.rows[0].id]);
        } else {
          await db.query('INSERT INTO cart_items (cart_id, product_id, quantity) VALUES ($1, $2, $3)', [cartId, item.product_id, item.quantity]);
        }
      }
      await db.query('COMMIT');
      return res.json({ message: 'Đã hủy thanh toán và khôi phục giỏ hàng!' });
    }
    await db.query('ROLLBACK');
    res.status(400).json({ message: 'Không thể hủy đơn hàng này!' });
  } catch (error) {
    await db.query('ROLLBACK');
    res.status(500).json({ message: 'Lỗi hệ thống khi hủy thanh toán' });
  }
};

