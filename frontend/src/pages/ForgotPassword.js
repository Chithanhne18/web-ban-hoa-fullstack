import React, { useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');
    try {
      const res = await axios.post('http://localhost:5000/api/auth/forgot-password', { email });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Lỗi gửi yêu cầu');
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto' }} className="card">
      <h2 style={{ color: 'var(--primary-green)', textAlign: 'center' }}>Quên Mật Khẩu</h2>
      <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
        Nhập email của bạn để nhận liên kết khôi phục mật khẩu.
      </p>
      
      {message && <div style={{ background: '#d4edda', color: '#155724', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{message}</div>}
      {error && <div style={{ background: '#f8d7da', color: '#721c24', padding: '10px', borderRadius: '4px', marginBottom: '15px' }}>{error}</div>}
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px' }}>Email</label>
          <input 
            type="email" 
            required 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} 
          />
        </div>
        <button type="submit" className="btn" style={{ width: '100%', padding: '12px' }}>Gửi Liên Kết Khôi Phục</button>
      </form>
      <div style={{ textAlign: 'center', marginTop: '20px' }}>
        <Link to="/login" style={{ color: 'var(--primary-green)' }}>Quay lại Đăng nhập</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
