// client/src/App.js
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import AuthPage from './pages/AuthPage';
import HomePage from './pages/HomePage';
import DiscoverPage from './pages/DiscoverPage';
import FriendRequestPage from './pages/FriendRequestPage';
import ProfilePage from './pages/ProfilePage';
import Layout from './components/Layout';
import './App.css';

function App() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>; // Or a proper loading spinner
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <AuthPage /> : <Navigate to="/" />} />
      <Route element={user ? <Layout /> : <Navigate to="/login" />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/requests" element={<FriendRequestPage />} />
        <Route path="/profile/:userId" element={<ProfilePage />} />
      </Route>
      {/* Redirect any other path to home if logged in, or login if not */}
      <Route path="*" element={<Navigate to={user ? "/" : "/login"} />} />
    </Routes>
  );
}

export default App;