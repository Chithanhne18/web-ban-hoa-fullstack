const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const db = require('../config/db');

exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const userCheck = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userCheck.rows.length > 0) {
      return res.status(400).json({ message: 'Email này đã được sử dụng!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role',
      [name, email, hashedPassword, 'CUSTOMER']
    );

    // Send Welcome Email
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    try {
      await transporter.sendMail({
        from: '"Hệ thống Tiệm Hoa" <no-reply@tiemhoa.com>',
        to: email,
        subject: '🎉 Chào mừng bạn đến với Tiệm Hoa!',
        html: `
          <h3>Xin chào ${name},</h3>
          <p>Chúc mừng bạn đã đăng ký tài khoản thành công tại <strong>Tiệm Hoa</strong>.</p>
          <p>Bây giờ bạn có thể đăng nhập, mua sắm hoa tươi, lưu các địa chỉ nhận hàng, và theo dõi tiến trình đơn hàng của mình một cách dễ dàng.</p>
          <p>Chúc bạn có những trải nghiệm mua sắm tuyệt vời!</p>
          <br/>
          <p>Trân trọng,<br/><strong>Đội ngũ Tiệm Hoa</strong></p>
        `
      });
      console.log(`Đã gửi email chào mừng đến ${email}`);
    } catch (mailErr) {
      console.error('Không thể gửi mail chào mừng:', mailErr);
    }

    res.status(201).json({ message: 'Đăng ký thành công!', user: result.rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server khi đăng ký' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    const user = result.rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email hoặc mật khẩu không đúng' });
    }

    if (user.role === 'BANNED') {
      return res.status(403).json({ message: 'Tài khoản của bạn đã bị khóa vĩnh viễn do vi phạm chính sách (Hủy đơn/Bom hàng quá 3 lần)!' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Đăng nhập thành công',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi server khi đăng nhập' });
  }
};

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;
  try {
    const userResult = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'Email không tồn tại' });
    }
    const user = userResult.rows[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000); // 1 hour

    await db.query(
      'INSERT INTO password_resets (user_id, token, expires_at) VALUES ($1, $2, $3)',
      [user.id, token, expiresAt]
    );

    const resetLink = `http://localhost:3000/reset-password?token=${token}`;
    
    // Send email using Nodemailer
    const transporter = nodemailer.createTransport({
      service: 'gmail', // Use Gmail service
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: '"Hỗ trợ kỹ thuật - Tiệm Hoa" <no-reply@tiemhoa.com>',
      to: user.email,
      subject: 'Yêu cầu khôi phục mật khẩu tài khoản Tiệm Hoa',
      html: `
        <h3>Chào ${user.name},</h3>
        <p>Chúng tôi nhận được yêu cầu khôi phục mật khẩu cho tài khoản của bạn.</p>
        <p>Vui lòng click vào nút bên dưới để tiến hành đổi mật khẩu mới (Liên kết này sẽ hết hạn sau 1 giờ):</p>
        <a href="${resetLink}" style="display:inline-block; padding:10px 20px; background-color:#28a745; color:white; text-decoration:none; border-radius:5px; font-weight:bold;">Đổi Mật Khẩu</a>
        <br/><br/>
        <p>Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này. Mật khẩu của bạn vẫn an toàn.</p>
        <p>Trân trọng,<br/>Đội ngũ Tiệm Hoa</p>
      `
    };

    try {
      await transporter.sendMail(mailOptions);
      res.json({ message: 'Một email chứa liên kết khôi phục mật khẩu đã được gửi đến hộp thư của bạn.' });
    } catch (mailError) {
      console.error('Lỗi gửi email:', mailError);
      res.status(500).json({ message: 'Hệ thống chưa được cấu hình Email thật hoặc thông tin cấu hình sai. Vui lòng liên hệ Admin!' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi gửi yêu cầu quên mật khẩu' });
  }
};

exports.resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;
  try {
    const tokenResult = await db.query(
      'SELECT * FROM password_resets WHERE token = $1 AND used = false AND expires_at > NOW()',
      [token]
    );
    if (tokenResult.rows.length === 0) {
      return res.status(400).json({ message: 'Token không hợp lệ hoặc đã hết hạn' });
    }

    const resetRecord = tokenResult.rows[0];
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, resetRecord.user_id]);
    await db.query('UPDATE password_resets SET used = true WHERE id = $1', [resetRecord.id]);

    res.json({ message: 'Đổi mật khẩu thành công!' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi khi đặt lại mật khẩu' });
  }
};
