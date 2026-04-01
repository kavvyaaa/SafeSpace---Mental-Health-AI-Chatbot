import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import '../styles.css';
import { GoogleAuthProvider, createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { auth } from '../firebase';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      alert('Please fill in all fields');
      return;
    }
    if (!acceptedTerms) {
      alert('Please accept the Terms & Privacy to continue.');
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      alert('Signup successful! You can now log in.');
      navigate('/');
    } catch (error) {
      console.error('Signup error:', error);
      alert(error?.message || 'Signup failed');
    }
  };

  const handleGoogleSignup = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      navigate('/chat');
    } catch (error) {
      console.error('Google signup error:', error);
      alert(error?.message || 'Google Sign-In failed');
    }
  };

  return (
    <div className="login-container">
      <div className="login-header">
        <h1>🌙SafeSpace</h1>
        <p>For the soft hearts & tired minds.</p>
      </div>

      <div className="login-box">
        <h2>Sign Up</h2>
        <input
          type="email"
          placeholder="Enter email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="password-field">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Create password"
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

        <label className="terms-row">
          <input
            type="checkbox"
            className="terms-checkbox"
            checked={acceptedTerms}
            onChange={(e) => setAcceptedTerms(e.target.checked)}
          />
          <span className="terms-text">I agree to the <a href="/terms">Terms</a> & <a href="/privacy">Privacy</a></span>
        </label>

        <div className="btn-group">
          <button onClick={handleSignup}>Sign Up</button>
          <button className="google-btn" onClick={handleGoogleSignup}>
            <svg width="20" height="20" aria-hidden="true">
              <use href="#icon-google" />
            </svg>
            Continue with Google
          </button>
        </div>
        <p className="auth-switch">
          Already have an account?{' '}
          <span className="signup-text" onClick={() => navigate('/')}>Log in</span>
        </p>
      </div>
    </div>
  );
};

export default Signup;
