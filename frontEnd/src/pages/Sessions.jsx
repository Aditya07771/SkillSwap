import { useState, useEffect } from 'react';
import { sessionAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SessionCard from '../components/Sessions/SessionCard';
import Loader from '../components/Common/Loader';
import toast from 'react-hot-toast';
// import './Sessions.css';

const Sessions = () => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchSessions();
  }, [filter]);

  const fetchSessions = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const { data } = await sessionAPI.getSessions(params);
      setSessions(data.data);
    } catch (error) {
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (sessionId) => {
    try {
      await sessionAPI.acceptSession(sessionId);
      toast.success('Session accepted!');
      fetchSessions();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to accept');
    }
  };

  const handleReject = async (sessionId) => {
    try {
      await sessionAPI.rejectSession(sessionId);
      toast.success('Session rejected');
      fetchSessions();
    } catch (error) {
      toast.error('Failed to reject');
    }
  };

  const handleComplete = async (sessionId) => {
    try {
      await sessionAPI.completeSession(sessionId);
      toast.success('Session completed! Credits transferred.');
      fetchSessions();
    } catch (error) {
      toast.error('Failed to complete');
    }
  };

  const handleCancel = async (sessionId) => {
    try {
      await sessionAPI.cancelSession(sessionId);
      toast.success('Session cancelled');
      fetchSessions();
    } catch (error) {
      toast.error('Failed to cancel');
    }
  };

  const filters = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'accepted', label: 'Accepted' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  if (loading) return <Loader fullScreen />;

  return (
    <div className="sessions-page">
      <header className="page-header">
        <h1>📅 My Sessions</h1>
        <p>Manage your teaching and learning sessions</p>
      </header>

      <div className="sessions-filters">
        {filters.map((f) => (
          <button
            key={f.value}
            className={`filter-btn ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {sessions.length === 0 ? (
        <div className="sessions-empty">
          <h3>No sessions found</h3>
          <p>Book a skill or wait for learners to request your skills!</p>
        </div>
      ) : (
        <div className="sessions-list">
          {sessions.map((session) => (
            <SessionCard
              key={session._id}
              session={session}
              currentUserId={user._id}
              onAccept={handleAccept}
              onReject={handleReject}
              onComplete={handleComplete}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Sessions;