import { format } from 'date-fns';
import { Check, CheckCheck } from 'lucide-react';
import Avatar from '../Common/Avatar';
import './Chat.css';

const ChatMessage = ({ message, isOwn }) => {
  return (
    <div className={`chat-message ${isOwn ? 'own' : ''}`}>
      {!isOwn && (
        <Avatar
          src={message.senderId?.avatar?.url}
          name={message.senderId?.name}
          size="sm"
        />
      )}
      <div className="message-content">
        <p className="message-text">{message.message}</p>
        <div className="message-meta">
          <span className="message-time">
            {format(new Date(message.createdAt), 'h:mm a')}
          </span>
          {isOwn && (
            <span className="message-status">
              {message.read ? (
                <CheckCheck size={14} className="read" />
              ) : (
                <Check size={14} />
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;