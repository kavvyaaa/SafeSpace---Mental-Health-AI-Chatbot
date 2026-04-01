import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';

const MagicLogin = () => {
  const [status, setStatus] = useState('Validating link...');
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      if (!isSignInWithEmailLink(auth, window.location.href)) {
        setStatus('Invalid sign-in link.');
        return;
      }
      let email = localStorage.getItem('emailForSignIn');
      if (!email) {
        email = window.prompt('Please provide your email for confirmation');
      }
      try {
        const result = await signInWithEmailLink(auth, email, window.location.href);
        localStorage.removeItem('emailForSignIn');
        if (result?.user?.email) {
          localStorage.setItem('safespace_user_email', result.user.email);
        }
        setStatus('Logged in. Redirecting...');
        setTimeout(() => navigate('/chat'), 700);
      } catch (e) {
        console.error('Email link sign-in error:', e);
        setStatus(e?.message || 'Failed to complete sign-in.');
      }
    };
    run();
  }, [navigate]);

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Magic Login</h2>
        <p>{status}</p>
      </div>
    </div>
  );
};

export default MagicLogin;
