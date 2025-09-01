// client/src/pages/HomePage.js
import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import ChatWindow from '../components/ChatWindow';
import { useAuth } from '../contexts/AuthContext';
import { MessageSquareText } from 'lucide-react';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });
const fetchFriends = () => api.get('/users/friends').then(res => res.data);

// Hook to detect mobile screen size
const useIsMobile = () => {
    const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
    
    useEffect(() => {
        const checkIsMobile = () => setIsMobile(window.innerWidth <= 768);
        window.addEventListener('resize', checkIsMobile);
        return () => window.removeEventListener('resize', checkIsMobile);
    }, []);
    
    return isMobile;
};

const ConversationList = ({ friends, onSelectConversation, selectedConversation, onClose, showMobileList }) => {
    const [searchTerm, setSearchTerm] = useState('');
    
    const filteredFriends = friends.filter(friend => 
        friend.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        friend.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return (
        <div className={`conversation-list ${showMobileList ? 'mobile-visible' : ''}`}>
            <div className="conversation-header">
                <input 
                    type="text" 
                    placeholder="Search conversations..." 
                    className="search-bar" 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <div className="conversation-scroll-area">
                {filteredFriends.map(friend => (
                    <div 
                        key={friend._id} 
                        className={`conversation-item ${selectedConversation?._id === friend._id ? 'selected' : ''}`}
                        onClick={() => {
                            onSelectConversation(friend);
                            if (onClose) onClose(); // Close mobile list when conversation is selected
                        }}
                    >
                        <div className="avatar">{friend.username.charAt(0)}</div>
                        <div className="conversation-info">
                            <h4>{friend.fullName}</h4>
                            <p>@{friend.username}</p>
                        </div>
                    </div>
                ))}
                {filteredFriends.length === 0 && searchTerm && (
                    <div className="empty-state" style={{padding: '2rem 1rem'}}>
                        <p>No conversations found for "{searchTerm}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const HomePage = () => {
    const { user } = useAuth();
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [showMobileConversationList, setShowMobileConversationList] = useState(false);
    const isMobile = useIsMobile();
    const { data: friends, isLoading } = useQuery({ queryKey: ['friends'], queryFn: fetchFriends });

    // Handle mobile back navigation
    const handleMobileBack = () => {
        setSelectedConversation(null);
        if (isMobile) {
            setShowMobileConversationList(true);
        }
    };

    // Handle conversation selection
    const handleConversationSelect = (conversation) => {
        setSelectedConversation(conversation);
        if (isMobile) {
            setShowMobileConversationList(false);
        }
    };

    if (isLoading) return <div className="page-content">Loading friends...</div>;

    return (
        <>
            <ConversationList 
                friends={friends || []} 
                onSelectConversation={handleConversationSelect}
                selectedConversation={selectedConversation}
                onClose={() => setShowMobileConversationList(false)}
                showMobileList={isMobile ? showMobileConversationList : true}
            />
            <div className="page-content">
                {selectedConversation ? (
                    <ChatWindow 
                        conversation={selectedConversation} 
                        currentUser={user} 
                        onMobileBack={isMobile ? handleMobileBack : undefined}
                        isMobile={isMobile}
                    />
                ) : (
                    <div className="empty-state">
                        <MessageSquareText className="empty-state-icon" />
                        <h2>Welcome to QuickQuack</h2>
                        <p>Select a conversation to start chatting.</p>
                        {isMobile && friends && friends.length > 0 && (
                            <button 
                                className="action-button" 
                                onClick={() => setShowMobileConversationList(true)}
                                style={{marginTop: '1rem'}}
                            >
                                View Conversations
                            </button>
                        )}
                    </div>
                )}
            </div>
        </>
    );
};

export default HomePage;