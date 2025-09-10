// src/components/Chatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { from: 'bot', text: "Hi! I'm your food assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;
    const userMessage = input.trim();
    setMessages(prev => [...prev, { from: 'user', text: userMessage }]);
    setInput('');
    setIsLoading(true);
    try {
      const res = await axios.post('/api/chatbot/chat', { message: userMessage });
      setMessages(prev => [...prev, { from: 'bot', text: res.data.response }]);
    } catch {
      setMessages(prev => [...prev, { from: 'bot', text: "Sorry, I'm having trouble right now. Please try again later." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !isLoading) {
      sendMessage();
    }
  };

  return (
    <div style={{ width: '350px', border: '1px solid #ccc', padding: '10px', borderRadius: '8px', fontFamily: 'Arial, sans-serif', display: 'flex', flexDirection: 'column', height: '400px' }}>
      <h4 style={{ marginTop: 0 }}>Food Ordering Chatbot</h4>
      <div ref={chatContainerRef} style={{ flexGrow: 1, overflowY: 'auto', marginBottom: '10px', paddingRight: '5px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#fafafa' }}>
        {messages.map((msg, idx) => (
          <div key={idx} style={{ textAlign: msg.from === 'user' ? 'right' : 'left', marginBottom: '8px', paddingLeft: '10px', paddingRight: '10px' }}>
            <span style={{ display: 'inline-block', padding: '8px 12px', borderRadius: '15px', background: msg.from === 'user' ? '#4caf50' : '#f1f1f1', color: msg.from === 'user' ? 'white' : 'black', maxWidth: '75%', wordWrap: 'break-word', whiteSpace: 'pre-wrap' }}>
              {msg.text}
            </span>
          </div>
        ))}
      </div>
      <div style={{ display: 'flex' }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isLoading ? "Waiting for response..." : "Type your message..."}
          disabled={isLoading}
          style={{ flexGrow: 1, padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <button onClick={sendMessage} disabled={isLoading || !input.trim()} style={{ marginLeft: '8px', padding: '8px 16px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '4px', cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer' }}>
          {isLoading ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
