import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useLocation } from 'react-router-dom';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const searchKeyword = searchParams.get('search') || '';
  const categoryParam = searchParams.get('category');

  useEffect(() => {
    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));
      
    axios.get('http://localhost:5000/api/categories')
      .then(res => setCategories(res.data))
      .catch(err => console.error(err));
  }, []);

  // Cuộn trang xuống phần sản phẩm khi chọn danh mục hoặc tìm kiếm
  useEffect(() => {
    if (categoryParam || searchKeyword) {
      setTimeout(() => {
        const element = document.getElementById('products');
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 100);
    }
  }, [categoryParam, searchKeyword]);

  // Lọc sản phẩm theo Category và Search Keyword
  let finalProducts = [];
  
  if (categoryParam || searchKeyword) {
    finalProducts = products.filter(p => {
      let matchCategory = true;
      let matchSearch = true;
      
      if (categoryParam) {
        matchCategory = p.category_id === Number(categoryParam);
      }
      
      if (searchKeyword) {
        matchSearch = p.name.toLowerCase().includes(searchKeyword.toLowerCase());
      }
      
      return matchCategory && matchSearch;
    });
  } else {
    // Không có filter -> Hiển thị Sản phẩm nổi bật (Top 8 bán chạy nhất)
    finalProducts = [...products]
      .sort((a, b) => Number(b.total_sold) - Number(a.total_sold))
      .slice(0, 8);
  }

  return (
    <div>
      {/* Banner Section - Chỉ hiện ở trang chủ mặc định */}
      {(!categoryParam && !searchKeyword) && (
        <section className="hero-banner">
          <div className="hero-content">
            <h1>Hương Sắc Yêu Thương</h1>
            <p>Khám phá bộ sưu tập hoa tươi cao cấp mang đến thông điệp ý nghĩa nhất dành cho những người bạn yêu thương.</p>
            <a href="#products" className="btn">Mua Ngay</a>
          </div>
        </section>
      )}

      {/* Product List Section */}
      <div id="products" className="container" style={{ marginTop: (!categoryParam && !searchKeyword) ? '0' : '40px' }}>
        <h2 className="serif-text" style={{ textAlign: 'center', fontSize: '32px', marginBottom: '10px' }}>
          {searchKeyword ? `Kết Quả Tìm Kiếm: "${searchKeyword}"` : (categoryParam ? 'Sản Phẩm Theo Danh Mục' : 'Sản Phẩm Nổi Bật')}
        </h2>
        <p style={{ textAlign: 'center', color: 'var(--text-light)', marginBottom: '30px' }}>
          {finalProducts.length} sản phẩm được tìm thấy
        </p>

        <div className="product-grid">
          {finalProducts.map(p => {
            // Fix image URL from old project if it starts with 'assets' or 'resources'
            let imgUrl = p.image_url;
            if (imgUrl && !imgUrl.startsWith('http')) {
              // Ensure it points to the root path
              imgUrl = imgUrl.startsWith('/') ? imgUrl : '/' + imgUrl;
            } else if (!imgUrl) {
              imgUrl = '/default-flower.jpg';
            }

            return (
              <div key={p.id} className="product-card" style={{ position: 'relative' }}>
                <div className="product-img-wrap">
                  <img src={imgUrl} alt={p.name} className="product-img" />
                  {p.discount_percent && (
                    <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#ff0033', color: 'white', width: '50px', height: '50px', borderRadius: '50%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', zIndex: 10, lineHeight: '1.2', boxShadow: '0 4px 8px rgba(0,0,0,0.2)' }}>
                      <span>{Math.round(Number(p.discount_percent))}%</span>
                      <span style={{ fontSize: '10px' }}>GIẢM</span>
                    </div>
                  )}
                </div>
                <div className="product-info">
                  <h3 className="product-title" style={{ fontWeight: 'bold', fontSize: '18px', marginBottom: '10px' }}>{p.name}</h3>
                  {p.discount_percent ? (
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', alignItems: 'center' }}>
                      <p className="product-price" style={{ color: '#e91e63', fontWeight: 'bold', fontSize: '16px', margin: 0 }}>{Number(p.discount_price).toLocaleString('vi-VN')}VND</p>
                      <p className="product-price" style={{ textDecoration: 'line-through', color: '#777', fontSize: '14px', margin: 0 }}>{Number(p.price).toLocaleString('vi-VN')}VND</p>
                    </div>
                  ) : (
                    <p className="product-price" style={{ color: '#e91e63', fontWeight: 'bold', fontSize: '16px', margin: 0 }}>{Number(p.price).toLocaleString('vi-VN')}VND</p>
                  )}
                  <Link to={`/product/${p.id}`} style={{ display: 'block', marginTop: '15px', background: '#e91e63', color: 'white', textAlign: 'center', padding: '10px', borderRadius: '6px', fontWeight: 'bold', textDecoration: 'none', transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#d81b60'} onMouseOut={e => e.currentTarget.style.background = '#e91e63'}>
                    ĐẶT HÀNG
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Home;
