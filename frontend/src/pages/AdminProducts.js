import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { ModalContext } from '../contexts/ModalContext';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ name: '', price: '', stock: 10, category_id: '', description: '' });
  const [images, setImages] = useState([]);
  const { showAlert, showConfirm } = useContext(ModalContext);

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    const res = await axios.get('http://localhost:5000/api/products');
    setProducts(res.data);
  };

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:5000/api/categories');
    setCategories(res.data.filter(c => c.parent_id)); // Only leaf categories
    if (res.data.length > 0) {
      setFormData(prev => ({ ...prev, category_id: res.data.find(c => c.parent_id)?.id || res.data[0].id }));
    }
  };

  const handleDelete = async (id) => {
    if (await showConfirm('Xóa hoa này?')) {
      await axios.delete(`http://localhost:5000/api/products/${id}`);
      fetchProducts();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      let imageUrls = [];
      if (images.length > 0) {
        const uploadData = new FormData();
        for (let i = 0; i < images.length; i++) {
          uploadData.append('images', images[i]);
        }
        const uploadRes = await axios.post('http://localhost:5000/api/upload/multiple', uploadData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        imageUrls = uploadRes.data.imageUrls;
      }

      await axios.post('http://localhost:5000/api/products', { ...formData, imageUrls });
      
      setFormData({ name: '', price: '', stock: 10, category_id: 1, description: '' });
      setImages([]);
      fetchProducts();
      await showAlert('Thêm sản phẩm thành công!');
    } catch (error) {
      console.error(error);
      await showAlert('Lỗi khi thêm sản phẩm');
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Quản Lý Sản Phẩm</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Thêm mới, sửa, xóa sản phẩm hoa</p>
      </div>

      <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 20px 0', color: 'var(--primary-green)' }}>Thêm Hoa Mới</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <div style={{ display: 'flex', gap: '15px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Tên Hoa</label>
              <input required type="text" placeholder="Nhập tên hoa" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Giá Bán (VNĐ)</label>
              <input required type="number" placeholder="Nhập giá" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Tồn Kho</label>
              <input required type="number" placeholder="Số lượng" value={formData.stock} onChange={e => setFormData({...formData, stock: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Danh Mục</label>
              <select value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }}>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center', marginTop: '10px' }}>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Hình Ảnh Mới</label>
              <input type="file" multiple accept="image/*" onChange={e => setImages(e.target.files)} style={{ padding: '10px 0' }} />
            </div>
            <button type="submit" className="btn-filled-green" style={{ padding: '12px 30px', fontSize: '16px' }}>Thêm Sản Phẩm Mới</button>
          </div>
        </form>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Mã Kho</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Tên Hoa</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Giá Bán</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Kho</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>#{p.id}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>{p.name}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', color: '#588b56', fontWeight: 'bold' }}>{Number(p.price).toLocaleString('vi-VN')} đ</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>{p.stock}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  <button onClick={async () => await showAlert('Tính năng cập nhật đang phát triển')} className="btn-outline-green" style={{ fontSize: '12px', padding: '6px 12px', marginRight: '5px' }}>Sửa</button>
                  <button onClick={() => handleDelete(p.id)} className="btn-filled-green" style={{ background: '#e74c3c', border: 'none', fontSize: '12px', padding: '6px 12px' }}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminProducts;
