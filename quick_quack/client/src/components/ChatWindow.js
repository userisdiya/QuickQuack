// client/src/components/ChatWindow.js
import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Send, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { useSocket } from '../contexts/SocketContext';

const api = axios.create({ baseURL: 'http://localhost:5000/api', withCredentials: true });
const fetchMessages = (friendId) => api.get(`/messages/${friendId}`).then(res => res.data);

const ChatWindow = ({ conversation, currentUser, onMobileBack, isMobile }) => {
    const { socket } = useSocket();
    const [newMessage, setNewMessage] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const queryClient = useQueryClient();
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);

    const { data: messages, isLoading } = useQuery({
        queryKey: ['messages', conversation._id],
        queryFn: () => fetchMessages(conversation._id),
        enabled: !!conversation, // Only run query if a conversation is selected
    });

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    
    useEffect(() => {
        if (!socket) return;
        
        const handleNewMessage = (message) => {
            // Only update if the message belongs to the current conversation
            if (message.sender === conversation._id || message.receiver === conversation._id) {
                queryClient.setQueryData(['messages', conversation._id], (oldData) => {
                    if (!oldData) return [message];
                    // Check if message already exists (to avoid duplicates)
                    const exists = oldData.some(msg => msg._id === message._id);
                    return exists ? oldData : [...oldData, message];
                });
            }
        };

        const handleMessageSent = (message) => {
            // Update the message list with the saved message
            queryClient.setQueryData(['messages', conversation._id], (oldData) => {
                if (!oldData) return [message];
                // Replace the temporary message with the real one
                return oldData.map(msg => 
                    msg.content === message.content && msg.sender === message.sender 
                        ? message 
                        : msg
                );
            });
        };

        const handleUserTyping = ({ userId }) => {
            if (userId === conversation._id) {
                setOtherUserTyping(true);
            }
        };

        const handleUserStoppedTyping = ({ userId }) => {
            if (userId === conversation._id) {
                setOtherUserTyping(false);
            }
        };

        socket.on('new_message', handleNewMessage);
        socket.on('message_sent', handleMessageSent);
        socket.on('user_typing', handleUserTyping);
        socket.on('user_stopped_typing', handleUserStoppedTyping);

        return () => {
            socket.off('new_message', handleNewMessage);
            socket.off('message_sent', handleMessageSent);
            socket.off('user_typing', handleUserTyping);
            socket.off('user_stopped_typing', handleUserStoppedTyping);
        };
    }, [socket, conversation._id, queryClient]);
    
    const handleInputChange = (e) => {
        setNewMessage(e.target.value);
        
        if (socket && !isTyping) {
            setIsTyping(true);
            socket.emit('typing', { receiverId: conversation._id });
        }
        
        // Clear existing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        
        // Set new timeout
        typingTimeoutRef.current = setTimeout(() => {
            if (socket && isTyping) {
                setIsTyping(false);
                socket.emit('stop_typing', { receiverId: conversation._id });
            }
        }, 1000);
    };

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (newMessage.trim() === '' || !socket) return;

        const messageData = {
            senderId: currentUser._id,
            receiverId: conversation._id,
            content: newMessage.trim(),
        };

        // Send message via Socket.io
        socket.emit('send_message', messageData);
        
        // Stop typing indicator
        if (isTyping) {
            setIsTyping(false);
            socket.emit('stop_typing', { receiverId: conversation._id });
        }
        
        // Clear typing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        
        setNewMessage('');
    };

    if (isLoading) return <div>Loading messages...</div>;

    return (
        <div className="chat-window">
            <div className="chat-header">
                {isMobile && onMobileBack && (
                    <button className="mobile-back-btn" onClick={onMobileBack}>
                        <ArrowLeft size={20} />
                    </button>
                )}
                <div className="avatar">{conversation.username.charAt(0)}</div>
                <Link to={`/profile/${conversation._id}`} className="chat-header-link">
                    <h3>{conversation.fullName}</h3>
                </Link>
            </div>
            <div className="message-area" ref={messagesEndRef}>
                {messages?.map((msg) => (
                    <div key={msg._id} className={`message-bubble ${msg.sender === currentUser._id ? 'sent' : 'received'}`}>
                        {msg.content}
                    </div>
                ))}
                {otherUserTyping && (
                    <div className="typing-indicator">
                        <div className="typing-dots">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>
                        <span className="typing-text">{conversation.fullName} is typing...</span>
                    </div>
                )}
            </div>
            <form className="message-input-form" onSubmit={handleSendMessage}>
                <input
                    type="text"
                    className="message-input"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={handleInputChange}
                />
                <button type="submit" className="send-button"><Send size={20} /></button>
            </form>
        </div>
    );
};

export default ChatWindow;