import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';

const Wishlist = () => {
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const { showAlert } = useContext(ModalContext);

  useEffect(() => {
    const checkAuth = async () => {
      if (!user) {
        await showAlert('Vui lòng đăng nhập để xem danh sách yêu thích!');
        navigate('/login');
        return;
      }
      fetchWishlist();
    };
    checkAuth();
  }, [navigate, showAlert]);

  const fetchWishlist = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/wishlist?user_id=${user.id}`);
      setWishlist(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleRemove = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/wishlist/${id}`);
      fetchWishlist();
    } catch (error) {
      await showAlert('Lỗi xóa khỏi danh sách yêu thích');
    }
  };

  if (!user) return <h3 style={{ textAlign: 'center' }}>Vui lòng đăng nhập</h3>;

  return (
    <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
      <h1 className="serif-text" style={{ textAlign: 'center', color: 'var(--text-dark)', marginBottom: '40px', fontSize: '32px' }}>Danh Sách Yêu Thích</h1>
      {wishlist.length === 0 ? <p style={{ textAlign: 'center', color: 'var(--text-light)' }}>Bạn chưa có sản phẩm yêu thích nào.</p> : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {wishlist.map(item => (
            <div key={item.wishlist_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', borderBottom: '1px solid #eee' }}>
              <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
                <img src={item.image_url} alt={item.name} style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px' }} />
                <div>
                  <h3 style={{ margin: 0 }}><Link to={`/product/${item.id}`} style={{ textDecoration: 'none', color: 'var(--text-dark)' }}>{item.name}</Link></h3>
                  <p style={{ margin: '5px 0', color: 'var(--primary-green)', fontWeight: 'bold' }}>{Number(item.price).toLocaleString('vi-VN')} đ</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link to={`/product/${item.id}`} className="btn-outline-green" style={{ textDecoration: 'none', padding: '8px 16px', borderRadius: '4px', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Xem</Link>
                <button onClick={() => handleRemove(item.wishlist_id)} className="btn" style={{ background: '#ff4d4d', padding: '8px 16px', borderRadius: '4px', fontSize: '14px' }}>Xóa</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
