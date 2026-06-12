import React, { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { CartContext } from '../contexts/CartContext';

const Navbar = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const { cartCount, fetchCartCount } = useContext(CartContext);

  useEffect(() => {
    axios.get('http://localhost:5000/api/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
      
    // Sync dark mode from local storage or body class
    if (document.body.classList.contains('dark-mode')) {
      setIsDarkMode(true);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('cart'); // Xóa giỏ hàng khi đăng xuất
    navigate('/login');
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/?search=${encodeURIComponent(searchTerm)}`);
    } else {
      navigate('/');
    }
  };

  const toggleDarkMode = () => {
    if (isDarkMode) {
      document.body.classList.remove('dark-mode');
      setIsDarkMode(false);
    } else {
      document.body.classList.add('dark-mode');
      setIsDarkMode(true);
    }
  };

  const parentCategories = categories.filter(c => !c.parent_id).slice(0, 6); // Limit to top 6 to fit navbar

  return (
    <header style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
      {/* Top Header */}
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 0' }}>
        
        {/* Left: Search Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
          <form onSubmit={handleSearch} style={{ display: 'flex', border: '1px solid var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
            <input 
              type="text" 
              placeholder="Nhập Hoa Cần Tìm!!" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ padding: '8px 12px', border: 'none', outline: 'none', width: '200px', backgroundColor: 'transparent', color: 'inherit' }}
            />
            <button type="submit" style={{ backgroundColor: '#588b56', border: 'none', padding: '8px 15px', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </button>
          </form>
          <button onClick={toggleDarkMode} style={{ background: 'transparent', border: '1px solid var(--border-color)', borderRadius: '4px', padding: '8px 12px', cursor: 'pointer', color: 'inherit' }}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Center: Logo */}
        <div style={{ flex: 1, textAlign: 'center' }}>
          <Link to="/" style={{ fontSize: '24px', fontWeight: 'bold', color: '#588b56', textDecoration: 'none', letterSpacing: '1px' }}>
            VƯỜN HOA Ô LÔ ĐÔ
          </Link>
        </div>

        {/* Right: Auth & Icons */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1, justifyContent: 'flex-end' }}>
          {user ? (
            <div className="nav-dropdown-item" style={{ position: 'relative', cursor: 'pointer', padding: '10px 0' }}>
              <span style={{ fontWeight: '500', color: 'var(--text-dark)' }}>
                Xin chào, <span style={{ color: 'var(--primary-green)', fontWeight: 'bold' }}>{user.name.split(' ').pop()}</span> ▼
              </span>
              <ul className="dropdown-menu" style={{ right: 0, left: 'auto', minWidth: '220px', borderRadius: '8px', overflow: 'hidden' }}>
                {(user.role === 'ADMIN' || user.role === 'EMPLOYEE') && (
                  <li>
                    <Link to="/admin" style={{ padding: '12px 20px', display: 'block', fontWeight: '500' }}>⚙️ Trang Quản Trị</Link>
                  </li>
                )}
                <li>
                  <Link to="/account" style={{ padding: '12px 20px', display: 'block', fontWeight: '500' }}>👤 Thông Tin Cá Nhân</Link>
                </li>
                <li>
                  <Link to="/orders" style={{ padding: '12px 20px', display: 'block', fontWeight: '500' }}>📦 Lịch Sử Đơn Hàng</Link>
                </li>
                <li>
                  <Link to="/account" style={{ padding: '12px 20px', display: 'block', fontWeight: '500' }}>🔒 Đổi Mật Khẩu</Link>
                </li>
                <li style={{ borderTop: '1px solid var(--border-color)' }}>
                  <div onClick={handleLogout} style={{ padding: '12px 20px', display: 'block', fontWeight: '500', color: '#e74c3c', cursor: 'pointer' }}>
                    🚪 Đăng Xuất
                  </div>
                </li>
              </ul>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-outline-green">ĐĂNG NHẬP</Link>
              <Link to="/register" className="btn-filled-green">ĐĂNG KÝ</Link>
            </>
          )}
          
          <Link to="/wishlist" style={{ fontSize: '20px', color: '#e74c3c', textDecoration: 'none', marginLeft: '10px' }}>
            ❤️
          </Link>
          
          <Link to="/cart" style={{ position: 'relative', textDecoration: 'none', fontSize: '22px', color: 'inherit', marginLeft: '10px' }}>
            🛒
            <span style={{ position: 'absolute', top: '-10px', right: '-10px', background: '#e74c3c', color: 'white', fontSize: '12px', padding: '2px 6px', borderRadius: '50%', fontWeight: 'bold' }}>
              {cartCount}
            </span>
          </Link>
        </div>

      </div>

      {/* Bottom Header: Categories */}
      <div style={{ borderTop: '1px solid var(--border-color)' }}>
        <div className="container">
          <ul style={{ display: 'flex', listStyle: 'none', margin: 0, padding: '15px 0', justifyContent: 'center', gap: '30px', flexWrap: 'wrap' }}>
            <li className="nav-dropdown-item">
              <Link to="/" style={{ color: 'inherit', fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', textDecoration: 'none' }}>
                Trang Chủ
              </Link>
            </li>
            {categories.filter(c => !c.parent_id).map(parentCat => {
              const children = categories.filter(child => child.parent_id === parentCat.id && Number(child.product_count) > 0);
              // Only show parent if it has active children OR it has products directly itself
              if (children.length === 0 && Number(parentCat.product_count) === 0) return null;

              return (
                <li key={parentCat.id} className="nav-dropdown-item">
                  <Link to={`/?category=${parentCat.id}`} style={{ color: 'inherit', fontWeight: '600', fontSize: '14px', textTransform: 'uppercase', textDecoration: 'none' }}>
                    {parentCat.name} {children.length > 0 && '▼'}
                  </Link>
                  {children.length > 0 && (
                    <ul className="dropdown-menu">
                      {children.map(child => (
                        <li key={child.id}>
                          <Link to={`/?category=${child.id}`}>{child.name}</Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
