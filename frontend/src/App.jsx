import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import MealLogger from './pages/MealLogger';
import MealHistory from './pages/MealHistory';
import GoalSettings from './pages/GoalSettings';
import ChatInterface from './components/ChatInterface';
import './styles/global.css';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useAuth();
  if (loading) return <div>Loading...</div>;
  if (!token) return <Navigate to="/auth" />;
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-content">
        {children}
      </div>
      <ChatInterface />
    </div>
  );
};

// Main App Component
const App = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/add-meal" element={<ProtectedRoute><MealLogger /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><MealHistory /></ProtectedRoute>} />
          <Route path="/goals" element={<ProtectedRoute><GoalSettings /></ProtectedRoute>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
