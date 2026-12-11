import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import LoginPage from './pages/LoginPage';
import TheatrePage from './pages/TheatrePage';
import BookingsPage from './pages/BookingsPage';
import { socket } from './services/socket';

const STORAGE_KEY = 'cinesync_user';

export default function App() {
  // sessionStorage keeps each browser tab independent for multi-user demos
  const [currentUser, setCurrentUser] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) || ''
  );
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    const onConnect = () => setIsConnected(true);
    const onDisconnect = () => setIsConnected(false);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, []);

  const handleLogin = (username) => {
    sessionStorage.setItem(STORAGE_KEY, username);
    setCurrentUser(username);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setCurrentUser('');
  };

  return (
    <BrowserRouter>
      <Navbar
        user={currentUser}
        isConnected={isConnected}
        onLogout={handleLogout}
      />

      <Routes>
        <Route
          path="/"
          element={
            currentUser ? (
              <Navigate to="/theatre" replace />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/theatre"
          element={
            currentUser ? (
              <TheatrePage currentUser={currentUser} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/bookings"
          element={
            currentUser ? (
              <BookingsPage currentUser={currentUser} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
