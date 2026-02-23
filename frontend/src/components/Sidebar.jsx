import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Home, List, PlusCircle, Target, LogOut, MessageSquare } from 'lucide-react';

const Sidebar = () => {
    const { logout, user } = useAuth();

    return (
        <div className="sidebar">
            <div className="sidebar-logo">CalorieTracker</div>
            <div style={{ marginBottom: '24px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Welcome, <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user?.name || 'User'}</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
                <NavLink to="/" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <Home size={18} /> Dashboard
                </NavLink>
                <NavLink to="/add-meal" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <PlusCircle size={18} /> Log Meal
                </NavLink>
                <NavLink to="/history" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <List size={18} /> Meal History
                </NavLink>
                <NavLink to="/goals" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
                    <Target size={18} /> Goals
                </NavLink>
            </div>

            <button
                onClick={logout}
                style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', textAlign: 'left', padding: '12px', display: 'flex', alignItems: 'center', gap: '12px', borderRadius: '8px', transition: 'background 0.2s', marginTop: 'auto' }}
                onMouseOver={e => e.currentTarget.style.background = 'rgba(255, 71, 87, 0.1)'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
            >
                <LogOut size={18} /> Logout
            </button>
        </div>
    );
};

export default Sidebar;
