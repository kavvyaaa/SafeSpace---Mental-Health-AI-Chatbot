import React, { useEffect, useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigate } from 'react-router-dom';

const ChatHistory = ({ userEmail }) => {
  const [chatHistory, setChatHistory] = useState([]);
  const navigate = useNavigate();
  const { theme } = useTheme();

  useEffect(() => {
    if (userEmail) {
      fetch('http://localhost:5000/get_chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: userEmail })
      })
        .then(res => res.json())
        .then(data => {
          if (data.chats) {
            // Sort chats by timestamp (oldest first)
            const sortedChats = data.chats.sort((a, b) => 
              new Date(a.timestamp) - new Date(b.timestamp)
            );
            setChatHistory(sortedChats);
          }
        })
        .catch(error => {
          console.error('Error fetching chat history:', error);
        });
    }
  }, [userEmail]);

  return (
    <div className={`history-container ${theme}`}>
      <h2>💬 Chat History</h2>
      {chatHistory.length === 0 ? (
        <div className="no-history">
          <p>No previous conversations found.</p>
          <p>Start a new chat to see your history here!</p>
        </div>
      ) : (
        <div className="history-list">
          {chatHistory.map((item, index) => (
            <div
              key={index}
              className={`history-message ${item.sender === 'user' ? 'user' : 'bot'}`}
            >
              <div className="history-sender">
                {item.sender === 'user' ? '👤 You' : '🤖 SafeBot'}
              </div>
              <div className="history-text">{item.message}</div>
              <div className="history-time">
                {item.timestamp
                  ? new Date(item.timestamp).toLocaleString()
                  : 'No timestamp'}
              </div>
            </div>
          ))}
        </div>
      )}
      <button className="back-button" onClick={() => navigate('/chat')}>
        ← Back to New Chat
      </button>
    </div>
  );
};

export default ChatHistory;
