// client/src/pages/DiscoverPage.js
import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UserPlus } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });

const fetchDiscoverUsers = () => api.get('/users/discover').then(res => res.data);
const sendFriendRequest = (receiverId) => api.post(`/friends/request/${receiverId}`);

const DiscoverPage = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const { data: users, isLoading } = useQuery({ queryKey: ['discoverUsers'], queryFn: fetchDiscoverUsers });

    const mutation = useMutation({
        mutationFn: sendFriendRequest,
        onSuccess: () => {
            // Invalidate and refetch to update the list of discoverable users
            queryClient.invalidateQueries({ queryKey: ['discoverUsers'] });
            queryClient.invalidateQueries({ queryKey: ['sentRequests'] });
            // Redirect to friend requests page
            navigate('/requests');
        },
    });

    if (isLoading) return <div className="page-content">Loading...</div>;

    return (
        <div className="page-content">
            <div className="discover-container">
                <div className="discover-header">
                    <h1 className="discover-title">Discover People</h1>
                    <p className="discover-subtitle">Find new people to connect with and expand your network</p>
                </div>
                
                <div className="discover-content">
                    {users && users.length > 0 ? (
                        <div className="discover-grid">
                            {users.map(user => (
                                <div key={user._id} className="discover-user-card">
                                    <div className="discover-user-avatar">
                                        {user.username.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="discover-user-info">
                                        <h3 className="discover-user-name">{user.fullName}</h3>
                                        <p className="discover-user-username">@{user.username}</p>
                                        {user.bio && (
                                            <p className="discover-user-bio">{user.bio}</p>
                                        )}
                                    </div>
                                    <div className="discover-user-actions">
                                        <button 
                                            className="discover-send-request-btn" 
                                            onClick={() => mutation.mutate(user._id)}
                                            disabled={mutation.isLoading}
                                        >
                                            <UserPlus size={18} />
                                            {mutation.isLoading ? 'Sending...' : 'Send Request'}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="discover-empty-state">
                            <UserPlus size={64} className="discover-empty-icon" />
                            <h2>No New People to Discover</h2>
                            <p>You've already connected with everyone available, or check back later for new users!</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DiscoverPage;