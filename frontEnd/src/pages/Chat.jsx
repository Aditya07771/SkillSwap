import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { chatAPI, sessionAPI } from '../api/axios';
// import ChatList from '../components/Chat/ChatList';
import ChatWindow from '../components/Chat/ChatWindow';
import Loader from '../components/Common/Loader';


const Chat = () => {
  const [searchParams] = useSearchParams();
  const [chats, setChats] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChats();
  }, []);

  useEffect(() => {
    const sessionId = searchParams.get('session');
    if (sessionId && chats.length > 0) {
      const chat = chats.find((c) => c.sessionId === sessionId);
      if (chat) {
        handleSelectChat(chat);
      }
    }
  }, [searchParams, chats]);

  const fetchChats = async () => {
    try {
      const { data } = await chatAPI.getRecentChats();
      setChats(data.data);
    } catch (error) {
      console.error('Failed to fetch chats');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectChat = async (chat) => {
    try {
      const { data } = await sessionAPI.getSession(chat.sessionId);
      setSelectedSession(data.data);
    } catch (error) {
      console.error('Failed to load session');
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="chat-page">
      <div className="chat-sidebar">
        {/* <ChatList
          chats={chats}
          selectedId={selectedSession?._id}
          onSelect={handleSelectChat}
        /> */}
      </div>
      
      <div className="chat-main">
        {selectedSession ? (
          <ChatWindow session={selectedSession} />
        ) : (
          <div className="chat-placeholder">
            <h3>💬 Select a conversation</h3>
            <p>Choose a chat from the list to start messaging</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;