import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';

const OrderHistory = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewedProducts, setReviewedProducts] = useState([]);
  const [reviewingProduct, setReviewingProduct] = useState(null);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const user = JSON.parse(localStorage.getItem('user'));
  const navigate = useNavigate();
  const { showAlert } = useContext(ModalContext);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchOrders();
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/orders/user/${user.id}`);
      setOrders(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const openOrderDetails = async (orderId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/orders/${orderId}`);
      setSelectedOrder(res.data);
      
      const revRes = await axios.get(`http://localhost:5000/api/reviews/order/${orderId}`);
      setReviewedProducts(revRes.data);

      setIsModalOpen(true);
      setReviewingProduct(null);
    } catch (error) {
      await showAlert('Lỗi tải chi tiết đơn hàng');
    }
  };

  const submitReview = async (e, productId) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/reviews', { 
        user_id: user.id, 
        product_id: productId, 
        order_id: selectedOrder.id,
        rating: newReview.rating, 
        comment: newReview.comment 
      });
      await showAlert('Đánh giá thành công!');
      setReviewingProduct(null);
      setNewReview({ rating: 5, comment: '' });
      
      const revRes = await axios.get(`http://localhost:5000/api/reviews/order/${selectedOrder.id}`);
      setReviewedProducts(revRes.data);
    } catch (err) {
      await showAlert(err.response?.data?.message || 'Lỗi gửi đánh giá');
    }
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '0 20px' }}>
      <h2 className="serif-text" style={{ color: 'var(--primary-green)', marginBottom: '30px' }}>Lịch Sử Mua Hàng</h2>
      
      {orders.length === 0 ? <p>Bạn chưa có đơn hàng nào.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {orders.map(o => (
            <div key={o.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h4 style={{ margin: '0 0 10px 0' }}>Mã Đơn: #{o.id}</h4>
                <p style={{ margin: '5px 0', color: '#555' }}>Ngày đặt: {new Date(o.created_at).toLocaleString('vi-VN')}</p>
                <p style={{ margin: '5px 0', color: '#555' }}>Thanh toán: <strong style={{ color: o.payment_method === 'ONLINE' ? '#1976d2' : '#666' }}>{o.payment_method}</strong></p>
                <p style={{ margin: '5px 0', color: '#555' }}>Thời gian giao: <strong>{o.delivery_at ? new Date(o.delivery_at).toLocaleString('vi-VN') : 'Không hẹn giờ'}</strong></p>
                <p style={{ margin: '5px 0', color: '#555' }}>Người nhận: {o.recipient_name} - {o.recipient_phone}</p>
                <p style={{ margin: '5px 0', color: '#555' }}>Giao đến: {o.snap_street}, {o.snap_ward}, {o.snap_district}, {o.snap_province}</p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontSize: '20px', fontWeight: 'bold', color: 'var(--primary-green)', margin: '0 0 10px 0' }}>{Number(o.total_amount).toLocaleString('vi-VN')} đ</p>
                <span style={{ 
                  background: o.status === 'COMPLETED' ? '#c8e6c9' : (o.status === 'CANCELLED' ? '#ffcdd2' : '#fff9c4'),
                  color: o.status === 'COMPLETED' ? '#2e7d32' : (o.status === 'CANCELLED' ? '#c62828' : '#f57f17'),
                  padding: '8px 15px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px'
                }}>
                  {o.status === 'PENDING' ? 'Đang xử lý' : 
                   o.status === 'DELIVERING' ? 'Đang giao hàng' : 
                   o.status === 'COMPLETED' ? 'Đã giao' : 'Đã hủy'}
                </span>
                <div style={{ marginTop: '15px' }}>
                  <button onClick={() => openOrderDetails(o.id)} className="btn-outline-green" style={{ padding: '8px 16px', fontSize: '14px', borderRadius: '4px' }}>Xem Chi Tiết</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Order Details Modal */}
      {isModalOpen && selectedOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '600px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '30px', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✖</button>
            
            <h3 style={{ marginTop: 0, color: 'var(--primary-green)' }}>Chi Tiết Đơn Hàng #{selectedOrder.id}</h3>
            
            <div style={{ margin: '20px 0' }}>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {selectedOrder.items && selectedOrder.items.map(item => (
                  <li key={item.id} style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '15px 0', borderBottom: '1px dashed #eee' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        {item.image_url && <img src={item.image_url.startsWith('http') ? item.image_url : `/${item.image_url}`} alt={item.product_name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />}
                        <span><Link to={`/product/${item.product_id}`} style={{ textDecoration: 'none', color: 'inherit', fontWeight: '500' }}>{item.product_name}</Link> x {item.quantity}</span>
                      </div>
                      <span style={{ fontWeight: 'bold', color: 'var(--primary-green)' }}>{Number(item.snapshot_price).toLocaleString('vi-VN')} đ</span>
                    </div>

                    {selectedOrder.status === 'COMPLETED' && (
                      <div style={{ textAlign: 'right', marginTop: '10px' }}>
                        {reviewedProducts.includes(item.product_id) ? (
                          <span style={{ color: '#555', fontStyle: 'italic', fontSize: '14px' }}>✓ Đã đánh giá</span>
                        ) : (
                          reviewingProduct === item.product_id ? (
                            <form onSubmit={(e) => submitReview(e, item.product_id)} style={{ background: '#f9f9f9', padding: '15px', borderRadius: '8px', textAlign: 'left', marginTop: '10px' }}>
                              <h5 style={{ margin: '0 0 10px 0', color: 'var(--primary-green)' }}>Đánh giá sản phẩm này</h5>
                              <div style={{ marginBottom: '10px' }}>
                                <label style={{ marginRight: '10px', fontSize: '14px' }}>Đánh giá sao:</label>
                                <select value={newReview.rating} onChange={e => setNewReview({...newReview, rating: Number(e.target.value)})} style={{ padding: '5px' }}>
                                  <option value="5">5 Sao - Rất Tuyệt Vời</option>
                                  <option value="4">4 Sao - Tuyệt Vời</option>
                                  <option value="3">3 Sao - Tạm Được</option>
                                  <option value="2">2 Sao - Kém</option>
                                  <option value="1">1 Sao - Rất Tệ</option>
                                </select>
                              </div>
                              <textarea 
                                required 
                                value={newReview.comment} 
                                onChange={e => setNewReview({...newReview, comment: e.target.value})} 
                                placeholder="Nhận xét của bạn về chất lượng..." 
                                style={{ width: '100%', padding: '10px', height: '60px', marginBottom: '10px', boxSizing: 'border-box' }} 
                              />
                              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button type="button" onClick={() => setReviewingProduct(null)} style={{ background: '#ccc', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>Hủy</button>
                                <button type="submit" className="btn" style={{ padding: '6px 12px', fontSize: '14px' }}>Gửi</button>
                              </div>
                            </form>
                          ) : (
                            <button onClick={() => setReviewingProduct(item.product_id)} className="btn" style={{ padding: '6px 12px', fontSize: '13px' }}>Viết Đánh Giá</button>
                          )
                        )}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              <div style={{ textAlign: 'right', marginTop: '15px', fontSize: '18px', fontWeight: 'bold', color: 'var(--primary-green)' }}>
                Tổng cộng: {Number(selectedOrder.total_amount).toLocaleString('vi-VN')} đ
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;
