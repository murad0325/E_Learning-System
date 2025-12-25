import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { getFileUrl } from '../../utils/urlUtils';
import { FiHash, FiSend, FiUsers } from 'react-icons/fi';

const CommunityChat = () => {
    const { user } = useAuth();
    const [channels, setChannels] = useState([]);
    const [activeChannel, setActiveChannel] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const messagesEndRef = useRef(null);

    // Initialize socket
    useEffect(() => {
        const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
        setSocket(newSocket);
        return () => newSocket.close();
    }, []);

    // Fetch channels
    useEffect(() => {
        fetchChannels();
    }, []);

    const fetchChannels = async () => {
        try {
            const res = await api.get('/chat/community-channels');
            setChannels(res.data.data);
            if (res.data.data.length > 0) {
                setActiveChannel(res.data.data[0]);
            }
        } catch (error) {
            console.error('Failed to fetch channels', error);
        }
    };

    // Join channel room
    useEffect(() => {
        if (!socket || !activeChannel) return;

        socket.emit('join_room', activeChannel._id);
        fetchHistory(activeChannel._id);

        const handleReceiveMessage = (message) => {
            if (message.conversation === activeChannel._id) {
                setMessages((prev) => [...prev, message]);
            }
        };

        socket.on('receive_message', handleReceiveMessage);

        return () => {
            socket.off('receive_message', handleReceiveMessage);
        };
    }, [socket, activeChannel]);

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
        if (!newMessage.trim() || !socket || !activeChannel) return;

        const messageData = {
            conversationId: activeChannel._id,
            userId: user._id,
            text: newMessage
        };

        await socket.emit('send_message', messageData);
        setNewMessage('');
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
            {/* Sidebar Channels */}
            <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <FiUsers /> Community
                    </h2>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                    {channels.map((channel) => (
                        <button
                            key={channel._id}
                            onClick={() => setActiveChannel(channel)}
                            className={`w-full text-left px-4 py-3 rounded-lg flex items-center gap-3 transition-colors ${activeChannel?._id === channel._id
                                    ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400'
                                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                                }`}
                        >
                            <FiHash size={18} />
                            <span className="font-medium">{channel.channelName}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
                {/* Header */}
                <div className="h-16 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 flex items-center justify-between">
                    <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <FiHash /> {activeChannel?.channelName || 'Select a Channel'}
                    </h3>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                        Global Community Chat
                    </span>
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
                                        className="w-10 h-10 rounded-full flex-shrink-0 bg-gray-300 object-cover border border-gray-200"
                                    />
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            <span className={`text-xs font-bold ${isOwn ? 'ml-auto' : ''} text-gray-700 dark:text-gray-300`}>
                                                {msg.user?.name}
                                            </span>
                                            <span className="text-[10px] text-gray-400">
                                                {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                        </div>
                                        <div className={`p-4 rounded-2xl text-sm shadow-sm ${isOwn
                                            ? 'bg-primary-600 text-white rounded-tr-none'
                                            : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-tl-none'
                                            }`}>
                                            {msg.text}
                                        </div>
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
                            placeholder={`Message #${activeChannel?.channelName || 'channel'}`}
                            className="flex-1 px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim() || !activeChannel}
                            className="bg-primary-600 hover:bg-primary-700 text-white px-6 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2 font-medium"
                        >
                            <FiSend /> Send
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default CommunityChat;
