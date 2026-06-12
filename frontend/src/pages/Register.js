import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { showAlert } = useContext(ModalContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/api/auth/register', { name, email, password });
      await showAlert('Đăng ký thành công! Vui lòng đăng nhập.');
      navigate('/login');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        await showAlert('Đăng ký thất bại: ' + error.response.data.message);
      } else {
        await showAlert('Đăng ký thất bại!');
      }
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card" style={{ display: 'flex', maxWidth: '900px', width: '100%', padding: 0, overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
        
        {/* Left Side: Image */}
        <div className="auth-image-side" style={{ flex: 1, background: `url('https://images.unsplash.com/photo-1457089328109-e5d9f4f15f0a?q=80&w=1000') center/cover no-repeat` }}>
          <img src="https://images.unsplash.com/photo-1507290439931-a861b5a38200?q=80&w=1000" alt="Flower Register" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>

        {/* Right Side: Form */}
        <div style={{ flex: 1, padding: '50px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 style={{ color: 'var(--primary-green)', fontSize: '32px', marginBottom: '10px' }}>Tạo Tài Khoản Mới</h2>
            <p style={{ color: 'var(--text-light)' }}>Tham gia cùng chúng tôi để mua sắm và nhận ưu đãi!</p>
          </div>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Họ và tên</label>
              <input type="text" placeholder="Nhập họ và tên" value={name} onChange={e => setName(e.target.value)} required style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--border-color)', borderRadius: '8px', outline: 'none', backgroundColor: 'transparent', color: 'inherit', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email</label>
              <input type="email" placeholder="Nhập email" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--border-color)', borderRadius: '8px', outline: 'none', backgroundColor: 'transparent', color: 'inherit', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Mật khẩu</label>
              <input type="password" placeholder="Tạo mật khẩu" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--border-color)', borderRadius: '8px', outline: 'none', backgroundColor: 'transparent', color: 'inherit', boxSizing: 'border-box' }} />
            </div>
            <button type="submit" className="btn" style={{ padding: '14px', fontSize: '16px', borderRadius: '8px', marginTop: '10px' }}>Đăng Ký</button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '30px', color: 'var(--text-light)', fontSize: '14px' }}>
            Đã có tài khoản? <a href="/login" style={{ color: 'var(--primary-green)', fontWeight: 'bold' }}>Đăng nhập</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
