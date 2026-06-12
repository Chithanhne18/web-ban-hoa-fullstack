import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import { ModalContext } from '../contexts/ModalContext';

const AdminPromotions = () => {
  const [promos, setPromos] = useState([]);
  const [newPromo, setNewPromo] = useState({ name: '', discount_percent: 10, start_date: '', end_date: '' });
  
  const [allProducts, setAllProducts] = useState([]);
  const [occupiedProducts, setOccupiedProducts] = useState([]);
  
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [promoProducts, setPromoProducts] = useState([]);
  const { showAlert } = useContext(ModalContext);

  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchPromos();
    axios.get('http://localhost:5000/api/products').then(res => setAllProducts(res.data)).catch(console.error);
  }, []);

  const fetchPromos = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/promotions');
      setPromos(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/promotions', { ...newPromo, user_id: user.id });
      fetchPromos();
      setNewPromo({ name: '', discount_percent: 10, start_date: '', end_date: '' });
    } catch (error) {
      await showAlert('Lỗi tạo mã giảm giá');
    }
  };

  const toggleStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await axios.put(`http://localhost:5000/api/promotions/${id}/status`, { status: newStatus });
      fetchPromos();
    } catch (error) {
      await showAlert('Lỗi cập nhật');
    }
  };

  const openEditModal = async (promo) => {
    const formatDateTime = (dateStr) => {
      if (!dateStr) return '';
      const d = new Date(dateStr);
      return new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    };
    
    setEditingPromo({
      ...promo,
      start_date: formatDateTime(promo.start_date),
      end_date: formatDateTime(promo.end_date)
    });
    
    setShowEditModal(true);
    try {
      const [promoProdRes, occupiedRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/promotions/${promo.id}/products`),
        axios.get(`http://localhost:5000/api/promotions/active-products?excludePromoId=${promo.id}`)
      ]);
      setPromoProducts(promoProdRes.data);
      setOccupiedProducts(occupiedRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdatePromoInfo = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/promotions/${editingPromo.id}`, editingPromo);
      fetchPromos();
      await showAlert('Cập nhật thông tin thành công!');
    } catch (err) {
      await showAlert('Lỗi cập nhật');
    }
  };

  const toggleProductPromo = async (product, isAdded) => {
    try {
      if (isAdded) {
        await axios.delete(`http://localhost:5000/api/promotions/${editingPromo.id}/products/${product.id}`);
        setPromoProducts(promoProducts.filter(p => p.id !== product.id));
      } else {
        await axios.post(`http://localhost:5000/api/promotions/${editingPromo.id}/products`, { product_id: product.id });
        setPromoProducts([...promoProducts, product]);
      }
    } catch (err) {
      await showAlert('Lỗi cập nhật sản phẩm');
    }
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Quản Lý Mã Giảm Giá</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Tạo và quản lý các chiến dịch khuyến mãi</p>
      </div>

      <div style={{ background: 'white', padding: '30px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <h3 style={{ margin: '0 0 20px 0', color: 'var(--primary-green)' }}>Tạo Mã Mới</h3>
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '15px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: '150px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Mã CODE</label>
            <input required type="text" placeholder="VD: TET2026" value={newPromo.name} onChange={e => setNewPromo({...newPromo, name: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ width: '100px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>% Giảm</label>
            <input required type="number" min="1" max="100" placeholder="%" value={newPromo.discount_percent} onChange={e => setNewPromo({...newPromo, discount_percent: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Bắt Đầu</label>
            <input required type="datetime-local" value={newPromo.start_date} onChange={e => setNewPromo({...newPromo, start_date: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ flex: 1, minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Kết Thúc</label>
            <input required type="datetime-local" value={newPromo.end_date} onChange={e => setNewPromo({...newPromo, end_date: e.target.value})} style={{ width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
          </div>
          <button type="submit" className="btn-filled-green" style={{ padding: '12px 30px', fontSize: '16px' }}>Tạo Mã</button>
        </form>
      </div>

      <div style={{ background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Mã CODE</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>% Giảm</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'left', color: 'var(--text-light)' }}>Thời hạn</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Trạng thái</th>
              <th style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center', color: 'var(--text-light)' }}>Hành động</th>
            </tr>
          </thead>
          <tbody>
            {promos.map(p => (
              <tr key={p.id} style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = '#f9f9f9'} onMouseOut={e => e.currentTarget.style.background = 'white'}>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', fontWeight: 'bold' }}>{p.name}</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', color: '#588b56', fontWeight: 'bold' }}>{Math.round(Number(p.discount_percent))}%</td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea' }}>
                  {new Date(p.start_date).toLocaleDateString('vi-VN')} - {new Date(p.end_date).toLocaleDateString('vi-VN')}
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  <span style={{ 
                    background: p.status === 'ACTIVE' ? '#e8f5e9' : '#ffebee',
                    color: p.status === 'ACTIVE' ? '#2e7d32' : '#c62828',
                    padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'
                  }}>
                    {p.status}
                  </span>
                </td>
                <td style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', textAlign: 'center' }}>
                  <button onClick={() => openEditModal(p)} className="btn-outline" style={{ border: '1px solid #3498db', color: '#3498db', background: 'transparent', fontSize: '12px', padding: '6px 12px', marginRight: '5px', borderRadius: '20px', cursor: 'pointer' }}>
                    Sửa
                  </button>
                  <button onClick={() => toggleStatus(p.id, p.status)} className="btn-filled-green" style={{ background: p.status === 'ACTIVE' ? '#e74c3c' : '#588b56', border: 'none', fontSize: '12px', padding: '6px 12px' }}>
                    {p.status === 'ACTIVE' ? 'Khóa' : 'Mở khóa'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showEditModal && editingPromo && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
          <div style={{ background: 'white', padding: '30px', borderRadius: '12px', width: '800px', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <h3 style={{ marginTop: 0, color: 'var(--primary-green)', borderBottom: '1px solid #eaeaea', paddingBottom: '15px' }}>Chỉnh sửa: {editingPromo.name}</h3>
            
            <div style={{ overflowY: 'auto', paddingRight: '10px' }}>
              <form onSubmit={handleUpdatePromoInfo} style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '30px', background: '#f9f9f9', padding: '15px', borderRadius: '8px' }}>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Mã CODE</label>
                  <input required type="text" value={editingPromo.name} onChange={e => setEditingPromo({...editingPromo, name: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ width: '80px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>% Giảm</label>
                  <input required type="number" min="1" max="100" value={editingPromo.discount_percent} onChange={e => setEditingPromo({...editingPromo, discount_percent: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Bắt Đầu</label>
                  <input required type="datetime-local" value={editingPromo.start_date} onChange={e => setEditingPromo({...editingPromo, start_date: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ flex: 1, minWidth: '150px' }}>
                  <label style={{ display: 'block', marginBottom: '5px', fontSize: '14px', fontWeight: '500' }}>Kết Thúc</label>
                  <input required type="datetime-local" value={editingPromo.end_date} onChange={e => setEditingPromo({...editingPromo, end_date: e.target.value})} style={{ width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '6px', boxSizing: 'border-box' }} />
                </div>
                <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end' }}>
                  <button type="submit" className="btn-filled-green" style={{ padding: '8px 20px', fontSize: '14px' }}>Lưu Thông Tin</button>
                </div>
              </form>

              <div style={{ marginBottom: '20px' }}>
                <h4 style={{ margin: '0 0 10px 0', color: 'var(--primary-green)' }}>Hoa Đang Áp Dụng Khuyến Mãi Này</h4>
                {promoProducts.length === 0 ? (
                  <div style={{ padding: '15px', background: '#fff3cd', color: '#856404', borderRadius: '6px', fontSize: '14px', border: '1px solid #ffeeba' }}>
                    Chưa có loài hoa nào được chọn. Mã này hiện sẽ áp dụng giảm giá cho toàn bộ đơn hàng!
                  </div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    {promoProducts.map(prod => (
                      <div key={prod.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', border: '1px solid var(--primary-green)', borderRadius: '6px', background: '#f0fcf0' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={prod.image_url && prod.image_url.startsWith('http') ? prod.image_url : (prod.image_url ? '/' + prod.image_url : '/default-flower.jpg')} alt={prod.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                          <div>
                            <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{prod.name}</div>
                            <div style={{ color: 'var(--primary-green)', fontSize: '13px' }}>{Number(prod.price).toLocaleString('vi-VN')} đ</div>
                          </div>
                        </div>
                        <button onClick={() => toggleProductPromo(prod, true)} className="btn-filled-green" style={{ background: '#e74c3c', padding: '6px 12px', fontSize: '12px', borderRadius: '20px' }}>
                          Gỡ Bỏ
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <h4 style={{ margin: '0 0 10px 0', color: 'var(--text-dark)' }}>Thêm Hoa Vào Khuyến Mãi</h4>
                <p style={{ color: 'var(--text-light)', fontSize: '13px', margin: '0 0 15px 0' }}>
                  (Những hoa đã nằm trong đợt giảm giá khác sẽ không hiển thị ở đây)
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  {allProducts
                    .filter(prod => !occupiedProducts.includes(prod.id) && !promoProducts.some(p => p.id === prod.id))
                    .map(prod => (
                      <div key={prod.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px', border: '1px solid #eaeaea', borderRadius: '6px', background: 'white' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <img src={prod.image_url && prod.image_url.startsWith('http') ? prod.image_url : (prod.image_url ? '/' + prod.image_url : '/default-flower.jpg')} alt={prod.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                          <div>
                            <div style={{ fontWeight: '500', fontSize: '14px' }}>{prod.name}</div>
                            <div style={{ color: 'var(--primary-green)', fontSize: '13px' }}>{Number(prod.price).toLocaleString('vi-VN')} đ</div>
                          </div>
                        </div>
                        <button onClick={() => toggleProductPromo(prod, false)} className="btn-outline-green" style={{ padding: '6px 12px', fontSize: '12px', borderRadius: '20px' }}>
                          Thêm Vào
                        </button>
                      </div>
                    ))
                  }
                  {allProducts.filter(prod => !occupiedProducts.includes(prod.id) && !promoProducts.some(p => p.id === prod.id)).length === 0 && (
                    <div style={{ gridColumn: '1 / -1', padding: '20px', textAlign: 'center', color: '#999', background: '#f9f9f9', borderRadius: '8px' }}>
                      Không còn sản phẩm nào khả dụng để thêm.
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid #eaeaea', paddingTop: '15px', marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setShowEditModal(false)} style={{ padding: '10px 30px', borderRadius: '6px', cursor: 'pointer', border: 'none', background: '#e0e0e0', fontWeight: 'bold' }}>Đóng Cửa Sổ</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminPromotions;
