// client/src/pages/FriendRequestPage.js
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { Check, X, UserX } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });

// API functions
const fetchReceived = () => api.get('/friends/requests/received').then(res => res.data);
const fetchSent = () => api.get('/friends/requests/sent').then(res => res.data);
const acceptRequest = (id) => api.post(`/friends/accept/${id}`);
const removeRequest = (id) => api.delete(`/friends/request/${id}`);

const FriendRequestPage = () => {
    const [activeTab, setActiveTab] = useState('received');
    const queryClient = useQueryClient();

    const { data: receivedRequests, isLoading: isLoadingReceived } = useQuery({ queryKey: ['receivedRequests'], queryFn: fetchReceived });
    const { data: sentRequests, isLoading: isLoadingSent } = useQuery({ queryKey: ['sentRequests'], queryFn: fetchSent });

    const acceptMutation = useMutation({
        mutationFn: acceptRequest,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receivedRequests'] });
            queryClient.invalidateQueries({ queryKey: ['friends'] });
        }
    });

    const removeMutation = useMutation({
        mutationFn: removeRequest,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['receivedRequests'] });
            queryClient.invalidateQueries({ queryKey: ['sentRequests'] });
        }
    });

    return (
        <div className="page-content">
            <div className="friend-requests-container">
                <div className="friend-requests-header">
                    <h1 className="friend-requests-title">Friend Requests</h1>
                    <p className="friend-requests-subtitle">Manage your incoming and outgoing friend requests</p>
                </div>
                
                <div className="friend-requests-tabs">
                    <button 
                        onClick={() => setActiveTab('received')} 
                        className={`friend-requests-tab ${activeTab === 'received' ? 'active' : ''}`}
                    >
                        <div className="tab-content">
                            <span>Received</span>
                            <span className="tab-badge">{receivedRequests?.length || 0}</span>
                        </div>
                    </button>
                    <button 
                        onClick={() => setActiveTab('sent')} 
                        className={`friend-requests-tab ${activeTab === 'sent' ? 'active' : ''}`}
                    >
                        <div className="tab-content">
                            <span>Sent</span>
                            <span className="tab-badge">{sentRequests?.length || 0}</span>
                        </div>
                    </button>
                </div>
                
                <div className="friend-requests-content">
                    {activeTab === 'received' && (
                        isLoadingReceived ? (
                            <div className="friend-requests-loading">Loading received requests...</div>
                        ) : (
                            <div className="friend-requests-list">
                                {receivedRequests && receivedRequests.length > 0 ? (
                                    receivedRequests.map(req => (
                                        <div key={req._id} className="friend-request-card received">
                                            <div className="friend-request-avatar">
                                                {req.sender.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="friend-request-info">
                                                <h3 className="friend-request-name">{req.sender.fullName}</h3>
                                                <p className="friend-request-username">@{req.sender.username}</p>
                                                {req.sender.bio && (
                                                    <p className="friend-request-bio">{req.sender.bio}</p>
                                                )}
                                            </div>
                                            <div className="friend-request-actions">
                                                <button 
                                                    onClick={() => acceptMutation.mutate(req._id)} 
                                                    className="friend-request-btn accept"
                                                    disabled={acceptMutation.isLoading}
                                                >
                                                    <Check size={18} />
                                                    Accept
                                                </button>
                                                <button 
                                                    onClick={() => removeMutation.mutate(req._id)} 
                                                    className="friend-request-btn decline"
                                                    disabled={removeMutation.isLoading}
                                                >
                                                    <X size={18} />
                                                    Decline
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="friend-requests-empty-state">
                                        <Check size={64} className="empty-icon" />
                                        <h2>No Pending Requests</h2>
                                        <p>You don't have any pending friend requests right now.</p>
                                    </div>
                                )}
                            </div>
                        )
                    )}

                    {activeTab === 'sent' && (
                        isLoadingSent ? (
                            <div className="friend-requests-loading">Loading sent requests...</div>
                        ) : (
                            <div className="friend-requests-list">
                                {sentRequests && sentRequests.length > 0 ? (
                                    sentRequests.map(req => (
                                        <div key={req._id} className="friend-request-card sent">
                                            <div className="friend-request-avatar">
                                                {req.receiver.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="friend-request-info">
                                                <h3 className="friend-request-name">{req.receiver.fullName}</h3>
                                                <p className="friend-request-username">@{req.receiver.username}</p>
                                                {req.receiver.bio && (
                                                    <p className="friend-request-bio">{req.receiver.bio}</p>
                                                )}
                                                <div className="friend-request-status">
                                                    <span className="status-pending">Pending</span>
                                                </div>
                                            </div>
                                            <div className="friend-request-actions">
                                                <button 
                                                    onClick={() => removeMutation.mutate(req._id)} 
                                                    className="friend-request-btn cancel"
                                                    disabled={removeMutation.isLoading}
                                                >
                                                    <UserX size={18} />
                                                    Cancel Request
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="friend-requests-empty-state">
                                        <UserX size={64} className="empty-icon" />
                                        <h2>No Sent Requests</h2>
                                        <p>You haven't sent any friend requests yet.</p>
                                    </div>
                                )}
                            </div>
                        )
                    )}
                </div>
            </div>
        </div>
    );
};

export default FriendRequestPage;