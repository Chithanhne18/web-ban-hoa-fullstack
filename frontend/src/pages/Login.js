import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { ModalContext } from '../contexts/ModalContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const { showAlert } = useContext(ModalContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.setItem('token', res.data.token);
      navigate('/');
    } catch (error) {
      if (error.response && error.response.data && error.response.data.message) {
        await showAlert('Đăng nhập thất bại: ' + error.response.data.message);
      } else {
        await showAlert('Đăng nhập thất bại: Sai email hoặc mật khẩu');
      }
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '80vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card" style={{ display: 'flex', maxWidth: '900px', width: '100%', padding: 0, overflow: 'hidden', boxShadow: 'var(--shadow-md)' }}>
        
        {/* Left Side: Image */}
        <div className="auth-image-side" style={{ flex: 1, background: `url('https://images.unsplash.com/photo-1457089328109-e5d9f4f15f0a?q=80&w=1000') center/cover no-repeat` }}>
          <img src="https://images.unsplash.com/photo-1563241527-3004b7be0ffd?q=80&w=1000" alt="Flower Login" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        </div>

        {/* Right Side: Form */}
        <div style={{ flex: 1, padding: '50px 40px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 style={{ color: 'var(--primary-green)', fontSize: '32px', marginBottom: '10px' }}>Chào Mừng Trở Lại!</h2>
            <p style={{ color: 'var(--text-light)' }}>Vui lòng đăng nhập để tiếp tục mua sắm hoa tươi.</p>
          </div>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Email</label>
              <input type="email" placeholder="Nhập email của bạn" value={email} onChange={e => setEmail(e.target.value)} required style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--border-color)', borderRadius: '8px', outline: 'none', backgroundColor: 'transparent', color: 'inherit', boxSizing: 'border-box' }} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '8px', fontWeight: '500' }}>Mật khẩu</label>
              <input type="password" placeholder="Nhập mật khẩu" value={password} onChange={e => setPassword(e.target.value)} required style={{ width: '100%', padding: '12px 15px', border: '1px solid var(--border-color)', borderRadius: '8px', outline: 'none', backgroundColor: 'transparent', color: 'inherit', boxSizing: 'border-box' }} />
            </div>
            <div style={{ textAlign: 'right' }}>
              <a href="/forgot-password" style={{ fontSize: '14px', color: 'var(--primary-green)' }}>Quên mật khẩu?</a>
            </div>
            <button type="submit" className="btn" style={{ padding: '14px', fontSize: '16px', borderRadius: '8px', marginTop: '10px' }}>Đăng Nhập</button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '30px', color: 'var(--text-light)', fontSize: '14px' }}>
            Chưa có tài khoản? <a href="/register" style={{ color: 'var(--primary-green)', fontWeight: 'bold' }}>Đăng ký ngay</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
