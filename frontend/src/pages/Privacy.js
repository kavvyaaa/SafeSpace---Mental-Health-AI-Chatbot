import React from 'react';
import { useNavigate } from 'react-router-dom';

const Privacy = () => {
  const navigate = useNavigate();
  return (
    <div className="history-container">{/* reuse spacing styles */}
      <h2>Privacy Policy</h2>
      <p>
        Your privacy matters. This policy explains what data we collect and how we use it.
      </p>
      <h3>Information We Collect</h3>
      <ul>
        <li>Account data (email) for authentication.</li>
        <li>App usage data to improve the experience.</li>
      </ul>
      <h3>How We Use Information</h3>
      <ul>
        <li>Authenticate users and secure access.</li>
        <li>Provide and improve features such as chat and history.</li>
      </ul>
      <h3>Data Security</h3>
      <p>
        We use industry-standard measures to protect your data. No method is 100% secure, but we
        strive to keep your information safe.
      </p>
      <h3>Your Choices</h3>
      <ul>
        <li>You can request account deletion by contacting support.</li>
        <li>You can sign out at any time.</li>
      </ul>
      <p>
        If you have questions about this Privacy Policy, contact us via the app support channel.
      </p>
      <button className="back-button" onClick={() => navigate('/signup')}>← Back to Sign Up</button>
    </div>
  );
};

export default Privacy;


