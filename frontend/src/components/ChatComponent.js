import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ChatComponent = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const user = JSON.parse(localStorage.getItem('user'));
  const sessionId = user ? `user_${user.id}` : 'guest_session';

  useEffect(() => {
    if (isOpen) {
      fetchMessages();
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const fetchMessages = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/chat/${sessionId}`);
      setMessages(res.data);
    } catch (error) {
      console.error('Lỗi lấy tin nhắn:', error);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    try {
      await axios.post('http://localhost:5000/api/chat', {
        sender_id: user ? user.id : null,
        receiver_id: null,
        sender_type: user ? 'CUSTOMER' : 'GUEST',
        message: newMessage,
        session_id: sessionId
      });
      setNewMessage('');
      fetchMessages();
    } catch (error) {
      console.error('Lỗi gửi tin nhắn', error);
    }
  };

  if (!isOpen) {
    return (
      <div 
        onClick={() => setIsOpen(true)}
        style={{ position: 'fixed', bottom: '30px', right: '30px', background: 'var(--primary-green)', color: 'white', width: '60px', height: '60px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.2)', zIndex: 1000 }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path>
        </svg>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', bottom: '30px', right: '30px', width: '300px', height: '400px', background: 'white', borderRadius: '10px', boxShadow: '0 4px 20px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', zIndex: 1000, overflow: 'hidden' }}>
      <div style={{ background: 'var(--primary-green)', color: 'white', padding: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <strong style={{ margin: 0 }}>Hỗ Trợ Trực Tuyến</strong>
        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '16px' }}>✖</button>
      </div>
      <div style={{ flex: 1, padding: '15px', overflowY: 'auto', background: '#f9f9f9', display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {messages.map((m, idx) => (
          <div key={idx} style={{ alignSelf: m.sender_type === 'ADMIN' ? 'flex-start' : 'flex-end', background: m.sender_type === 'ADMIN' ? '#e1e1e1' : '#dcf8c6', padding: '8px 12px', borderRadius: '15px', maxWidth: '80%', color: 'black' }}>
            {m.message}
          </div>
        ))}
      </div>
      <form onSubmit={sendMessage} style={{ display: 'flex', padding: '10px', background: 'white', borderTop: '1px solid #ddd' }}>
        <input type="text" value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Nhập tin nhắn..." style={{ flex: 1, padding: '8px', border: '1px solid #ccc', borderRadius: '20px', outline: 'none', color: 'black', backgroundColor: 'white' }} />
        <button type="submit" style={{ background: 'var(--primary-green)', color: 'white', border: 'none', borderRadius: '50%', width: '35px', height: '35px', marginLeft: '10px', cursor: 'pointer' }}>➤</button>
      </form>
    </div>
  );
};

export default ChatComponent;
