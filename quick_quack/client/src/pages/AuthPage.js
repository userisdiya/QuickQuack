import React, { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
// Import icons
import { MessageSquare, Shield, Zap } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });

export default function AuthPage() {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', password: '', email: '', fullName: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { user, isLoading } = useAuth();
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        
        const endpoint = isLogin ? '/auth/login' : '/auth/register';
        try {
            await api.post(endpoint, formData);
            queryClient.invalidateQueries({ queryKey: ['user'] });
            
            // Redirect after successful registration
            if (!isLogin) {
                setIsLogin(true);
                setFormData({ username: '', password: '', email: '', fullName: '' });
                setError('');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'An error occurred');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (isLoading) return <div>Loading...</div>;
    if (user) return <Navigate to="/" />;

    return (
        <div className="auth-container">
            <div className="auth-panel form-panel">
                <div className="auth-form-wrapper">
                    <h1>{isLogin ? 'Welcome Back' : 'Create an Account'}</h1>
                    <p>{isLogin ? 'Sign in to access your account.' : 'Join the conversation.'}</p>
                    {error && <div className="auth-error">{error}</div>}
                    <form onSubmit={handleSubmit}>
                        {!isLogin && (
                            <>
                                <div className="auth-input-group"><label>Full Name</label><input name="fullName" type="text" value={formData.fullName} onChange={handleChange} required className="auth-input" /></div>
                                <div className="auth-input-group"><label>Email</label><input name="email" type="email" value={formData.email} onChange={handleChange} required className="auth-input" /></div>
                            </>
                        )}
                        <div className="auth-input-group"><label>Username</label><input name="username" type="text" value={formData.username} onChange={handleChange} required className="auth-input" /></div>
                        <div className="auth-input-group"><label>Password</label><input name="password" type="password" value={formData.password} onChange={handleChange} required className="auth-input" /></div>
                        <button className="auth-button" type="submit" disabled={loading}>
                            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
                        </button>
                    </form>
                    <div className="auth-toggle-text">
                        <span>{isLogin ? "Don't have an account?" : 'Already have an account?'}</span>
                        <button onClick={() => setIsLogin(!isLogin)}>{isLogin ? 'Sign Up' : 'Sign In'}</button>
                    </div>
                </div>
            </div>
            <div className="auth-panel info-panel">
                 <div className="auth-form-wrapper">
                    <h2>Connect & Chat Instantly</h2>
                    <p>QuickQuack brings people together through secure, real-time messaging.</p>
                    <ul className="info-feature-list">
                        <li><MessageSquare size={28} color="#3B82F6" /><div><h3>Follow System</h3><p>Connect with people and build your network.</p></div></li>
                        <li><Shield size={28} color="#3B82F6" /><div><h3>Privacy Controls</h3><p>You control who can see your information.</p></div></li>
                        <li><Zap size={28} color="#3B82F6" /><div><h3>Real-time Chat</h3><p>Instant messaging with live updates.</p></div></li>
                    </ul>
                 </div>
            </div>
        </div>
    );
}