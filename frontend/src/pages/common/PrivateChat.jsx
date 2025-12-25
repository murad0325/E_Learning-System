import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getFileUrl } from '../../utils/urlUtils';
import { FiSend, FiUser, FiSearch, FiPlus, FiX } from 'react-icons/fi';

const PrivateChat = () => {
    const { user } = useAuth();
    const [conversations, setConversations] = useState([]);
    const [activeConversation, setActiveConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);
    const [isLoading, setIsLoading] = useState(true);

    // New Chat Modal State
    const [showNewChatModal, setShowNewChatModal] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    // Initialize socket
    useEffect(() => {
        const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
        setSocket(newSocket);
        return () => newSocket.close();
    }, []);

    // Fetch conversations
    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/chat/my-conversations');
            setConversations(res.data.data);
        } catch (error) {
            console.error('Failed to fetch conversations', error);
        } finally {
            setIsLoading(false);
        }
    };

    // Join conversation room
    useEffect(() => {
        if (!socket || !activeConversation) return;

        socket.emit('join_room', activeConversation._id);
        fetchHistory(activeConversation._id);

        const handleReceiveMessage = (message) => {
            if (message.conversation === activeConversation._id) {
                setMessages((prev) => [...prev, message]);
                updateConversationPreview(activeConversation._id, message);
            }
        };

        socket.on('receive_message', handleReceiveMessage);

        return () => {
            socket.off('receive_message', handleReceiveMessage);
        };
    }, [socket, activeConversation]);

    const updateConversationPreview = (convId, message) => {
        setConversations(prev => prev.map(conv => {
            if (conv._id === convId) {
                return { ...conv, lastMessage: message, updatedAt: new Date() };
            }
            return conv;
        }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)));
    };

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchHistory = async (convId) => {
        try {
            const response = await api.get(`/chat/messages/${convId}`);
            setMessages(response.data.data);
        } catch (error) {
            console.error('Failed to load chat history', error);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || !socket || !activeConversation) return;

        const messageData = {
            conversationId: activeConversation._id,
            userId: user._id,
            text: newMessage
        };

        await socket.emit('send_message', messageData);
        setNewMessage('');

        // Optimistic update for preview
        updateConversationPreview(activeConversation._id, {
            ...messageData,
            user: { _id: user._id, name: user.name }, // partial user
            createdAt: new Date().toISOString()
        });
    };

    const getOtherParticipant = (conv) => {
        return conv.participants.find(p => p._id !== user._id) || {};
    };

    // Search Users
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (searchQuery.length > 2) {
                setIsSearching(true);
                try {
                    const res = await api.get(`/users/search?q=${searchQuery}`);
                    setSearchResults(res.data.data);
                } catch (error) {
                    console.error("Search failed", error);
                } finally {
                    setIsSearching(false);
                }
            } else {
                setSearchResults([]);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery]);

    const startNewChat = async (participantId) => {
        try {
            const res = await api.get(`/chat/conversation?type=private&participantId=${participantId}`);
            const newConv = res.data.data;

            // Populate if needed (API might return populated or plain ID - backend logic returns created doc which might not be populated fully)
            // Ideally backend returns populated. Let's assume generic structure or refresh list.

            // Close modal
            setShowNewChatModal(false);
            setSearchQuery('');

            // Check if already in list
            const existing = conversations.find(c => c._id === newConv._id);
            if (existing) {
                setActiveConversation(existing);
            } else {
                // Refresh list to get populated data
                await fetchConversations();
                // Then select
                // Note: state update is async, so we might need to find it again
                // For now, let's just re-fetch and rely on user to click or auto-select if we implemented that logic.
                // Better: locally mock it or just set it if we trust the API returned populated data (it usually doesn't for creates unless specified)
                // Let's re-fetch.
                // Ideally, we'd set active conversation after re-fetch.
            }
        } catch (error) {
            console.error('Failed to start chat', error);
        }
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 relative">
            {/* Sidebar List */}
            <div className="w-80 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white">Messages</h2>
                    <button
                        onClick={() => setShowNewChatModal(true)}
                        className="p-2 text-primary-600 hover:bg-primary-50 rounded-full transition-colors"
                        title="New Message"
                    >
                        <FiPlus size={20} />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {conversations.length === 0 && !isLoading ? (
                        <div className="p-8 text-center text-gray-500">
                            <p className="mb-2">No conversations yet.</p>
                            <button
                                onClick={() => setShowNewChatModal(true)}
                                className="text-primary-600 font-medium hover:underline"
                            >
                                Start a new chat
                            </button>
                        </div>
                    ) : (
                        conversations.map((conv) => {
                            const otherUser = getOtherParticipant(conv);
                            const isActive = activeConversation?._id === conv._id;

                            return (
                                <button
                                    key={conv._id}
                                    onClick={() => setActiveConversation(conv)}
                                    className={`w-full text-left p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex gap-3 ${isActive ? 'bg-primary-50 dark:bg-primary-900/10' : ''}`}
                                >
                                    <img
                                        src={getFileUrl(otherUser.profile?.avatar)}
                                        alt={otherUser.name}
                                        className="w-12 h-12 rounded-full object-cover bg-gray-200"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <h4 className="font-semibold text-gray-900 dark:text-white truncate">{otherUser.name}</h4>
                                            <span className="text-xs text-gray-500">
                                                {conv.updatedAt && new Date(conv.updatedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 truncate">
                                            {conv.lastMessage?.text || <span className="italic">No messages yet</span>}
                                        </p>
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Chat Area */}
            {activeConversation ? (
                <div className="flex-1 flex flex-col">
                    {/* Header */}
                    <div className="h-16 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <img
                                src={getFileUrl(getOtherParticipant(activeConversation).profile?.avatar)}
                                alt="avatar"
                                className="w-10 h-10 rounded-full object-cover"
                            />
                            <h3 className="font-bold text-gray-800 dark:text-white">
                                {getOtherParticipant(activeConversation).name}
                            </h3>
                        </div>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {messages.map((msg, index) => {
                            const isOwn = msg.user?._id === user._id;
                            return (
                                <div key={msg._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`flex max-w-[70%] ${isOwn ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
                                        <img
                                            src={getFileUrl(msg.user?.profile?.avatar)}
                                            alt="avatar"
                                            className="w-8 h-8 rounded-full flex-shrink-0 bg-gray-300 object-cover"
                                        />
                                        <div>
                                            <div className={`p-4 rounded-2xl text-sm shadow-sm ${isOwn
                                                ? 'bg-primary-600 text-white rounded-tr-none'
                                                : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-tl-none'
                                                }`}>
                                                {msg.text}
                                            </div>
                                            <p className="text-[10px] text-gray-400 mt-1 px-1 text-right">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input */}
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                        <form onSubmit={handleSendMessage} className="flex gap-4 max-w-4xl mx-auto">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Type a message..."
                                className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="bg-primary-600 hover:bg-primary-700 text-white px-6 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                            >
                                <FiSend /> Send
                            </button>
                        </form>
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50 dark:bg-gray-900">
                    <FiSend size={48} className="mb-4 opacity-50" />
                    <p className="text-lg">Select a conversation to start messaging</p>
                </div>
            )}

            {/* New Chat Modal */}
            {showNewChatModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md p-6 m-4">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white">New Message</h3>
                            <button onClick={() => setShowNewChatModal(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                <FiX size={24} />
                            </button>
                        </div>

                        <div className="relative mb-4">
                            <FiSearch className="absolute left-3 top-3 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search users by name..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                autoFocus
                            />
                        </div>

                        <div className="max-h-64 overflow-y-auto space-y-2">
                            {isSearching ? (
                                <p className="text-center text-gray-500 py-4">Searching...</p>
                            ) : searchResults.length > 0 ? (
                                searchResults.map(user => (
                                    <button
                                        key={user._id}
                                        onClick={() => startNewChat(user._id)}
                                        className="w-full flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-colors"
                                    >
                                        <img
                                            src={getFileUrl(user.profile?.avatar)}
                                            alt={user.name}
                                            className="w-10 h-10 rounded-full bg-gray-200 object-cover"
                                        />
                                        <div className="text-left">
                                            <p className="font-semibold text-gray-900 dark:text-white">{user.name}</p>
                                            <p className="text-xs text-gray-500 capitalize">{user.role}</p>
                                        </div>
                                    </button>
                                ))
                            ) : searchQuery.length > 2 ? (
                                <p className="text-center text-gray-500 py-4">No users found.</p>
                            ) : (
                                <p className="text-center text-gray-400 py-4 text-sm">Type at least 3 characters to search</p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PrivateChat;
