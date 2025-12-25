import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { FiMessageSquare, FiX, FiSend } from 'react-icons/fi';
import api from '../../services/api';
import { getFileUrl } from '../../utils/urlUtils';

const ChatBox = ({ courseId, user }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [socket, setSocket] = useState(null);
    const [conversation, setConversation] = useState(null);
    const [activeTab, setActiveTab] = useState('group'); // 'group' or 'announcement'
    const messagesEndRef = useRef(null);

    // Initialize socket
    useEffect(() => {
        const newSocket = io(import.meta.env.VITE_API_URL || 'http://localhost:5000');
        setSocket(newSocket);

        return () => newSocket.close();
    }, []);

    // Fetch or create conversation when courseId changes or tab changes
    useEffect(() => {
        if (isOpen && courseId) {
            fetchConversation();
        }
    }, [isOpen, courseId, activeTab]);

    // Join room and listen for messages
    useEffect(() => {
        if (!socket || !conversation) return;

        socket.emit('join_room', conversation._id);

        const handleReceiveMessage = (message) => {
            if (message.conversation === conversation._id) {
                setMessages((prev) => [...prev, message]);
            }
        };

        socket.on('receive_message', handleReceiveMessage);

        return () => {
            socket.off('receive_message', handleReceiveMessage);
        };
    }, [socket, conversation]);

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen, activeTab]);

    const fetchConversation = async () => {
        try {
            const type = activeTab === 'announcement' ? 'course_announcement' : 'course_group';
            const res = await api.get(`/chat/conversation?type=${type}&courseId=${courseId}`);
            setConversation(res.data.data);
            if (res.data.data) {
                fetchHistory(res.data.data._id);
            }
        } catch (error) {
            console.error('Failed to get conversation', error);
        }
    };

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
        if (!newMessage.trim() || !socket || !conversation) return;

        const messageData = {
            conversationId: conversation._id,
            userId: user._id,
            text: newMessage,
            isAnnouncement: activeTab === 'announcement'
        };

        await socket.emit('send_message', messageData);
        setNewMessage('');
    };

    return (
        <div className="fixed bottom-6 right-6 z-40">
            {/* Toggle Button */}
            {!isOpen && (
                <button
                    onClick={() => setIsOpen(true)}
                    className="bg-primary-600 hover:bg-primary-700 text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center"
                >
                    <FiMessageSquare size={24} />
                    <span className="ml-2 font-medium hidden md:block">Course Chat</span>
                </button>
            )}

            {/* Chat Window */}
            {isOpen && (
                <div className="bg-white dark:bg-gray-800 w-80 md:w-96 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col h-[500px]">
                    {/* Header */}
                    <div className="bg-primary-600 text-white p-4 rounded-t-2xl">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="font-bold flex items-center gap-2">
                                <FiMessageSquare /> {activeTab === 'group' ? 'Course Discussion' : 'Announcements'}
                            </h3>
                            <button onClick={() => setIsOpen(false)} className="hover:text-gray-200">
                                <FiX size={20} />
                            </button>
                        </div>
                        {/* Tabs */}
                        <div className="flex gap-2 text-sm">
                            <button
                                onClick={() => setActiveTab('group')}
                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${activeTab === 'group' ? 'bg-white text-primary-600' : 'bg-primary-700 text-primary-100 hover:bg-primary-500'}`}
                            >
                                Discussion
                            </button>
                            <button
                                onClick={() => setActiveTab('announcement')}
                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${activeTab === 'announcement' ? 'bg-white text-primary-600' : 'bg-primary-700 text-primary-100 hover:bg-primary-500'}`}
                            >
                                Announcements
                            </button>
                        </div>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50 dark:bg-gray-900">
                        {messages.length === 0 ? (
                            <p className="text-center text-gray-500 text-sm mt-4">No messages yet.</p>
                        ) : (
                            messages.map((msg, index) => {
                                const isOwn = msg.user?._id === user._id;
                                return (
                                    <div key={msg._id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`flex max-w-[85%] ${isOwn ? 'flex-row-reverse' : 'flex-row'} gap-2`}>
                                            <img
                                                src={getFileUrl(msg.user?.profile?.avatar)}
                                                alt="avatar"
                                                className="w-8 h-8 rounded-full flex-shrink-0 bg-gray-300 object-cover"
                                            />
                                            <div>
                                                <div className={`p-3 rounded-2xl text-sm shadow-sm ${isOwn
                                                    ? 'bg-primary-600 text-white rounded-tr-none'
                                                    : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-600 rounded-tl-none'
                                                    }`}>
                                                    <p className="font-bold text-[10px] mb-1 opacity-80">{msg.user?.name || 'Unknown'}</p>
                                                    {msg.text}
                                                </div>
                                                <p className="text-[10px] text-gray-400 mt-1 px-1 text-right">
                                                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-b-2xl">
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder={activeTab === 'announcement' ? "Post announcement..." : "Type a message..."}
                                className="flex-1 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:outline-none focus:border-primary-500"
                            />
                            <button
                                type="submit"
                                disabled={!newMessage.trim()}
                                className="bg-primary-600 hover:bg-primary-700 text-white p-2 rounded-xl transition-colors disabled:opacity-50 shadow-md"
                            >
                                <FiSend size={20} />
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
};

export default ChatBox;
