import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import Chat from './components/Chat';
import SafeRoom from './components/SafeRoom';
import ChatHistory from './components/ChatHistory';
import Header from './components/Header';
import ResetPassword from './components/ResetPassword';
import MagicLogin from './components/MagicLogin';
import { ThemeProvider } from './contexts/ThemeContext';
import { auth } from './firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import Terms from './pages/Terms';
import Privacy from './pages/Privacy';

function AppWrapper() {
  const [userEmail, setUserEmail] = useState('');
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.email) {
        setUserEmail(user.email);
      } else {
        const cached = localStorage.getItem('safespace_user_email') || '';
        setUserEmail(cached);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await signOut(auth);
    setUserEmail('');
  };

  // Show header on chat only; hide on history and saferoom
  const showHeader = userEmail && ['/chat'].includes(location.pathname);

  return (
    <>
      {showHeader && <Header handleSignOut={handleSignOut} />}

      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/reset" element={<ResetPassword />} />
        <Route
          path="/chat"
          element={userEmail ? <Chat userEmail={userEmail} handleSignOut={handleSignOut} /> : <Navigate to="/" />}
        />
        <Route
          path="/magic"
          element={<MagicLogin />}
        />
        <Route
          path="/saferoom"
          element={userEmail ? <SafeRoom /> : <Navigate to="/" />}
        />
        <Route
          path="/history"
          element={userEmail ? <ChatHistory userEmail={userEmail} /> : <Navigate to="/" />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <ThemeProvider>
      <Router>
        <AppWrapper />
      </Router>
    </ThemeProvider>
  );
}

export default App;
