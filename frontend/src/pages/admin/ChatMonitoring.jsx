import { useState, useEffect } from 'react';
import api from '../../services/api';
import { FiMessageSquare, FiUsers, FiLock, FiHash } from 'react-icons/fi';
import { getFileUrl } from '../../utils/urlUtils';

const ChatMonitoring = () => {
    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetchConversations();
    }, []);

    const fetchConversations = async () => {
        try {
            const res = await api.get('/chat/admin/conversations');
            setConversations(res.data.data);
        } catch (error) {
            console.error('Failed to fetch conversations', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSelectConversation = async (conv) => {
        setSelectedConversation(conv);
        try {
            const res = await api.get(`/chat/messages/${conv._id}`);
            setMessages(res.data.data);
        } catch (error) {
            console.error('Failed to fetch messages', error);
        }
    };

    const getIcon = (type) => {
        switch (type) {
            case 'course_group': return <FiUsers className="text-blue-500" />;
            case 'course_announcement': return <FiMessageSquare className="text-orange-500" />;
            case 'private': return <FiLock className="text-red-500" />;
            case 'community': return <FiHash className="text-green-500" />;
            default: return <FiMessageSquare />;
        }
    };

    const getTitle = (conv) => {
        switch (conv.type) {
            case 'course_group': return `Course: ${conv.course?.title || 'Unknown'}`;
            case 'course_announcement': return `Announcements: ${conv.course?.title || 'Unknown'}`;
            case 'private':
                const names = conv.participants?.map(p => p.name).join(', ') || 'Unknown';
                return `Private: ${names}`;
            case 'community': return `Channel: #${conv.channelName}`;
            default: return 'Unknown Conversation';
        }
    };

    return (
        <div className="flex h-[calc(100vh-64px)] bg-gray-50 dark:bg-gray-900">
            {/* Sidebar List */}
            <div className="w-96 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-lg font-bold text-gray-800 dark:text-white">Chat Logs</h2>
                </div>
                <div className="flex-1 overflow-y-auto">
                    {isLoading ? (
                        <p className="p-4 text-center text-gray-500">Loading...</p>
                    ) : (
                        conversations.map((conv) => (
                            <button
                                key={conv._id}
                                onClick={() => handleSelectConversation(conv)}
                                className={`w-full text-left p-4 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex gap-3 ${selectedConversation?._id === conv._id ? 'bg-primary-50 dark:bg-primary-900/10' : ''}`}
                            >
                                <div className="mt-1">{getIcon(conv.type)}</div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-gray-900 dark:text-white truncate text-sm">
                                        {getTitle(conv)}
                                    </h4>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                                        Last: {conv.lastMessage?.text || 'No messages'}
                                    </p>
                                    <span className="text-[10px] text-gray-400 block mt-1">
                                        {new Date(conv.updatedAt).toLocaleString()}
                                    </span>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Message View */}
            <div className="flex-1 flex flex-col bg-gray-50 dark:bg-gray-900">
                {selectedConversation ? (
                    <>
                        <div className="h-16 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-6 flex items-center justify-between">
                            <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                {getIcon(selectedConversation.type)}
                                {getTitle(selectedConversation)}
                            </h3>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 space-y-4">
                            {messages.length === 0 ? (
                                <p className="text-center text-gray-500">No messages in this conversation.</p>
                            ) : (
                                messages.map((msg) => (
                                    <div key={msg._id} className="flex gap-3 bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                                        <img
                                            src={getFileUrl(msg.user?.profile?.avatar)}
                                            alt={msg.user?.name}
                                            className="w-10 h-10 rounded-full object-cover bg-gray-200"
                                        />
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="font-bold text-gray-900 dark:text-white text-sm">{msg.user?.name}</span>
                                                <span className="text-xs text-gray-500">{new Date(msg.createdAt).toLocaleString()}</span>
                                            </div>
                                            <p className="text-gray-700 dark:text-gray-300 text-sm">{msg.text}</p>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-gray-400">
                        Select a conversation to view logs
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatMonitoring;
