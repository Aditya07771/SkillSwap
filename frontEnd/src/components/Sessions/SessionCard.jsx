import { format } from 'date-fns';
import { Calendar, Clock, MessageCircle, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import Card from '../Common/Card';
import Avatar from '../Common/Avatar';
import Badge from '../Common/Badge';
import Button from '../Common/Button';
// import './Sessions.css';

const SessionCard = ({ session, currentUserId, onAccept, onReject, onComplete, onCancel }) => {
  const isTeacher = session.teacherId._id === currentUserId;
  const otherUser = isTeacher ? session.learnerId : session.teacherId;

  const statusColors = {
    pending: 'warning',
    accepted: 'primary',
    completed: 'success',
    cancelled: 'danger',
    rejected: 'danger',
  };

  return (
    <Card className="session-card">
      <div className="session-card-header">
        <Badge variant={statusColors[session.status]}>{session.status}</Badge>
        <span className="session-role">{isTeacher ? 'Teaching' : 'Learning'}</span>
      </div>

      <div className="session-card-content">
        <div className="session-user">
          <Avatar src={otherUser.avatar?.url} name={otherUser.name} size="lg" />
          <div>
            <h4 className="session-user-name">{otherUser.name}</h4>
            <p className="session-skill">{session.skillId?.title}</p>
          </div>
        </div>

        <div className="session-details">
          <div className="session-detail">
            <Calendar size={16} />
            <span>{format(new Date(session.scheduledAt), 'MMM d, yyyy')}</span>
          </div>
          <div className="session-detail">
            <Clock size={16} />
            <span>{format(new Date(session.scheduledAt), 'h:mm a')}</span>
          </div>
          <div className="session-credits">
            <span className="credits-value">{session.creditsCost}</span>
            <span className="credits-label">credits</span>
          </div>
        </div>
      </div>

      <div className="session-card-actions">
        {session.status === 'pending' && isTeacher && (
          <>
            <Button variant="success" size="sm" icon={Check} onClick={() => onAccept(session._id)}>
              Accept
            </Button>
            <Button variant="danger" size="sm" icon={X} onClick={() => onReject(session._id)}>
              Reject
            </Button>
          </>
        )}

        {session.status === 'accepted' && (
          <>
            <Link to={`/chat?session=${session._id}`}>
              <Button variant="primary" size="sm" icon={MessageCircle}>
                Chat
              </Button>
            </Link>
            <Button variant="success" size="sm" icon={Check} onClick={() => onComplete(session._id)}>
              Complete
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onCancel(session._id)}>
              Cancel
            </Button>
          </>
        )}

        {session.status === 'completed' && !session.reviewed && (
          <Link to={`/sessions/${session._id}/review`}>
            <Button variant="primary" size="sm">
              Leave Review
            </Button>
          </Link>
        )}
      </div>
    </Card>
  );
};

export default SessionCard;