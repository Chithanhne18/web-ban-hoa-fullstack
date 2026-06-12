import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { ModalContext } from '../contexts/ModalContext';

const Account = () => {
  const user = JSON.parse(localStorage.getItem('user'));
  const [profile, setProfile] = useState({ name: '', phone: '', address: '' });
  const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '' });
  const [addresses, setAddresses] = useState([]);
  const [newAddress, setNewAddress] = useState({ receiver_name: '', phone: '', province: '', district: '', ward: '', street_address: '', is_default: false });
  const [activeTab, setActiveTab] = useState('profile');
  const [showAddAddress, setShowAddAddress] = useState(false);
  const { showAlert, showConfirm } = useContext(ModalContext);

  useEffect(() => {
    if (user) {
      axios.get(`http://localhost:5000/api/users/${user.id}`).then(res => setProfile(res.data)).catch(console.error);
      fetchAddresses();
    }
  }, []);

  const fetchAddresses = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/addresses?user_id=${user.id}`);
      setAddresses(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/addresses', { ...newAddress, user_id: user.id });
      setNewAddress({ receiver_name: '', phone: '', province: '', district: '', ward: '', street_address: '', is_default: false });
      setShowAddAddress(false);
      fetchAddresses();
    } catch (err) {
      await showAlert('Lỗi thêm địa chỉ');
    }
  };

  const handleDeleteAddress = async (id) => {
    if(await showConfirm('Bạn có chắc chắn muốn xóa địa chỉ này?')) {
      try {
        await axios.delete(`http://localhost:5000/api/addresses/${id}`);
        fetchAddresses();
      } catch (err) {
        await showAlert('Lỗi xóa địa chỉ');
      }
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`http://localhost:5000/api/users/${user.id}`, profile);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      await showAlert('Cập nhật thông tin thành công!');
      window.location.reload();
    } catch (err) {
      await showAlert('Cập nhật thất bại!');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/users/${user.id}/password`, passwords);
      await showAlert('Đổi mật khẩu thành công!');
      setPasswords({ oldPassword: '', newPassword: '' });
    } catch (err) {
      await showAlert(err.response?.data?.message || 'Lỗi đổi mật khẩu!');
    }
  };

  if (!user) return <div style={{ minHeight: '50vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><h3>Vui lòng đăng nhập để xem thông tin.</h3></div>;

  return (
    <div className="container" style={{ margin: '40px auto', display: 'flex', gap: '30px' }}>
      
      {/* Sidebar Navigation */}
      <div style={{ width: '250px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
          <div style={{ width: '50px', height: '50px', borderRadius: '50%', backgroundColor: 'var(--primary-green)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', fontWeight: 'bold' }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 'bold', fontSize: '16px' }}>{user.name}</div>
            <div style={{ color: 'var(--text-light)', fontSize: '12px' }}>Thành viên Ô LÔ ĐÔ</div>
          </div>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <button onClick={() => setActiveTab('profile')} style={{ textAlign: 'left', padding: '12px 15px', background: activeTab === 'profile' ? '#e8f5e9' : 'transparent', color: activeTab === 'profile' ? 'var(--primary-green)' : 'var(--text-dark)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'profile' ? 'bold' : 'normal', transition: 'all 0.2s' }}>
            👤 Thông tin tài khoản
          </button>
          <button onClick={() => setActiveTab('password')} style={{ textAlign: 'left', padding: '12px 15px', background: activeTab === 'password' ? '#e8f5e9' : 'transparent', color: activeTab === 'password' ? 'var(--primary-green)' : 'var(--text-dark)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'password' ? 'bold' : 'normal', transition: 'all 0.2s' }}>
            🔒 Đổi mật khẩu
          </button>
          <button onClick={() => setActiveTab('address')} style={{ textAlign: 'left', padding: '12px 15px', background: activeTab === 'address' ? '#e8f5e9' : 'transparent', color: activeTab === 'address' ? 'var(--primary-green)' : 'var(--text-dark)', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: activeTab === 'address' ? 'bold' : 'normal', transition: 'all 0.2s' }}>
            📍 Sổ địa chỉ
          </button>
        </nav>
      </div>

      {/* Main Content Area */}
      <div style={{ flex: 1, backgroundColor: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', minHeight: '500px' }}>
        
        {activeTab === 'profile' && (
          <div>
            <h2 style={{ margin: '0 0 20px 0', color: 'var(--primary-green)', fontSize: '24px' }}>Hồ Sơ Của Tôi</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '30px' }}>Quản lý thông tin hồ sơ để bảo mật tài khoản</p>
            
            <form onSubmit={handleUpdateProfile} style={{ maxWidth: '500px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Họ và Tên</label>
                <input type="text" value={profile.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Số Điện Thoại</label>
                <input type="text" value={profile.phone || ''} onChange={e => setProfile({...profile, phone: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email (Không thể thay đổi)</label>
                <input type="email" value={user.email} disabled style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #eee', backgroundColor: '#f9f9f9', color: '#999', boxSizing: 'border-box' }} />
              </div>
              <button type="submit" className="btn-filled-green" style={{ padding: '12px 30px', fontSize: '16px' }}>Lưu Thay Đổi</button>
            </form>
          </div>
        )}

        {activeTab === 'password' && (
          <div>
            <h2 style={{ margin: '0 0 20px 0', color: 'var(--primary-green)', fontSize: '24px' }}>Đổi Mật Khẩu</h2>
            <p style={{ color: 'var(--text-light)', marginBottom: '30px' }}>Để bảo mật tài khoản, vui lòng không chia sẻ mật khẩu cho người khác</p>
            
            <form onSubmit={handleChangePassword} style={{ maxWidth: '500px' }}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Mật Khẩu Hiện Tại</label>
                <input type="password" value={passwords.oldPassword} onChange={e => setPasswords({...passwords, oldPassword: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
              </div>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Mật Khẩu Mới</label>
                <input type="password" value={passwords.newPassword} onChange={e => setPasswords({...passwords, newPassword: e.target.value})} style={{ width: '100%', padding: '12px', borderRadius: '6px', border: '1px solid #ccc', boxSizing: 'border-box' }} required />
              </div>
              <button type="submit" className="btn-filled-green" style={{ padding: '12px 30px', fontSize: '16px' }}>Xác Nhận Đổi Mật Khẩu</button>
            </form>
          </div>
        )}

        {activeTab === 'address' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
              <h2 style={{ margin: 0, color: 'var(--primary-green)', fontSize: '24px' }}>Địa Chỉ Của Tôi</h2>
              <button onClick={() => setShowAddAddress(!showAddAddress)} className="btn-filled-green">
                + Thêm Địa Chỉ Mới
              </button>
            </div>

            {showAddAddress && (
              <div style={{ background: '#f9f9f9', padding: '20px', borderRadius: '8px', marginBottom: '30px', border: '1px solid #eee' }}>
                <h3 style={{ margin: '0 0 15px 0' }}>Thêm Địa Chỉ Mới</h3>
                <form onSubmit={handleAddAddress}>
                  <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                    <div style={{ flex: 1 }}>
                      <input type="text" placeholder="Họ và Tên" required value={newAddress.receiver_name} onChange={e => setNewAddress({...newAddress, receiver_name: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <input type="text" placeholder="Số Điện Thoại" required value={newAddress.phone} onChange={e => setNewAddress({...newAddress, phone: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                    <div style={{ flex: 1 }}>
                      <input type="text" placeholder="Tỉnh / Thành phố" required value={newAddress.province} onChange={e => setNewAddress({...newAddress, province: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <input type="text" placeholder="Quận / Huyện" required value={newAddress.district} onChange={e => setNewAddress({...newAddress, district: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <input type="text" placeholder="Phường / Xã" required value={newAddress.ward} onChange={e => setNewAddress({...newAddress, ward: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                    </div>
                  </div>
                  <div style={{ marginBottom: '15px' }}>
                    <input type="text" placeholder="Địa chỉ cụ thể (Số nhà, Tên đường)" required value={newAddress.street_address} onChange={e => setNewAddress({...newAddress, street_address: e.target.value})} style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc', boxSizing: 'border-box' }} />
                  </div>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                      <input type="checkbox" checked={newAddress.is_default} onChange={e => setNewAddress({...newAddress, is_default: e.target.checked})} />
                      Đặt làm địa chỉ mặc định
                    </label>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                    <button type="button" onClick={() => setShowAddAddress(false)} className="btn-outline-green" style={{ padding: '10px 20px', border: 'none', color: '#666' }}>Trở Lại</button>
                    <button type="submit" className="btn-filled-green" style={{ padding: '10px 30px' }}>Hoàn Thành</button>
                  </div>
                </form>
              </div>
            )}

            {addresses.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>Chưa có địa chỉ nào được lưu.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                {addresses.map(addr => (
                  <div key={addr.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', borderRadius: '8px', border: addr.is_default ? '1px solid var(--primary-green)' : '1px solid #eee', background: addr.is_default ? '#fbfdfb' : 'white' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <span style={{ fontWeight: 'bold', fontSize: '16px' }}>{addr.receiver_name}</span>
                        <span style={{ color: '#ccc' }}>|</span>
                        <span style={{ color: '#666' }}>{addr.phone}</span>
                      </div>
                      <div style={{ color: '#666', marginBottom: '5px' }}>{addr.street_address}</div>
                      <div style={{ color: '#666' }}>{addr.ward}, {addr.district}, {addr.province}</div>
                      {addr.is_default && (
                        <div style={{ display: 'inline-block', marginTop: '10px', padding: '2px 8px', border: '1px solid var(--primary-green)', color: 'var(--primary-green)', fontSize: '12px', borderRadius: '4px' }}>Mặc định</div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                      <button onClick={() => handleDeleteAddress(addr.id)} style={{ background: 'transparent', border: 'none', color: '#e74c3c', cursor: 'pointer', padding: 0, fontWeight: '500' }}>Xóa</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Account;
