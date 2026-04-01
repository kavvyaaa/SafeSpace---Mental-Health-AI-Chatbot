// components/Header.js
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext'; // Import the theme hook

const Header = ({ handleSignOut }) => {
  const [showResources, setShowResources] = useState(false);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme(); // Access current theme & toggle function

  return (
    <header className="header">
      <div className="header-title">
        <h1>🌙 SafeSpace</h1>
        <p className="tagline">For the soft hearts & tired minds.</p>
      </div>
      <nav>
        <button onClick={() => navigate('/saferoom')}>❤️</button>
        <button onClick={() => navigate('/history')}>📜</button>
        <button onClick={() => setShowResources(!showResources)}>📚</button>
        <button onClick={toggleTheme}>
          {theme === 'light' ? '🌙' : '☀️'}
        </button>
        <button onClick={handleSignOut}>🚪</button>
      </nav>

      {showResources && (
        <div className="resources-box">
          <h4>Mental Health Support</h4>
          <ul>
            <li>
              <a href="https://www.nimh.nih.gov/health/find-help" target="_blank" rel="noopener noreferrer">
                NIMH: Find Help
              </a>
            </li>
            <li>
              <a href="https://www.wannatalkaboutit.com/" target="_blank" rel="noopener noreferrer">
                Wanna Talk About It
              </a>
            </li>
            <li>
              <a href="https://www.mind.org.uk/information-support/" target="_blank" rel="noopener noreferrer">
                Mind.org Support
              </a>
            </li>
            <li><a href="tel:9152987821">📞 iCall Helpline (India)</a></li>
            <li><a href="tel:18005990019">📞 Vandrevala Foundation (India)</a></li>
          </ul>
        </div>
      )}
    </header>
  );
};

export default Header;
