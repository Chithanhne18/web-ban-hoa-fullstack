import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';

const PaymentCallback = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [status, setStatus] = useState('Đang xử lý thanh toán...');

  useEffect(() => {
    if (!location.search) {
      setStatus('Lỗi: Không tìm thấy thông tin giao dịch!');
      return;
    }

    // Gửi toàn bộ query string (vnp_Amount, vnp_ResponseCode,...) về backend
    axios.get(`http://localhost:5000/api/orders/vnpay_return${location.search}`)
      .then((res) => {
        if (res.data.success) {
          setStatus('Thanh toán thành công! Cảm ơn bạn đã mua hàng.');
          setTimeout(() => navigate('/orders'), 3000);
        } else {
          setStatus('Thanh toán bị hủy. Các sản phẩm đã được trả lại Giỏ hàng để bạn thay đổi phương thức thanh toán!');
          setTimeout(() => navigate('/cart'), 4000);
        }
      })
      .catch((err) => {
        setStatus(err.response?.data?.message || 'Lỗi xử lý chữ ký bảo mật từ máy chủ.');
        setTimeout(() => navigate('/cart'), 3000);
      });
  }, [location.search, navigate]);

  return (
    <div style={{ textAlign: 'center', marginTop: '100px' }}>
      <h2 style={{ color: 'var(--primary-green)' }}>{status}</h2>
      <p>Hệ thống sẽ tự động chuyển hướng...</p>
    </div>
  );
};

export default PaymentCallback;
