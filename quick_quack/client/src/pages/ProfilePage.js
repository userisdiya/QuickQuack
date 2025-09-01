// client/src/pages/ProfilePage.js
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import { Edit, Save, X, User, Mail, AtSign, MessageSquare } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });

const fetchUser = (userId) => api.get(`/users/${userId}`).then(res => res.data);

const updateProfile = (data) => api.put('/users/profile', data).then(res => res.data);

const ProfilePage = () => {
    const { userId } = useParams();
    const { user: currentUser } = useAuth();
    const queryClient = useQueryClient();
    
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        fullName: '',
        username: '',
        email: '',
        bio: ''
    });
    const [errors, setErrors] = useState('');
    
    const { data: profileUser, isLoading } = useQuery({ 
        queryKey: ['userProfile', userId], 
        queryFn: () => fetchUser(userId),
        onSuccess: (data) => {
            if (currentUser._id === data._id) {
                setFormData({
                    fullName: data.fullName || '',
                    username: data.username || '',
                    email: data.email || '',
                    bio: data.bio || ''
                });
            }
        }
    });
    
    const updateMutation = useMutation({
        mutationFn: updateProfile,
        onSuccess: (updatedUser) => {
            queryClient.setQueryData(['userProfile', userId], updatedUser);
            queryClient.invalidateQueries(['user']); // Update auth context
            setIsEditing(false);
            setErrors('');
        },
        onError: (error) => {
            setErrors(error.response?.data?.message || 'Failed to update profile');
        }
    });
    
    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };
    
    const handleEditClick = () => {
        setIsEditing(true);
        setErrors('');
        // Initialize form with current values
        setFormData({
            fullName: profileUser.fullName || '',
            username: profileUser.username || '',
            email: profileUser.email || '',
            bio: profileUser.bio || ''
        });
    };
    
    const clearField = (fieldName) => {
        setFormData({
            ...formData,
            [fieldName]: ''
        });
    };
    
    const handleCancelEdit = () => {
        setIsEditing(false);
        setErrors('');
        // Reset form data
        setFormData({
            fullName: profileUser.fullName || '',
            username: profileUser.username || '',
            email: profileUser.email || '',
            bio: profileUser.bio || ''
        });
    };
    
    const handleSaveProfile = (e) => {
        e.preventDefault();
        setErrors('');
        
        // Prepare data with fallback to current values for blank fields
        const updateData = {
            fullName: formData.fullName.trim() || profileUser.fullName,
            username: formData.username.trim() || profileUser.username,
            email: formData.email.trim() || profileUser.email,
            bio: formData.bio.trim() // Bio can be empty, so no fallback needed
        };
        
        // Basic validation - these should never be empty after fallback
        if (!updateData.fullName) {
            setErrors('Full name cannot be empty');
            return;
        }
        if (!updateData.username) {
            setErrors('Username cannot be empty');
            return;
        }
        if (!updateData.email) {
            setErrors('Email cannot be empty');
            return;
        }
        
        // Email format validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(updateData.email)) {
            setErrors('Please enter a valid email address');
            return;
        }
        
        updateMutation.mutate(updateData);
    };

    if (isLoading) return <div className="page-content">Loading profile...</div>;
    if (!profileUser) return <div className="page-content">User not found.</div>;

    const isOwnProfile = currentUser._id === profileUser._id;

    return (
        <div className="page-content">
            <div className="profile-container">
                {/* Main Profile Section */}
                <div className="profile-main">
                    {errors && <div className="auth-error">{errors}</div>}
                    
                    {!isEditing ? (
                        // View Mode
                        <>
                            <div className="profile-cover">
                                <div className="profile-avatar-section">
                                    <div className="profile-avatar">
                                        {profileUser.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="profile-name-section">
                                        <h1>{profileUser.fullName}</h1>
                                        <div className="profile-username">
                                            <AtSign size={18} /> @{profileUser.username}
                                        </div>
                                    </div>
                                </div>
                                {isOwnProfile && (
                                    <button className="edit-profile-btn" onClick={handleEditClick}>
                                        <Edit size={16} /> Edit Profile
                                    </button>
                                )}
                            </div>
                            
                            <div className="profile-content">
                                <div className="profile-details">
                                    <div className="profile-detail-item">
                                        <div className="profile-detail-icon">
                                            <Mail size={18} />
                                        </div>
                                        <div className="profile-detail-content">
                                            <h4>Email</h4>
                                            <p>{profileUser.email}</p>
                                        </div>
                                    </div>
                                    
                                    {profileUser.bio && (
                                        <div className="profile-bio">
                                            <h4>About</h4>
                                            <p>{profileUser.bio}</p>
                                        </div>
                                    )}
                                </div>
                                
                                <div className="profile-stats">
                                    <div className="profile-stat">
                                        <span className="profile-stat-number">{profileUser.friends.length}</span>
                                        <span className="profile-stat-label">Friends</span>
                                    </div>
                                    <div className="profile-stat">
                                        <span className="profile-stat-number">
                                            {new Date(profileUser.createdAt).toLocaleDateString('en-US', { 
                                                month: 'short', 
                                                year: 'numeric' 
                                            })}
                                        </span>
                                        <span className="profile-stat-label">Joined</span>
                                    </div>
                                </div>
                            </div>
                        </>
                    ) : (
                        // Edit Mode
                        <form onSubmit={handleSaveProfile} className="edit-profile-form">
                            <div className="edit-profile-header">
                                <h2>Edit Profile</h2>
                                <div className="edit-profile-actions">
                                    <button type="button" onClick={handleCancelEdit} className="cancel-btn">
                                        <X size={16} /> Cancel
                                    </button>
                                    <button type="submit" className="save-btn" disabled={updateMutation.isLoading}>
                                        <Save size={16} /> 
                                        {updateMutation.isLoading ? 'Saving...' : 'Save'}
                                    </button>
                                </div>
                            </div>
                            
                            <div className="edit-form-content">
                                <div className="profile-avatar-edit">
                                    {formData.username.charAt(0).toUpperCase() || 'U'}
                                </div>
                                
                                <div className="form-fields">
                                    <div className="auth-input-group">
                                        <label>Full Name</label>
                                        <input
                                            type="text"
                                            name="fullName"
                                            value={formData.fullName}
                                            onChange={handleInputChange}
                                            className="auth-input"
                                            placeholder={profileUser.fullName}
                                        />
                                        <small className="field-help">Leave blank to keep current value</small>
                                    </div>
                                    
                                    <div className="auth-input-group">
                                        <label>Username</label>
                                        <input
                                            type="text"
                                            name="username"
                                            value={formData.username}
                                            onChange={handleInputChange}
                                            className="auth-input"
                                            placeholder={profileUser.username}
                                        />
                                        <small className="field-help">Leave blank to keep current value</small>
                                    </div>
                                    
                                    <div className="auth-input-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            name="email"
                                            value={formData.email}
                                            onChange={handleInputChange}
                                            className="auth-input"
                                            placeholder={profileUser.email}
                                        />
                                        <small className="field-help">Leave blank to keep current value</small>
                                    </div>
                                    
                                    <div className="auth-input-group">
                                        <label>Bio</label>
                                        <textarea
                                            name="bio"
                                            value={formData.bio}
                                            onChange={handleInputChange}
                                            className="auth-input bio-textarea"
                                            placeholder="Tell us about yourself..."
                                            maxLength={160}
                                            rows={3}
                                        />
                                        <small className="char-count">
                                            {formData.bio.length}/160 characters
                                        </small>
                                    </div>
                                </div>
                            </div>
                        </form>
                    )}
                </div>

                {/* Friends Sidebar */}
                <div className="friends-sidebar">
                    <div className="friends-header">
                        <h3>
                            <User size={20} /> Friends
                        </h3>
                        <span className="friends-count">{profileUser.friends.length}</span>
                    </div>
                    
                    <div className="friends-list">
                        {profileUser.friends.length > 0 ? (
                            profileUser.friends.map(friend => (
                                <Link to={`/profile/${friend._id}`} key={friend._id} className="friend-item">
                                    <div className="friend-avatar">
                                        {friend.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="friend-info">
                                        <p className="friend-name">{friend.fullName}</p>
                                        <p className="friend-username">@{friend.username}</p>
                                    </div>
                                </Link>
                            ))
                        ) : (
                            <div className="empty-friends-sidebar">
                                <User size={32} className="empty-friends-icon" />
                                <p>No friends yet</p>
                                {isOwnProfile && (
                                    <Link to="/discover" className="discover-btn">
                                        Find Friends
                                    </Link>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;