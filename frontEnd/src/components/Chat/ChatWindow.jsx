import { useState, useEffect, useRef } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../context/AuthContext';
import { chatAPI } from '../../api/axios';
import ChatMessage from './ChatMessage';
import Avatar from '../Common/Avatar';
import Loader from '../Common/Loader';
import './Chat.css';

const ChatWindow = ({ session }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [typingUser, setTypingUser] = useState(null);
  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  const { socket, joinRoom, leaveRoom, sendMessage, sendTyping, markRead } = useSocket();
  const { user } = useAuth();

  const otherUser = session.learnerId._id === user._id
    ? session.teacherId
    : session.learnerId;

  useEffect(() => {
    if (session._id) {
      fetchMessages();
      joinRoom(session._id);

      return () => {
        leaveRoom(session._id);
      };
    }
  }, [session._id]);

  useEffect(() => {
    if (socket) {
      socket.on('receiveMessage', handleNewMessage);
      socket.on('userTyping', handleTyping);
      socket.on('messagesRead', handleMessagesRead);

      return () => {
        socket.off('receiveMessage', handleNewMessage);
        socket.off('userTyping', handleTyping);
        socket.off('messagesRead', handleMessagesRead);
      };
    }
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const fetchMessages = async () => {
    try {
      const { data } = await chatAPI.getChatHistory(session._id);
      setMessages(data.data);
      markRead(session._id);
    } catch (error) {
      console.error('Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  const handleNewMessage = (message) => {
    setMessages((prev) => [...prev, message]);
    if (message.senderId._id !== user._id) {
      markRead(session._id);
    }
  };

  const handleTyping = (data) => {
    if (data.isTyping) {
      setTypingUser(data.name);
    } else {
      setTypingUser(null);
    }
  };

  const handleMessagesRead = () => {
    setMessages((prev) =>
      prev.map((msg) => (msg.senderId._id === user._id ? { ...msg, read: true } : msg))
    );
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    sendMessage(session._id, newMessage);
    setNewMessage('');
    sendTyping(session._id, false);
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);

    sendTyping(session._id, true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      sendTyping(session._id, false);
    }, 1000);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="chat-loading">
        <Loader size="md" />
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <Avatar src={otherUser.avatar?.url} name={otherUser.name} size="md" />
        <div className="chat-header-info">
          <h3>{otherUser.name}</h3>
          <p>{session.skillId?.title}</p>
        </div>
      </div>

      <div className="chat-messages">
        {messages.length === 0 ? (
          <div className="chat-empty">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <ChatMessage
              key={message._id}
              message={message}
              isOwn={message.senderId._id === user._id}
            />
          ))
        )}

        {typingUser && (
          <div className="typing-indicator">
            <span>{typingUser} is typing...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-form" onSubmit={handleSend}>
        <button type="button" className="chat-attach-btn">
          <Paperclip size={20} />
        </button>
        <input
          type="text"
          value={newMessage}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="chat-input"
        />
        <button type="submit" className="chat-send-btn" disabled={!newMessage.trim()}>
          <Send size={20} />
        </button>
      </form>
    </div>
  );
};

export default ChatWindow;