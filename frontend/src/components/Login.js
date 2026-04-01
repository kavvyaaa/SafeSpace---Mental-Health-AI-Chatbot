import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles.css';
import { GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, sendSignInLinkToEmail } from 'firebase/auth';
import { auth } from '../firebase';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch('http://localhost:5000/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();
      console.log('Login Response:', data); // DEBUG LOG

      if (data.message) {
        if (typeof onLogin === 'function') {
          onLogin(email); // optional, only if provided
        }
        localStorage.setItem('safespace_user_email', email);
        navigate('/chat');
      } else {
        alert(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert('Server error. Try again later.');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      // Add error handling for popup blocked
      provider.addScope('email');
      provider.addScope('profile');
      
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      if (user?.email) {
        localStorage.setItem('safespace_user_email', user.email);
        navigate('/chat');
      }
    } catch (error) {
      console.error('Google login error:', error);
      
      // Handle specific error cases
      if (error.code === 'auth/popup-closed-by-user') {
        // User closed the popup, don't show error
        return;
      } else if (error.code === 'auth/popup-blocked') {
        alert('Popup was blocked. Please allow popups for this site and try again.');
      } else {
        alert(error?.message || 'Google Sign-In failed. Please try again.');
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <h1>🌙SafeSpace</h1>
        <p>For the soft hearts & tired minds.</p>
      </div>

      <div className="login-box">
        <h2>Login</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="password-field">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <span
            className="toggle-visibility"
            role="button"
            tabIndex={0}
            aria-label="Toggle password visibility"
            onClick={() => setShowPassword((v) => !v)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setShowPassword((v) => !v); }}
          >
            <svg width="20" height="20" aria-hidden="true">
              <use href={showPassword ? '#icon-eye-off' : '#icon-eye'} />
            </svg>
          </span>
        </div>
        <div className="btn-group">
          <button onClick={handleLogin}>Login</button>
          <button 
            className="google-btn" 
            onClick={handleGoogleLogin}
            disabled={!process.env.REACT_APP_FIREBASE_API_KEY}
            title={!process.env.REACT_APP_FIREBASE_API_KEY ? "Google Sign-In requires Firebase configuration" : ""}
          >
            <svg width="20" height="20" aria-hidden="true">
              <use href="#icon-google" />
            </svg>
            Continue with Google
          </button>
        </div>
        <p className="auth-switch" style={{marginTop: '8px'}}>
          <span
            className="signup-text"
            onClick={async () => {
              if (!email) {
                alert('Enter your email above to receive a login and reset link.');
                return;
              }
              try {
                const actionCodeSettings = {
                  url: `${window.location.origin}/magic`,
                  handleCodeInApp: true
                };
                await sendSignInLinkToEmail(auth, email, actionCodeSettings);
                localStorage.setItem('emailForSignIn', email);
                await sendPasswordResetEmail(auth, email);
                alert('Email sent. Check your inbox for SafeKey Links.');
              } catch (err) {
                console.error('Firebase email link error:', err);
                alert(err?.message || 'Failed to send links');
              }
            }}
          >
            Forgot password?
          </span>
        </p>
        <p className="auth-switch">
          Don't have an account?{' '}
          <span className="signup-text" onClick={() => navigate('/signup')}>Sign up</span>
        </p>
      </div>
    </div>
  );
};

export default Login;
