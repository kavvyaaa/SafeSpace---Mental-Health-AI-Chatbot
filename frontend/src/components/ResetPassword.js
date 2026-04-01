import React, { useState } from 'react';

const ResetPassword = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // If URL includes a token, this is a token-based reset
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');
    if (token) {
      if (!newPassword || !confirmPassword) {
        alert('Enter and confirm your new password');
        return;
      }
      if (newPassword !== confirmPassword) {
        alert('Passwords do not match');
        return;
      }
      setLoading(true);
      try {
        const res = await fetch('http://localhost:5000/auth/reset_with_token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, new_password: newPassword })
        });
        const data = await res.json();
        if (data.message) {
          alert('Password updated. You can login now.');
        } else {
          alert(data.error || 'Failed to reset password');
        }
      } catch (err) {
        console.error('Reset error:', err);
        alert('Server error');
      } finally {
        setLoading(false);
      }
      return;
    }

    // Otherwise, request login and reset links via email
    if (!email) {
      alert('Enter your email to receive the links');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:5000/auth/request_link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (data.message) {
        alert('Email sent. Check your inbox for login and reset links.');
      } else {
        alert(data.error || 'Failed to send email');
      }
    } catch (err) {
      console.error('Request link error:', err);
      alert('Server error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login or Reset via Email</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <input
          type="password"
          placeholder="Confirm Password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
        <button onClick={handleSubmit} disabled={loading}>{loading ? 'Working...' : 'Send Link / Reset'}</button>
      </div>
    </div>
  );
};

export default ResetPassword;


