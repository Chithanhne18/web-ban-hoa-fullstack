import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalCustomers: 0, totalOrders: 0, totalRevenue: 0 });
  const [recentOrders, setRecentOrders] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('http://localhost:5000/api/dashboard/stats')
      .then(res => {
        setStats(res.data.stats);
        setRecentOrders(res.data.recentOrders);
      })
      .catch(err => {
        console.error('Dashboard Stats Error:', err);
      });
  }, [navigate]);

  const [filterName, setFilterName] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const filteredRecentOrders = recentOrders.filter(o => {
    let matchName = filterName ? o.customer_name?.toLowerCase().includes(filterName.toLowerCase()) : true;
    let matchStatus = filterStatus ? o.status === filterStatus : true;
    return matchName && matchStatus;
  });

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Tổng Quan Hệ Thống</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Báo cáo nhanh tình hình kinh doanh</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px', marginBottom: '40px' }}>
        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #588b56' }}>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0', fontSize: '16px' }}>Tổng Doanh Thu</h3>
          <p style={{ fontSize: '32px', color: '#588b56', fontWeight: 'bold', margin: 0 }}>{Number(stats.totalRevenue).toLocaleString('vi-VN')} đ</p>
        </div>
        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #3498db' }}>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0', fontSize: '16px' }}>Tổng Số Đơn Hàng</h3>
          <p style={{ fontSize: '32px', color: '#3498db', fontWeight: 'bold', margin: 0 }}>{stats.totalOrders}</p>
        </div>
        <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', borderLeft: '5px solid #f39c12' }}>
          <h3 style={{ color: 'var(--text-light)', margin: '0 0 10px 0', fontSize: '16px' }}>Khách Hàng Đăng Ký</h3>
          <p style={{ fontSize: '32px', color: '#f39c12', fontWeight: 'bold', margin: 0 }}>{stats.totalCustomers}</p>
        </div>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #eaeaea', backgroundColor: '#fafafa', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <h3 style={{ margin: 0, color: 'var(--text-dark)' }}>Đơn Hàng Mới Nhất</h3>
          <div style={{ display: 'flex', gap: '10px' }}>
            <input type="text" placeholder="Tên khách..." value={filterName} onChange={e => setFilterName(e.target.value)} style={{ padding: '6px 12px', border: '1px solid #ddd', borderRadius: '6px', width: '130px' }} />
            <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ padding: '6px 12px', border: '1px solid #ddd', borderRadius: '6px' }}>
              <option value="">Tất cả</option>
              <option value="PENDING">Chờ xác nhận</option>
              <option value="PAID">Đã thanh toán</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Mã Đơn</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Khách hàng</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Tổng tiền</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecentOrders.map(o => (
              <tr key={o.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>#{o.id}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>{o.customer_name}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', color: '#588b56', fontWeight: 'bold' }}>{Number(o.total_amount).toLocaleString('vi-VN')} đ</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  <span style={{ 
                    padding: '5px 10px', 
                    borderRadius: '20px', 
                    fontSize: '12px', 
                    fontWeight: 'bold',
                    backgroundColor: o.status === 'COMPLETED' ? '#e8f5e9' : o.status === 'PENDING' ? '#fff3e0' : '#e3f2fd',
                    color: o.status === 'COMPLETED' ? '#2e7d32' : o.status === 'PENDING' ? '#ef6c00' : '#1565c0'
                  }}>
                    {o.status}
                  </span>
                </td>
              </tr>
            ))}
            {filteredRecentOrders.length === 0 && (
              <tr>
                <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)' }}>Không tìm thấy đơn hàng nào khớp với bộ lọc</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminDashboard;
