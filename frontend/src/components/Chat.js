import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';

const Chat = ({ userEmail }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { theme } = useTheme();
  const messagesEndRef = useRef(null);

  // Show fresh welcome message on every login/session start
  useEffect(() => {
    // Always start with a fresh welcome message
    const welcome = {
      sender: 'bot',
      text: ' Welcome to SafeSpace. I\'m here to listen - how are you feeling today?',
      isWelcome: true,
      timestamp: new Date().toISOString()
    };
    setMessages([welcome]); // Fresh start - no old chats loaded
  }, [userEmail]); // Reset when user changes

  // Auto scroll to bottom when new messages appear
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    fetch('http://localhost:5000/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: input, email: userEmail })
    })
      .then(res => res.json())
      .then(data => {
        if (data.reply) {
          const botMsg = { sender: 'bot', text: data.reply };
          setMessages(prev => [...prev, botMsg]);
        } else {
          setMessages(prev => [...prev, {
            sender: 'bot',
            text: '⚠️ Something went wrong. Try again later.'
          }]);
        }
      })
      .catch(err => {
        console.error("❌ Chat fetch error:", err);
        setMessages(prev => [...prev, {
          sender: 'bot',
          text: '⚠️ Server error. Please try again later.'
        }]);
      })
      .finally(() => setIsTyping(false));
  };

  const handleClear = () => {
    // Reset to fresh welcome message instead of empty
    const welcome = {
      sender: 'bot',
      text: '🌙 Welcome to SafeSpace. I\'m here to listen - how are you feeling today?',
      isWelcome: true,
      timestamp: new Date().toISOString()
    };
    setMessages([welcome]);
  };

  return (
    <div className={`chat-container ${theme}`}>
      {/* MESSAGES AREA */}
      <div className="messages">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`message ${msg.sender} ${msg.isWelcome ? 'welcome-animate' : ''}`}
          >
            {msg.text}
          </div>
        ))}

        {isTyping && (
          <div className="typing-indicator">
            <span></span><span></span><span></span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* INPUT BOX FIXED AT BOTTOM */}
      <div className="input-area">
        <div className="input-box">
          <input
            type="text"
            placeholder="How are you feeling today?"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
          />
          <button onClick={handleSend}>Send</button>
          <button onClick={handleClear}>🗑️</button>
        </div>
      </div>
    </div>
  );
};

export default Chat;
