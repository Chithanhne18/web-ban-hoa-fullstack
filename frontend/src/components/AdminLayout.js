import React, { useEffect, useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import { ModalContext } from '../contexts/ModalContext';

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [unreadChatCount, setUnreadChatCount] = useState(0);

  const { showAlert } = useContext(ModalContext);

  useEffect(() => {
    const checkUser = async () => {
      const loggedInUser = JSON.parse(localStorage.getItem('user'));
      if (!loggedInUser || (loggedInUser.role !== 'ADMIN' && loggedInUser.role !== 'EMPLOYEE')) {
        await showAlert('Bạn không có quyền truy cập trang quản trị!');
        navigate('/');
      } else if (loggedInUser.role === 'EMPLOYEE' && (location.pathname.startsWith('/admin/categories') || location.pathname.startsWith('/admin/users'))) {
        await showAlert('Tài khoản nhân viên không có quyền truy cập chức năng này!');
        navigate('/admin');
      } else {
        setUser(loggedInUser);
        fetchUnreadChats();
      }
    };
    checkUser();
    
    // Poll unread chats every 5 seconds
    const interval = setInterval(fetchUnreadChats, 5000);
    return () => clearInterval(interval);
  }, [navigate, showAlert]);

  const fetchUnreadChats = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/chat/unread');
      setUnreadChatCount(res.data.total || 0);
    } catch (err) {
      console.error('Lỗi lấy số tin nhắn chưa đọc', err);
    }
  };

  if (!user) return <div>Đang tải...</div>;

  const isActive = (path) => location.pathname === path ? 'active-admin-link' : 'admin-link';

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#f4f6f8' }}>
      {/* Sidebar */}
      <aside style={{ width: '250px', backgroundColor: 'var(--primary-green)', color: 'white', display: 'flex', flexDirection: 'column', boxShadow: '2px 0 10px rgba(0,0,0,0.1)' }}>
        <div style={{ padding: '20px', textAlign: 'center', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
          <h2 style={{ margin: 0, fontSize: '24px', letterSpacing: '1px' }}>ADMIN PANEL</h2>
          <p style={{ margin: '5px 0 0 0', fontSize: '14px', opacity: 0.8 }}>Xin chào, {user.name}</p>
        </div>
        
        <nav style={{ display: 'flex', flexDirection: 'column', padding: '20px 0', flex: 1 }}>
          <Link to="/admin" className={isActive('/admin')}>Tổng Quan</Link>
          <Link to="/admin/orders" className={isActive('/admin/orders')}>Đơn Hàng</Link>
          <Link to="/admin/products" className={isActive('/admin/products')}>Sản Phẩm</Link>
          <Link to="/admin/promotions" className={isActive('/admin/promotions')}>Khuyến Mãi</Link>
          {user.role === 'ADMIN' && (
            <>
              <Link to="/admin/categories" className={isActive('/admin/categories')}>Danh Mục</Link>
              <Link to="/admin/users" className={isActive('/admin/users')}>Tài Khoản</Link>
            </>
          )}
          <Link to="/admin/chat" className={isActive('/admin/chat')} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            Hỗ Trợ Chat
            {unreadChatCount > 0 && (
              <span style={{ background: '#e74c3c', color: 'white', fontSize: '12px', fontWeight: 'bold', padding: '2px 8px', borderRadius: '10px' }}>
                {unreadChatCount}
              </span>
            )}
          </Link>
        </nav>

        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
          <Link to="/" style={{ color: 'white', textDecoration: 'none', display: 'block', padding: '10px', textAlign: 'center', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.3)' }}>⬅ Về Trang Chủ</Link>
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: '30px', overflowY: 'auto' }}>
        {children}
      </main>

      <style>{`
        .admin-link {
          padding: 15px 25px;
          color: white;
          text-decoration: none;
          font-size: 16px;
          transition: background 0.3s;
          display: block;
        }
        .admin-link:hover {
          background: rgba(255,255,255,0.1);
        }
        .active-admin-link {
          padding: 15px 25px;
          color: var(--primary-green);
          background: white;
          text-decoration: none;
          font-size: 16px;
          font-weight: bold;
          display: block;
          border-left: 4px solid #d4af37; /* Gold accent */
        }
      `}</style>
    </div>
  );
};

export default AdminLayout;
