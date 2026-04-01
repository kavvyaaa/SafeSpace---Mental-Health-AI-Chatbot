import React from 'react';
import { useNavigate } from 'react-router-dom';

const Terms = () => {
  const navigate = useNavigate();
  return (
    <div className="history-container">{/* reuse spacing styles */}
      <h2>Terms of Service</h2>
      <p>
        Welcome to SafeSpace. By accessing or using our application, you agree to these Terms of
        Service. Please read them carefully.
      </p>
      <h3>Use of Service</h3>
      <p>
        SafeSpace is intended for wellness support and journaling. It does not replace professional
        medical advice, diagnosis, or treatment.
      </p>
      <h3>User Responsibilities</h3>
      <ul>
        <li>Provide accurate account information.</li>
        <li>Use the service respectfully and lawfully.</li>
        <li>Do not attempt to abuse, disrupt, or reverse-engineer the app.</li>
      </ul>
      <h3>Content</h3>
      <p>
        You are responsible for the content you submit. We may remove content that violates these
        Terms.
      </p>
      <h3>Changes</h3>
      <p>
        We may update these Terms periodically. Continued use means you accept the updated terms.
      </p>
      <p>
        If you have questions about these Terms, contact us via the app support channel.
      </p>
      <button className="back-button" onClick={() => navigate('/signup')}>← Back to Sign Up</button>
    </div>
  );
};

export default Terms;


