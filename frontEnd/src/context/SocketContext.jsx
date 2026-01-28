import { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      const token = localStorage.getItem('token');
      
      const newSocket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket', 'polling'],
      });

      newSocket.on('connect', () => {
        console.log('🟢 Socket connected');
        setConnected(true);
      });

      newSocket.on('disconnect', () => {
        console.log('🔴 Socket disconnected');
        setConnected(false);
      });

      newSocket.on('onlineUsers', (users) => {
        setOnlineUsers(users);
      });

      newSocket.on('connect_error', (error) => {
        console.error('Socket connection error:', error.message);
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    }
  }, [isAuthenticated]);

  const joinRoom = (sessionId) => {
    if (socket) {
      socket.emit('joinRoom', sessionId);
    }
  };

  const leaveRoom = (sessionId) => {
    if (socket) {
      socket.emit('leaveRoom', sessionId);
    }
  };

  const sendMessage = (sessionId, message) => {
    if (socket) {
      socket.emit('sendMessage', { sessionId, message });
    }
  };

  const sendTyping = (sessionId, isTyping) => {
    if (socket) {
      socket.emit('typing', { sessionId, isTyping });
    }
  };

  const markRead = (sessionId) => {
    if (socket) {
      socket.emit('markRead', { sessionId });
    }
  };

  const isUserOnline = (userId) => {
    return onlineUsers.some((u) => u.userId === userId);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connected,
        onlineUsers,
        joinRoom,
        leaveRoom,
        sendMessage,
        sendTyping,
        markRead,
        isUserOnline,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};