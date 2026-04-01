import React from 'react';
import { useNavigate } from 'react-router-dom';

function SafeRoom() {
  const navigate = useNavigate();

  const handleBack = () => {
    navigate('/chat');
  };

  return (
    <div className="saferoom-container">
      <h2>🕊️ Welcome to Your Safe Room</h2>
      <p>The world sleeps. So can your thoughts. This is your safe moonlit space.</p>
      <img src="/breathe.gif" alt="Breathe" className="gif" />
      <button className="back-button" onClick={handleBack}>
        Return to Chat
      </button>
      <audio src="/calm-bg.mp3" autoPlay loop />
    </div>
  );
}

export default SafeRoom;
