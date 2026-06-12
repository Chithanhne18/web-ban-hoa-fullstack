import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';
import { CartContext } from '../contexts/CartContext';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [wishlistId, setWishlistId] = useState(null);
  const user = JSON.parse(localStorage.getItem('user'));
  const { showAlert } = useContext(ModalContext);
  const { fetchCartCount } = useContext(CartContext);

  useEffect(() => {
    fetchProduct();
    fetchReviews();
    fetchWishlistStatus();
  }, [id]);

  const fetchWishlistStatus = async () => {
    if (!user) return;
    try {
      const res = await axios.get(`http://localhost:5000/api/wishlist?user_id=${user.id}`);
      const found = res.data.find(w => w.id === Number(id));
      if (found) {
        setWishlistId(found.wishlist_id);
      } else {
        setWishlistId(null);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchProduct = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/products/${id}`);
      setProduct(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchReviews = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/reviews/product/${id}`);
      setReviews(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const validateQuantity = async () => {
    if (quantity < 1) {
      await showAlert('Số lượng không hợp lệ (phải lớn hơn 0)!');
      return false;
    }
    if (quantity > product.stock) {
      await showAlert(`Vượt quá số lượng trong kho! Chỉ còn lại ${product.stock} sản phẩm.`);
      return false;
    }
    return true;
  };

  const handleAddToCart = async () => {
    if (!user) {
      await showAlert('Vui lòng đăng nhập để mua hàng!');
      navigate('/login');
      return;
    }
    if (!(await validateQuantity())) return;
    try {
      await axios.post('http://localhost:5000/api/cart', {
        user_id: user.id,
        product_id: product.id,
        quantity: quantity
      });
      await fetchCartCount();
      await showAlert('Đã thêm vào giỏ hàng!');
    } catch (error) {
      await showAlert('Lỗi thêm vào giỏ hàng!');
    }
  };

  const handleToggleWishlist = async () => {
    if (!user) return await showAlert('Vui lòng đăng nhập!');
    
    if (wishlistId) {
      try {
        await axios.delete(`http://localhost:5000/api/wishlist/${wishlistId}`);
        setWishlistId(null);
        await showAlert('Đã xóa khỏi danh sách yêu thích');
      } catch (err) {
        await showAlert('Lỗi xóa khỏi danh sách yêu thích');
      }
    } else {
      try {
        await axios.post('http://localhost:5000/api/wishlist', { user_id: user.id, product_id: product.id });
        await fetchWishlistStatus();
        await showAlert('Đã thêm vào yêu thích!');
      } catch (err) {
        await showAlert(err.response?.data?.message || 'Lỗi thêm yêu thích');
      }
    }
  };

  const handleBuyNow = async () => {
    if (!user) {
      await showAlert('Vui lòng đăng nhập để mua hàng!');
      navigate('/login');
      return;
    }
    if (!(await validateQuantity())) return;
    try {
      await axios.post('http://localhost:5000/api/cart', {
        user_id: user.id,
        product_id: product.id,
        quantity: quantity
      });
      await fetchCartCount();
      navigate(`/cart?buyNow=${product.id}`);
    } catch (error) {
      await showAlert('Lỗi đặt ngay!');
    }
  };

  if (!product) return <h2>Đang tải...</h2>;

  const imgUrl = product.image_url ? (product.image_url.startsWith('http') ? product.image_url : (product.image_url.startsWith('/') ? product.image_url : '/' + product.image_url)) : '/default-flower.jpg';

  return (
    <div>
      <div className="card" style={{ display: 'flex', gap: '40px', marginBottom: '30px', padding: '40px' }}>
        <div style={{ position: 'relative' }}>
          <img src={imgUrl} alt={product.name} style={{ width: '400px', borderRadius: '16px', objectFit: 'cover', boxShadow: '0 10px 20px rgba(0,0,0,0.05)' }} />
          {product.discount_percent && (
            <div style={{ position: 'absolute', top: '15px', right: '15px', background: '#ff0033', color: 'white', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '18px', zIndex: 10, lineHeight: '1.2', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
              <span>{Math.round(Number(product.discount_percent))}%</span>
              <span style={{ fontSize: '12px' }}>GIẢM</span>
            </div>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <h1 className="serif-text" style={{ color: 'var(--text-dark)', fontSize: '36px', marginBottom: '10px' }}>{product.name}</h1>
          {product.discount_percent ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '20px' }}>
              <h2 style={{ color: '#e91e63', fontSize: '28px', margin: 0 }}>{Number(product.discount_price).toLocaleString('vi-VN')}VND</h2>
              <h2 style={{ color: '#999', fontSize: '20px', textDecoration: 'line-through', margin: 0 }}>{Number(product.price).toLocaleString('vi-VN')}VND</h2>
            </div>
          ) : (
            <h2 style={{ color: '#e91e63', fontSize: '28px', marginBottom: '20px' }}>{Number(product.price).toLocaleString('vi-VN')}VND</h2>
          )}
          <p style={{ color: 'var(--text-light)', fontSize: '16px', lineHeight: '1.8' }}>{product.description}</p>
          <div style={{ marginBottom: '10px' }}>
            <span style={{ color: '#555', fontWeight: '500' }}>Kho: Còn lại <strong style={{ color: 'var(--primary-green)' }}>{product.stock}</strong> sản phẩm</span>
          </div>
          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontWeight: 'bold' }}>Số lượng: </label>
            <input 
              type="number" 
              min="1" 
              max={product.stock} 
              value={quantity} 
              onChange={e => setQuantity(e.target.value)} 
              onBlur={async () => {
                let num = Number(quantity);
                if (num <= 0) {
                  await showAlert('Số lượng không hợp lệ (phải lớn hơn 0)!');
                  setQuantity(1);
                } else if (num > product.stock) {
                  await showAlert(`Vượt quá số lượng trong kho! Chỉ còn lại ${product.stock} sản phẩm.`);
                  setQuantity(product.stock);
                } else {
                  setQuantity(num);
                }
              }}
              onKeyDown={async (e) => {
                if (e.key === 'Enter') {
                  let num = Number(quantity);
                  if (num <= 0) {
                    await showAlert('Số lượng không hợp lệ (phải lớn hơn 0)!');
                    setQuantity(1);
                  } else if (num > product.stock) {
                    await showAlert(`Vượt quá số lượng trong kho! Chỉ còn lại ${product.stock} sản phẩm.`);
                    setQuantity(product.stock);
                  } else {
                    setQuantity(num);
                  }
                }
              }}
              style={{ width: '80px', padding: '8px', borderRadius: '4px', border: '1px solid #ccc', marginLeft: '10px' }} 
            />
          </div>
          <div style={{ display: 'flex', gap: '15px', marginTop: '30px', flexWrap: 'wrap' }}>
            <button onClick={handleBuyNow} style={{ flex: '1 1 100%', padding: '18px', fontSize: '18px', fontWeight: 'bold', background: '#e91e63', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#d81b60'} onMouseOut={e => e.currentTarget.style.background = '#e91e63'}>ĐẶT NGAY</button>
            <button onClick={handleAddToCart} style={{ flex: '1 1 calc(50% - 7.5px)', padding: '15px', fontSize: '16px', background: 'white', color: '#e91e63', border: '1px solid #e91e63', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s' }} onMouseOver={e => {e.currentTarget.style.background = '#fce4ec'}} onMouseOut={e => {e.currentTarget.style.background = 'white'}}>Thêm giỏ hàng</button>
            <button onClick={handleToggleWishlist} style={{ flex: '1 1 calc(50% - 7.5px)', padding: '15px', fontSize: '16px', background: 'white', color: '#e91e63', border: '1px solid #e91e63', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', transition: 'all 0.2s', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }} onMouseOver={e => {e.currentTarget.style.background = '#fce4ec'}} onMouseOut={e => {e.currentTarget.style.background = 'white'}}>
              {wishlistId ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
                </svg>
              )}
              {wishlistId ? 'Đã yêu thích' : 'Yêu thích'}
            </button>
          </div>
        </div>
      </div>

      <div style={{ marginTop: '50px' }}>
        <h2 style={{ color: 'var(--primary-green)', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Đánh Giá Sản Phẩm</h2>
        <div style={{ marginTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {reviews.length === 0 ? <p style={{ color: '#777' }}>Chưa có đánh giá nào cho sản phẩm này.</p> : (
            reviews.map(r => (
              <div key={r.id} style={{ padding: '15px', border: '1px solid #eee', borderRadius: '8px', background: '#fdfdfd' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                  <strong>{r.user_name}</strong>
                  <span style={{ color: '#f39c12' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                </div>
                <p style={{ margin: 0, color: '#444' }}>{r.comment}</p>
                <small style={{ color: '#999', marginTop: '10px', display: 'block' }}>{new Date(r.created_at).toLocaleDateString('vi-VN')}</small>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
