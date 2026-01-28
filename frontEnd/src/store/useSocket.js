import { useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import useSessionStore from '../store/sessionStore';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const useSocket = () => {
  const socketRef = useRef(null);
  const { token, isAuthenticated } = useAuthStore();
  const { addMessage, setTypingUser, fetchUnreadCount } = useChatStore();
  const { updateSession } = useSessionStore();

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      return;
    }

    // Create socket connection
    socketRef.current = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    const socket = socketRef.current;

    // Connection events
    socket.on('connect', () => {
      console.log('🟢 Socket connected');
    });

    socket.on('disconnect', () => {
      console.log('🔴 Socket disconnected');
    });

    socket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    // Listen for messages
    socket.on('receiveMessage', (message) => {
      addMessage(message);
      fetchUnreadCount();
    });

    // Typing indicator
    socket.on('userTyping', ({ userId, name, isTyping, sessionId }) => {
      setTypingUser(sessionId, isTyping ? name : null);
    });

    // Session accepted notification
    socket.on('sessionAccepted', ({ sessionId, teacherName, message }) => {
      toast.success(message);
      updateSession({ _id: sessionId, status: 'accepted' });
    });

    // Online users
    socket.on('onlineUsers', (users) => {
      // Handle online users if needed
    });

    // Cleanup
    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, token]);

  // Join room
  const joinRoom = useCallback((sessionId) => {
    if (socketRef.current) {
      socketRef.current.emit('joinRoom', sessionId);
    }
  }, []);

  // Leave room
  const leaveRoom = useCallback((sessionId) => {
    if (socketRef.current) {
      socketRef.current.emit('leaveRoom', sessionId);
    }
  }, []);

  // Send message
  const sendMessage = useCallback((sessionId, message) => {
    if (socketRef.current) {
      socketRef.current.emit('sendMessage', { sessionId, message });
    }
  }, []);

  // Send typing indicator
  const sendTyping = useCallback((sessionId, isTyping) => {
    if (socketRef.current) {
      socketRef.current.emit('typing', { sessionId, isTyping });
    }
  }, []);

  // Mark messages as read
  const markRead = useCallback((sessionId) => {
    if (socketRef.current) {
      socketRef.current.emit('markRead', { sessionId });
    }
  }, []);

  // Notify session accepted
  const notifySessionAccepted = useCallback((sessionId, learnerId) => {
    if (socketRef.current) {
      socketRef.current.emit('sessionAccepted', { sessionId, learnerId });
    }
  }, []);

  return {
    socket: socketRef.current,
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    markRead,
    notifySessionAccepted,
  };
};

export default useSocket;