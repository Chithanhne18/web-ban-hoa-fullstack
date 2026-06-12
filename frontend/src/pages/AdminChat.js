import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';

const AdminChat = () => {
  const [sessions, setSessions] = useState([]);
  const [currentSession, setCurrentSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [replyText, setReplyText] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    fetchSessions();
  }, []);

  useEffect(() => {
    if (currentSession) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [currentSession]);

  const fetchSessions = async () => {
    const res = await axios.get('http://localhost:5000/api/chat/sessions');
    setSessions(res.data);
  };

  const fetchMessages = async () => {
    if (!currentSession) return;
    const res = await axios.get(`http://localhost:5000/api/chat/${currentSession}`);
    setMessages(res.data);
  };

  const handleReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    await axios.post('http://localhost:5000/api/chat', {
      sender_id: user.id,
      receiver_id: null,
      sender_type: 'ADMIN',
      message: replyText,
      session_id: currentSession
    });
    setReplyText('');
    fetchMessages();
  };

  return (
    <AdminLayout>
      <div style={{ marginBottom: '30px' }}>
        <h2 style={{ color: 'var(--text-dark)', margin: 0, fontSize: '28px' }}>Hỗ Trợ Khách Hàng</h2>
        <p style={{ color: 'var(--text-light)', marginTop: '5px' }}>Trò chuyện và giải đáp thắc mắc trực tuyến</p>
      </div>
      
      <div style={{ display: 'flex', height: '650px', gap: '20px', background: 'white', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
        {/* Danh sách phiên chat */}
        <div style={{ width: '300px', overflowY: 'auto', borderRight: '1px solid #eaeaea', backgroundColor: '#fafafa' }}>
          <h3 style={{ padding: '20px', borderBottom: '1px solid #eaeaea', margin: 0, color: 'var(--text-dark)' }}>Danh sách Chat</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {sessions.filter(s => s.session_id !== `user_${user?.id}`).map((s, idx) => (
              <li 
                key={idx} 
                onClick={() => setCurrentSession(s.session_id)}
                style={{ padding: '15px 20px', borderBottom: '1px solid #eaeaea', cursor: 'pointer', background: currentSession === s.session_id ? '#e8f5e9' : 'transparent', transition: 'background 0.2s', borderLeft: currentSession === s.session_id ? '4px solid var(--primary-green)' : '4px solid transparent', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <strong style={{ color: currentSession === s.session_id ? 'var(--primary-green)' : 'var(--text-dark)' }}>{s.customer_name ? s.customer_name : 'Khách vãng lai'}</strong>
                {parseInt(s.unread_count) > 0 && currentSession !== s.session_id && (
                  <span style={{ background: '#e74c3c', color: 'white', fontSize: '11px', fontWeight: 'bold', padding: '2px 6px', borderRadius: '10px' }}>
                    {s.unread_count}
                  </span>
                )}
              </li>
            ))}
            {sessions.length === 0 && (
              <li style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)' }}>Không có phiên chat nào</li>
            )}
          </ul>
        </div>

        {/* Khung chat chi tiết */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'white' }}>
          {currentSession ? (
            <>
              <div style={{ padding: '20px', borderBottom: '1px solid #eaeaea', display: 'flex', alignItems: 'center' }}>
                <h3 style={{ margin: 0, color: 'var(--primary-green)' }}>Đang Chat: <span style={{ fontWeight: 'normal', color: 'var(--text-dark)', fontSize: '16px' }}>{sessions.find(s => s.session_id === currentSession)?.customer_name || 'Khách vãng lai'}</span></h3>
              </div>
              <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px', backgroundColor: '#fcfcfc' }}>
                {messages.map((m, idx) => (
                  <div key={idx} style={{ alignSelf: m.sender_type === 'ADMIN' ? 'flex-end' : 'flex-start', background: m.sender_type === 'ADMIN' ? 'var(--primary-green)' : '#f0f0f0', color: m.sender_type === 'ADMIN' ? 'white' : 'var(--text-dark)', padding: '12px 18px', borderRadius: '18px', borderBottomRightRadius: m.sender_type === 'ADMIN' ? '4px' : '18px', borderBottomLeftRadius: m.sender_type === 'ADMIN' ? '18px' : '4px', maxWidth: '75%', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                    {m.message}
                  </div>
                ))}
              </div>
              <form onSubmit={handleReply} style={{ display: 'flex', padding: '20px', borderTop: '1px solid #eaeaea', backgroundColor: 'white' }}>
                <input type="text" value={replyText} onChange={e => setReplyText(e.target.value)} placeholder="Nhập câu trả lời của bạn..." style={{ flex: 1, padding: '15px 20px', borderRadius: '30px', border: '1px solid #ccc', outline: 'none', fontSize: '15px', backgroundColor: '#f9f9f9' }} />
                <button type="submit" className="btn-filled-green" style={{ marginLeft: '15px', padding: '0 30px', borderRadius: '30px', fontSize: '15px' }}>Gửi</button>
              </form>
            </>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-light)', flexDirection: 'column' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px', color: '#e0e0e0' }}>💬</div>
              <div style={{ fontSize: '18px' }}>Chọn một phiên chat bên trái để bắt đầu</div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminChat;
