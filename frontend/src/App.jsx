// src/App.jsx
import React, { useState, useEffect } from 'react';
import { authAPI, venuesAPI } from './api';

// We will import these from their new homes
import LoadingSpinner from './components/common/LoadingSpinner';
import LoginForm from './components/auth/LoginForm';
import AuthSelector from './components/auth/AuthSelector';
import AdminDashboard from './pages/AdminDashboard';
import OwnerDashboard from './pages/OwnerDashboard';
import MapExplorer from './pages/MapExplorer';
import 'leaflet/dist/leaflet.css';

export default function KenyaCocktailMap() {
  const [currentRole, setCurrentRole] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showLogin, setShowLogin] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const profileResponse = await authAPI.getProfile();
          setUser(profileResponse.data);
          const role = profileResponse.data.profile?.role || 'guest';
          setCurrentRole(role);
        } catch (err) {
          console.error('Auth check failed:', err);
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    const role = userData.profile?.role || 'guest';
    setCurrentRole(role);
    setShowLogin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setCurrentRole(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <LoadingSpinner size={48} className="text-amber-500 mx-auto mb-4" />
          <p className="text-slate-400">Loading CocktailKe...</p>
        </div>
      </div>
    );
  }

  if (showLogin) {
    return <LoginForm onLogin={handleLogin} onBack={() => setShowLogin(false)} />;
  }

  if (!currentRole) {
    return <AuthSelector onSelectRole={(role) => {
      if (role === 'guest') {
        setCurrentRole('guest');
      } else {
        setShowLogin(true);
      }
    }} />;
  }

  if (currentRole === 'admin') {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  if (currentRole === 'owner') {
    return <OwnerDashboard user={user} onLogout={handleLogout} />;
  }

  return (
    <MapExplorer 
      onLoginReq={() => setShowLogin(true)}
      onCheckIn={() => {
        venuesAPI.getAll().then(() => {
          console.log('Venues refreshed after check-in');
        });
      }}
    />
  );
}