import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { ModalContext } from '../contexts/ModalContext';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({ name: '', description: '', parent_id: '' });
  const { showAlert, showConfirm } = useContext(ModalContext);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    const res = await axios.get('http://localhost:5000/api/categories');
    setCategories(res.data);
  };

  const handleDelete = async (id) => {
    if (await showConfirm('Xóa danh mục này? Cảnh báo: Việc này có thể ảnh hưởng đến các sản phẩm trong danh mục.')) {
      try {
        await axios.delete(`http://localhost:5000/api/categories/${id}`);
        fetchCategories();
      } catch (err) {
        await showAlert('Lỗi: Danh mục này đang chứa danh mục con hoặc sản phẩm. Vui lòng dọn dẹp trước khi xóa.');
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/categories', {
      ...formData,
      parent_id: formData.parent_id ? Number(formData.parent_id) : null
    });
    setFormData({ name: '', description: '', parent_id: '' });
    fetchCategories();
  };

  const parentCategories = categories.filter(c => !c.parent_id);

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Quản Lý Danh Mục</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Tổ chức cấu trúc phân loại sản phẩm</p>
      </div>

      <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 20px 0', color: 'var(--primary-green)' }}>Thêm Danh Mục Mới</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end' }}>
          <div style={{ flex: 2 }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Tên Danh Mục</label>
            <input required type="text" placeholder="Nhập tên..." value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Danh Mục Cha (Tùy chọn)</label>
            <select value={formData.parent_id} onChange={e => setFormData({...formData, parent_id: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }}>
              <option value="">-- Là Danh Mục Cha --</option>
              {parentCategories.map(p => (
                <option key={p.id} value={p.id}>Thuộc: {p.name}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-filled-green" style={{ padding: '12px 30px', fontSize: '16px' }}>Thêm Danh Mục</button>
        </form>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Mã Kho</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Tên Danh Mục</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Danh Mục Cha</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Hành Động</th>
            </tr>
          </thead>
          <tbody>
            {categories.map(c => (
              <tr key={c.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>#{c.id}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: c.parent_id ? 'normal' : 'bold', color: c.parent_id ? 'var(--text-dark)' : 'var(--primary-green)' }}>
                  {c.parent_id ? `— ${c.name}` : c.name}
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  {c.parent_id ? <span style={{ padding: '4px 8px', background: '#f0f0f0', borderRadius: '4px', fontSize: '12px' }}>{categories.find(p => p.id === c.parent_id)?.name}</span> : <span style={{ color: '#999', fontSize: '12px' }}>Gốc</span>}
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  <button onClick={() => handleDelete(c.id)} className="btn-filled-green" style={{ background: '#e74c3c', border: 'none', fontSize: '12px', padding: '6px 12px' }}>Xóa</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
};

export default AdminCategories;
