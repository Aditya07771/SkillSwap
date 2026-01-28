import { useEffect, useRef, useCallback, useState } from 'react';
import { io } from 'socket.io-client';
import useAuthStore from '../store/authStore';
import useChatStore from '../store/chatStore';
import useSessionStore from '../store/sessionStore';
import toast from 'react-hot-toast';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

const useSocket = () => {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  
  // Get auth state
  const { token, isAuthenticated, user } = useAuthStore();
  
  // Get store actions
  const { addMessage, setTypingUser, fetchUnreadCount } = useChatStore();
  const { updateSession, fetchSessions } = useSessionStore();

  // Initialize socket connection
  useEffect(() => {
    // Don't connect if not authenticated
    if (!isAuthenticated || !token) {
      if (socketRef.current) {
        console.log('🔴 Disconnecting socket - not authenticated');
        socketRef.current.disconnect();
        socketRef.current = null;
        setIsConnected(false);
      }
      return;
    }

    // Create socket connection with auth
    socketRef.current = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    const socket = socketRef.current;

    // ==================== CONNECTION EVENTS ====================
    
    socket.on('connect', () => {
      console.log('🟢 Socket connected:', socket.id);
      setIsConnected(true);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔴 Socket disconnected:', reason);
      setIsConnected(false);
      
      if (reason === 'io server disconnect') {
        // Server disconnected us, try to reconnect
        socket.connect();
      }
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Socket connection error:', error.message);
      setIsConnected(false);
      
      if (error.message === 'Authentication required' || error.message === 'Invalid token') {
        // Token issue - don't retry
        socket.disconnect();
      }
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
      setIsConnected(true);
      toast.success('Reconnected to server');
    });

    socket.on('reconnect_attempt', (attemptNumber) => {
      console.log('🔄 Reconnection attempt:', attemptNumber);
    });

    socket.on('reconnect_failed', () => {
      console.error('❌ Socket reconnection failed');
      toast.error('Connection lost. Please refresh the page.');
    });

    // ==================== CHAT EVENTS ====================

    // Receive new message
    socket.on('receiveMessage', (message) => {
      console.log('📨 New message received:', message);
      addMessage(message);
      fetchUnreadCount();
      
      // Show notification if message is from another user
      if (message.senderId?._id !== user?._id && message.senderId !== user?._id) {
        // Play notification sound (optional)
        playNotificationSound();
        
        // Show toast notification
        toast.success(`New message from ${message.senderId?.name || 'Someone'}`, {
          icon: '💬',
          duration: 3000,
        });
      }
    });

    // Typing indicator
    socket.on('userTyping', ({ userId, name, isTyping, sessionId }) => {
      console.log('⌨️ Typing:', name, isTyping ? 'started' : 'stopped');
      setTypingUser(sessionId, isTyping ? name : null);
    });

    // Messages marked as read
    socket.on('messagesRead', ({ userId, sessionId }) => {
      console.log('👁️ Messages read by:', userId);
      // You can update UI to show read receipts here
    });

    // ==================== SESSION EVENTS ====================

    // Session accepted notification
    socket.on('sessionAccepted', ({ sessionId, teacherName, message }) => {
      console.log('✅ Session accepted:', sessionId);
      toast.success(message || `${teacherName} accepted your session request!`, {
        icon: '🎉',
        duration: 5000,
      });
      
      // Refresh sessions list
      fetchSessions();
    });

    // Session rejected notification
    socket.on('sessionRejected', ({ sessionId, teacherName, reason }) => {
      console.log('❌ Session rejected:', sessionId);
      toast.error(`${teacherName} declined your session request`, {
        icon: '😔',
        duration: 5000,
      });
      
      fetchSessions();
    });

    // Session completed notification
    socket.on('sessionCompleted', ({ sessionId, credits }) => {
      console.log('🎓 Session completed:', sessionId);
      toast.success(`Session completed! You earned ${credits} credits`, {
        icon: '🏆',
        duration: 5000,
      });
      
      fetchSessions();
    });

    // Session cancelled notification
    socket.on('sessionCancelled', ({ sessionId, cancelledBy, reason }) => {
      console.log('🚫 Session cancelled:', sessionId);
      toast.error(`Session cancelled by ${cancelledBy}${reason ? `: ${reason}` : ''}`, {
        icon: '❌',
        duration: 5000,
      });
      
      fetchSessions();
    });

    // ==================== USER EVENTS ====================

    // Online users list
    socket.on('onlineUsers', (users) => {
      console.log('👥 Online users:', users.length);
      setOnlineUsers(users);
    });

    // User joined room
    socket.on('userJoined', ({ userId, name }) => {
      console.log('👋 User joined:', name);
    });

    // User left room
    socket.on('userLeft', ({ userId, name }) => {
      console.log('👋 User left:', name);
    });

    // ==================== ERROR EVENTS ====================

    socket.on('error', (error) => {
      console.error('❌ Socket error:', error);
      toast.error(error.message || 'Something went wrong');
    });

    // ==================== CLEANUP ====================

    return () => {
      console.log('🧹 Cleaning up socket connection');
      socket.off('connect');
      socket.off('disconnect');
      socket.off('connect_error');
      socket.off('reconnect');
      socket.off('receiveMessage');
      socket.off('userTyping');
      socket.off('messagesRead');
      socket.off('sessionAccepted');
      socket.off('sessionRejected');
      socket.off('sessionCompleted');
      socket.off('sessionCancelled');
      socket.off('onlineUsers');
      socket.off('userJoined');
      socket.off('userLeft');
      socket.off('error');
      socket.disconnect();
    };
  }, [isAuthenticated, token, user?._id]);

  // ==================== SOCKET METHODS ====================

  // Join a chat room (session)
  const joinRoom = useCallback((sessionId) => {
    if (socketRef.current && isConnected) {
      console.log('📌 Joining room:', sessionId);
      socketRef.current.emit('joinRoom', sessionId);
    } else {
      console.warn('⚠️ Cannot join room - socket not connected');
    }
  }, [isConnected]);

  // Leave a chat room
  const leaveRoom = useCallback((sessionId) => {
    if (socketRef.current && isConnected) {
      console.log('📌 Leaving room:', sessionId);
      socketRef.current.emit('leaveRoom', sessionId);
    }
  }, [isConnected]);

  // Send a message
  const sendMessage = useCallback((sessionId, message) => {
    if (socketRef.current && isConnected) {
      console.log('📤 Sending message:', message.substring(0, 50));
      socketRef.current.emit('sendMessage', { sessionId, message });
    } else {
      console.warn('⚠️ Cannot send message - socket not connected');
      toast.error('Connection lost. Please try again.');
    }
  }, [isConnected]);

  // Send typing indicator
  const sendTyping = useCallback((sessionId, isTyping) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('typing', { sessionId, isTyping });
    }
  }, [isConnected]);

  // Mark messages as read
  const markRead = useCallback((sessionId) => {
    if (socketRef.current && isConnected) {
      console.log('👁️ Marking messages as read:', sessionId);
      socketRef.current.emit('markRead', { sessionId });
    }
  }, [isConnected]);

  // Notify session accepted
  const notifySessionAccepted = useCallback((sessionId, learnerId) => {
    if (socketRef.current && isConnected) {
      console.log('📢 Notifying session accepted:', sessionId);
      socketRef.current.emit('sessionAccepted', { sessionId, learnerId });
    }
  }, [isConnected]);

  // Notify session rejected
  const notifySessionRejected = useCallback((sessionId, learnerId, reason) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('sessionRejected', { sessionId, learnerId, reason });
    }
  }, [isConnected]);

  // Notify session completed
  const notifySessionCompleted = useCallback((sessionId, learnerId, credits) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit('sessionCompleted', { sessionId, learnerId, credits });
    }
  }, [isConnected]);

  // Check if a user is online
  const isUserOnline = useCallback((userId) => {
    return onlineUsers.some(u => u.userId === userId || u.userId?.toString() === userId?.toString());
  }, [onlineUsers]);

  // Get socket instance (for advanced usage)
  const getSocket = useCallback(() => {
    return socketRef.current;
  }, []);

  return {
    // State
    socket: socketRef.current,
    isConnected,
    onlineUsers,
    
    // Methods
    joinRoom,
    leaveRoom,
    sendMessage,
    sendTyping,
    markRead,
    notifySessionAccepted,
    notifySessionRejected,
    notifySessionCompleted,
    isUserOnline,
    getSocket,
  };
};

// ==================== HELPER FUNCTIONS ====================

// Play notification sound
const playNotificationSound = () => {
  try {
    // Create a simple beep sound using Web Audio API
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    gainNode.gain.value = 0.1;
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (error) {
    // Audio not supported or blocked
    console.log('Could not play notification sound');
  }
};

export default useSocket;