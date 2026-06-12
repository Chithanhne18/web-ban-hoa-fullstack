import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import AdminLayout from '../components/AdminLayout';
import { ModalContext } from '../contexts/ModalContext';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const navigate = useNavigate();
  const { showAlert, showConfirm } = React.useContext(ModalContext);

  useEffect(() => {
    const checkAuth = async () => {
      const user = JSON.parse(localStorage.getItem('user'));
      if (!user || user.role !== 'ADMIN') {
        await showAlert('Bạn không có quyền quản lý Tài Khoản!');
        navigate('/admin');
        return;
      }
      fetchUsers();
    };
    checkAuth();
  }, [navigate, showAlert]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/users');
      setUsers(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRoleChange = async (id, newRole) => {
    if (await showConfirm(`Bạn muốn chuyển tài khoản này thành ${newRole}?`)) {
      try {
        await axios.put(`http://localhost:5000/api/users/${id}/role`, { role: newRole });
        fetchUsers();
      } catch (error) {
        await showAlert('Lỗi cập nhật quyền!');
      }
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Quản Lý Người Dùng & Nhân Viên</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Xem danh sách tài khoản và phân quyền hệ thống</p>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>ID</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Họ và Tên</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Email</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Quyền (Role)</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>#{u.id}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: '500' }}>{u.name}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>{u.email}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  <span style={{ 
                    background: u.role === 'ADMIN' ? '#fff9c4' : (u.role === 'EMPLOYEE' ? '#e8f5e9' : '#f5f5f5'),
                    color: u.role === 'ADMIN' ? '#f57f17' : (u.role === 'EMPLOYEE' ? '#2e7d32' : '#616161'),
                    padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
                  }}>
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  {u.role !== 'ADMIN' && (
                    <select 
                      value={u.role} 
                      onChange={(e) => handleRoleChange(u.id, e.target.value)}
                      style={{ padding: '6px 12px', borderRadius: '6px', border: '1px solid #ddd', outline: 'none', cursor: 'pointer' }}
                    >
                      <option value="CUSTOMER">CUSTOMER</option>
                      <option value="EMPLOYEE">EMPLOYEE</option>
                    </select>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
