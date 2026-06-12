import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { ModalContext } from '../contexts/ModalContext';

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [refundData, setRefundData] = useState({ action: 'REFUND_PARTIAL', amount: '' });
  const { showAlert } = useContext(ModalContext);
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/orders');
      setOrders(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (error) {
      await showAlert('Lỗi cập nhật trạng thái giao hàng');
    }
  };

  const handlePaymentStatusChange = async (id, newPaymentStatus) => {
    try {
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { payment_status: newPaymentStatus });
      fetchOrders();
    } catch (error) {
      await showAlert('Lỗi cập nhật trạng thái thanh toán');
    }
  };

  const openOrderDetails = async (orderId) => {
    try {
      const res = await axios.get(`http://localhost:5000/api/orders/${orderId}`);
      setSelectedOrder(res.data);
      setIsModalOpen(true);
    } catch (error) {
      await showAlert('Lỗi tải chi tiết đơn hàng');
    }
  };

  const openRefundModal = (order) => {
    setSelectedOrder(order);
    setRefundData({ action: 'REFUND_PARTIAL', amount: order.total_amount });
    setIsRefundModalOpen(true);
  };

  const submitRefund = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`http://localhost:5000/api/orders/${selectedOrder.id}/refund`, refundData);
      await showAlert('Đã xử lý hoàn tiền thành công! Hệ thống đã gửi email sao kê cho khách hàng.');
      setIsRefundModalOpen(false);
      fetchOrders();
    } catch (error) {
      await showAlert(error.response?.data?.message || 'Lỗi hệ thống khi xử lý hoàn tiền');
    }
  };

  const [filterId, setFilterId] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterPayment, setFilterPayment] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');

  const filteredOrders = orders.filter(o => {
    let matchId = filterId ? o.id.toString().includes(filterId) : true;
    let matchStatus = filterStatus ? o.status === filterStatus : true;
    let matchPaymentStatus = filterPayment ? o.payment_status === filterPayment : true;
    let matchDate = true;
    if (filterStartDate && filterEndDate) {
      const orderDate = new Date(o.created_at || new Date());
      const start = new Date(filterStartDate);
      const end = new Date(filterEndDate);
      end.setHours(23, 59, 59, 999);
      matchDate = orderDate >= start && orderDate <= end;
    }
    return matchId && matchStatus && matchPaymentStatus && matchDate;
  });

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Quản Lý Đơn Hàng</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Xem, duyệt và cập nhật trạng thái đơn</p>
      </div>

      <div style={{ background: 'white', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '20px', display: 'flex', gap: '15px', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '5px' }}>Mã đơn hàng</label>
          <input type="text" placeholder="Nhập ID..." value={filterId} onChange={e => setFilterId(e.target.value)} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px', width: '120px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '5px' }}>Giao hàng</label>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="">Tất cả</option>
            <option value="PENDING">Chờ xác nhận</option>
            <option value="CONFIRMED">Đã xác nhận</option>
            <option value="DELIVERING">Đang giao</option>
            <option value="COMPLETED">Hoàn thành</option>
            <option value="CANCELLED">Đã hủy</option>
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '5px' }}>Thanh toán</label>
          <select value={filterPayment} onChange={e => setFilterPayment(e.target.value)} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }}>
            <option value="">Tất cả</option>
            <option value="UNPAID">Chưa thanh toán</option>
            <option value="PAID">Đã thanh toán</option>
            <option value="REFUNDED">Đã hoàn tiền</option>
          </select>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '5px' }}>Từ ngày</label>
          <input type="date" value={filterStartDate} max={filterEndDate} onChange={e => setFilterStartDate(e.target.value)} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label style={{ fontSize: '13px', color: '#666', marginBottom: '5px' }}>Đến ngày</label>
          <input type="date" value={filterEndDate} min={filterStartDate} onChange={e => setFilterEndDate(e.target.value)} style={{ padding: '8px', border: '1px solid #ddd', borderRadius: '6px' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', height: '100%' }}>
          <button onClick={() => { setFilterId(''); setFilterStatus(''); setFilterPayment(''); setFilterStartDate(''); setFilterEndDate(''); }} style={{ marginTop: '24px', padding: '8px 15px', background: '#f5f5f5', border: '1px solid #ddd', borderRadius: '6px', cursor: 'pointer' }}>Xóa lọc</button>
        </div>
      </div>


      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Mã Đơn</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Người Nhận</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Tổng Tiền</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Thanh Toán</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Giao Hàng</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>Không tìm thấy đơn hàng nào khớp với bộ lọc</td></tr>
            ) : filteredOrders.map(o => (
              <tr key={o.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>#{o.id}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  <div style={{ fontWeight: '500' }}>{o.recipient_name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-light)' }}>{o.recipient_phone}</div>
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', color: '#588b56', fontWeight: 'bold' }}>{Number(o.total_amount).toLocaleString('vi-VN')} đ</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ padding: '4px 8px', borderRadius: '4px', fontSize: '11px', fontWeight: 'bold', background: o.payment_method === 'ONLINE' ? '#e3f2fd' : '#f5f5f5', color: o.payment_method === 'ONLINE' ? '#1976d2' : '#666' }}>
                      {o.payment_method}
                    </span>
                  </div>
                  <select 
                    value={o.payment_status || 'UNPAID'} 
                    onChange={(e) => handlePaymentStatusChange(o.id, e.target.value)}
                    style={{ 
                      padding: '6px 10px', 
                      borderRadius: '6px', 
                      border: '1px solid #ddd',
                      outline: 'none',
                      backgroundColor: o.payment_status === 'PAID' ? '#e8f5e9' : o.payment_status === 'REFUNDED' ? '#ffebee' : '#fff3e0',
                      color: o.payment_status === 'PAID' ? '#2e7d32' : o.payment_status === 'REFUNDED' ? '#c62828' : '#ef6c00',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      width: '140px'
                    }}
                    disabled={o.payment_method === 'ONLINE' || o.payment_status === 'PAID' || o.payment_status === 'REFUNDED'}
                  >
                    <option value="UNPAID">Chưa thanh toán</option>
                    <option value="PAID">Đã thanh toán</option>
                    <option value="REFUNDED" disabled>Đã hoàn tiền</option>
                  </select>
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  <select 
                    value={o.status} 
                    onChange={(e) => handleStatusChange(o.id, e.target.value)}
                    style={{ 
                      padding: '8px 12px', 
                      borderRadius: '6px', 
                      border: '1px solid #ddd',
                      outline: 'none',
                      backgroundColor: o.status === 'COMPLETED' ? '#e8f5e9' : o.status === 'PENDING' ? '#fff3e0' : o.status === 'CANCELLED' ? '#ffebee' : '#e3f2fd',
                      color: o.status === 'COMPLETED' ? '#2e7d32' : o.status === 'PENDING' ? '#ef6c00' : o.status === 'CANCELLED' ? '#c62828' : '#1565c0',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="PENDING" disabled={o.status === 'COMPLETED' || o.status === 'CANCELLED' || o.status === 'DELIVERING' || o.status === 'CONFIRMED'}>Chờ xác nhận</option>
                    <option value="CONFIRMED" disabled={o.status === 'COMPLETED' || o.status === 'CANCELLED'}>Đã xác nhận</option>
                    <option value="DELIVERING" disabled={o.status === 'COMPLETED' || o.status === 'CANCELLED'}>Đang giao</option>
                    <option value="COMPLETED" disabled={o.payment_status !== 'PAID' || (o.status !== 'COMPLETED' && o.status !== 'DELIVERING')}>Hoàn thành</option>
                    <option value="CANCELLED" disabled={o.payment_status === 'PAID' || o.payment_status === 'REFUNDED' || o.status === 'COMPLETED' || o.status === 'CANCELLED'}>Đã hủy</option>
                  </select>
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', display: 'flex', gap: '8px', justifyContent: 'center' }}>
                  {o.payment_status === 'PAID' && user && user.role === 'ADMIN' && (
                    <button 
                      onClick={() => openRefundModal(o)} 
                      style={{ background: '#e67e22', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                    >
                      Hoàn tiền
                    </button>
                  )}
                  <button onClick={() => openOrderDetails(o.id)} className="btn-outline-green" style={{ fontSize: '12px', padding: '6px 12px' }}>Chi Tiết</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Order Details Modal */}
      {isModalOpen && selectedOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '600px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', padding: '30px', position: 'relative' }}>
            <button onClick={() => setIsModalOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✖</button>
            
            <h3 style={{ marginTop: 0, color: 'var(--primary-green)' }}>Chi Tiết Đơn Hàng #{selectedOrder.id}</h3>
            
            <div style={{ margin: '20px 0' }}>
              <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Sản Phẩm Đã Đặt:</h4>
              <ul style={{ listStyle: 'none', padding: 0 }}>
                {selectedOrder.items && selectedOrder.items.map(item => (
                  <li key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px dashed #eee' }}>
                    <span>{item.product_name} x {item.quantity}</span>
                    <span style={{ fontWeight: 'bold' }}>{Number(item.snapshot_price).toLocaleString('vi-VN')} đ</span>
                  </li>
                ))}
              </ul>
              <div style={{ textAlign: 'right', marginTop: '10px', fontSize: '18px', fontWeight: 'bold', color: 'var(--primary-green)' }}>
                Tổng cộng: {Number(selectedOrder.total_amount).toLocaleString('vi-VN')} đ
              </div>
            </div>

            <div style={{ margin: '20px 0', padding: '15px', background: '#f9f9f9', borderRadius: '8px', border: '1px solid #eaeaea' }}>
              <p style={{ margin: '0 0 8px 0' }}><strong>Phương thức:</strong> <span style={{ color: selectedOrder.payment_method === 'ONLINE' ? '#1976d2' : '#666' }}>{selectedOrder.payment_method}</span></p>
              <p style={{ margin: '0 0 8px 0' }}><strong>Tình trạng:</strong> {selectedOrder.payment_status === 'PAID' ? <span style={{ color: '#2e7d32' }}>Đã thanh toán</span> : selectedOrder.payment_status === 'REFUNDED' ? <span style={{ color: '#c62828' }}>Đã hoàn tiền</span> : <span style={{ color: '#ef6c00' }}>Chưa thanh toán</span>}</p>
              <p style={{ margin: '0 0 8px 0' }}><strong>Thời gian giao:</strong> {selectedOrder.delivery_at ? new Date(selectedOrder.delivery_at).toLocaleString('vi-VN') : 'Không có yêu cầu'}</p>
              <p style={{ margin: 0 }}><strong>Ghi chú thiệp:</strong> {selectedOrder.message_card || 'Không có'}</p>
            </div>

            <div>
              <h4 style={{ borderBottom: '1px solid #eee', paddingBottom: '10px' }}>Thông Tin Giao Hàng:</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>Người Nhận</p>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>{selectedOrder.recipient_name}</p>
                </div>
                <div>
                  <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>Số Điện Thoại</p>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>{selectedOrder.recipient_phone}</p>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <p style={{ margin: '0 0 5px 0', fontSize: '13px', color: '#666' }}>Địa Chỉ Nhận Hàng</p>
                  <p style={{ margin: 0, fontWeight: 'bold' }}>{selectedOrder.snap_street}, {selectedOrder.snap_ward}, {selectedOrder.snap_district}, {selectedOrder.snap_province}</p>
                </div>
              </div>
            </div>
            
            <div style={{ marginTop: '30px', textAlign: 'right' }}>
              <button onClick={() => setIsModalOpen(false)} className="btn-outline-green" style={{ padding: '10px 30px' }}>Đóng</button>
            </div>
          </div>
        </div>
      )}

      {/* Refund Modal */}
      {isRefundModalOpen && selectedOrder && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '500px', maxWidth: '90%', padding: '30px', position: 'relative' }}>
            <button onClick={() => setIsRefundModalOpen(false)} style={{ position: 'absolute', top: '15px', right: '15px', background: 'transparent', border: 'none', fontSize: '20px', cursor: 'pointer' }}>✖</button>
            
            <h3 style={{ marginTop: 0, color: '#e67e22' }}>Xử Lý Hoàn Tiền Đơn #{selectedOrder.id}</h3>
            <p style={{ fontSize: '14px', color: '#555' }}>Khách hàng đã thanh toán <strong>{Number(selectedOrder.total_amount).toLocaleString('vi-VN')} đ</strong>. Hãy chọn hướng xử lý:</p>

            <form onSubmit={submitRefund}>
              <div style={{ marginBottom: '20px', background: '#fcfcfc', padding: '15px', border: '1px solid #eee', borderRadius: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px', cursor: 'pointer', fontWeight: 'bold' }}>
                  <input type="radio" name="refundAction" value="REFUND_PARTIAL" checked={refundData.action === 'REFUND_PARTIAL'} onChange={e => setRefundData({...refundData, action: e.target.value})} />
                  Đồng ý hoàn tiền (Duyệt)
                </label>
                {refundData.action === 'REFUND_PARTIAL' && (
                  <div style={{ paddingLeft: '25px' }}>
                    <label style={{ display: 'block', fontSize: '12px', marginBottom: '5px' }}>Số tiền hoàn lại cho khách (VND):</label>
                    <input type="number" required value={refundData.amount} onChange={e => setRefundData({...refundData, amount: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' }} max={selectedOrder.total_amount} min="1000" />
                    <p style={{ fontSize: '12px', color: '#888', margin: '5px 0 0 0' }}>Có thể hoàn 100% hoặc cấn trừ một phần.</p>
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '20px', background: '#fff5f5', padding: '15px', border: '1px solid #ffebee', borderRadius: '8px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontWeight: 'bold', color: '#c62828' }}>
                  <input type="radio" name="refundAction" value="REJECT_REFUND" checked={refundData.action === 'REJECT_REFUND'} onChange={e => setRefundData({...refundData, action: e.target.value})} />
                  Từ chối hoàn tiền (Phạt)
                </label>
                {refundData.action === 'REJECT_REFUND' && (
                  <p style={{ fontSize: '12px', color: '#c62828', paddingLeft: '25px', margin: '5px 0 0 0' }}>Lý do: Khách bom hàng hoặc từ chối nhận hoa tươi. Hệ thống sẽ giữ lại 100% giá trị đơn hàng và hủy đơn.</p>
                )}
              </div>

              <div style={{ textAlign: 'right' }}>
                <button type="button" onClick={() => setIsRefundModalOpen(false)} style={{ background: '#ccc', border: 'none', padding: '10px 20px', borderRadius: '4px', marginRight: '10px', cursor: 'pointer' }}>Đóng</button>
                <button type="submit" style={{ background: '#e67e22', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Xác nhận & Gửi Email</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminOrders;
