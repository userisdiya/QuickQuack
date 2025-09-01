// client/src/components/Sidebar.js
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { MessageSquare, Users, UserPlus, User, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <div className="sidebar">
            <div className="sidebar-nav">
                <NavLink to="/" className={({ isActive }) => `nav-icon ${isActive ? 'active' : ''}`}>
                    <MessageSquare size={24} />
                </NavLink>
                <NavLink to="/discover" className={({ isActive }) => `nav-icon ${isActive ? 'active' : ''}`}>
                    <Users size={24} />
                </NavLink>
                <NavLink to="/requests" className={({ isActive }) => `nav-icon ${isActive ? 'active' : ''}`}>
                    <UserPlus size={24} />
                </NavLink>
                <NavLink to={`/profile/${user._id}`} className={({ isActive }) => `nav-icon ${isActive ? 'active' : ''}`}>
                    <User size={24} />
                </NavLink>
            </div>
            <button onClick={handleLogout} className="nav-icon">
                <LogOut size={24} />
            </button>
        </div>
    );
};

export default Sidebar;