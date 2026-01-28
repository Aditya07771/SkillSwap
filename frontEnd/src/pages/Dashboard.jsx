import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Users,
  BookOpen,
  Calendar,
  ArrowRight,
  Star,
  Award,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { userAPI, sessionAPI, skillAPI } from '../api/axios';
import Card from '../components/Common/Card';
import Avatar from '../components/Common/Avatar';
import Badge from '../components/Common/Badge';
import Loader from '../components/Common/Loader';
import SkillCard from '../components/Skills/SkillCard';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentSkills, setRecentSkills] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, skillsRes, sessionsRes] = await Promise.all([
        userAPI.getStats(),
        skillAPI.getSkills({ limit: 4 }),
        sessionAPI.getSessions({ status: 'accepted' }),
      ]);

      setStats(statsRes.data.data);
      setRecentSkills(skillsRes.data.data);
      setUpcomingSessions(sessionsRes.data.data.slice(0, 3));
    } catch (error) {
      console.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p>Here's what's happening with your skill journey</p>
        </div>
        <div className="header-badges">
          {user?.badges?.slice(0, 3).map((badge, index) => (
            <span key={index} className="header-badge" title={badge.name}>
              {badge.icon}
            </span>
          ))}
        </div>
      </header>

      <div className="dashboard-stats">
        <Card className="stat-card">
          <div className="stat-icon" style={{ background: '#dbeafe' }}>
            <BookOpen size={24} color="#3b82f6" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats?.sessions?.taught || 0}</span>
            <span className="stat-label">Sessions Taught</span>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon" style={{ background: '#dcfce7' }}>
            <Users size={24} color="#22c55e" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats?.sessions?.learned || 0}</span>
            <span className="stat-label">Sessions Learned</span>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon" style={{ background: '#fef3c7' }}>
            <Star size={24} color="#f59e0b" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats?.rating?.average?.toFixed(1) || '0.0'}</span>
            <span className="stat-label">Average Rating</span>
          </div>
        </Card>

        <Card className="stat-card">
          <div className="stat-icon" style={{ background: '#f3e8ff' }}>
            <Award size={24} color="#a855f7" />
          </div>
          <div className="stat-info">
            <span className="stat-value">{stats?.badges || 0}</span>
            <span className="stat-label">Badges Earned</span>
          </div>
        </Card>
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-section">
          <div className="section-header">
            <h2>🔥 Popular Skills</h2>
            <Link to="/skills" className="section-link">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <div className="skills-grid">
            {recentSkills.map((skill) => (
              <SkillCard key={skill._id} skill={skill} />
            ))}
          </div>
        </section>

        <section className="dashboard-section">
          <div className="section-header">
            <h2>📅 Upcoming Sessions</h2>
            <Link to="/sessions" className="section-link">
              View all <ArrowRight size={16} />
            </Link>
          </div>
          
          {upcomingSessions.length === 0 ? (
            <Card className="empty-state">
              <Calendar size={48} className="empty-icon" />
              <h3>No upcoming sessions</h3>
              <p>Browse skills and book your first session!</p>
              <Link to="/skills" className="empty-link">
                Explore Skills
              </Link>
            </Card>
          ) : (
            <div className="sessions-list">
              {upcomingSessions.map((session) => (
                <Card key={session._id} className="session-item">
                  <Avatar
                    src={
                      session.teacherId._id === user._id
                        ? session.learnerId.avatar?.url
                        : session.teacherId.avatar?.url
                    }
                    name={
                      session.teacherId._id === user._id
                        ? session.learnerId.name
                        : session.teacherId.name
                    }
                    size="md"
                  />
                  <div className="session-item-info">
                    <h4>{session.skillId?.title}</h4>
                    <p>
                      {session.teacherId._id === user._id ? 'Teaching' : 'Learning'} •{' '}
                      {new Date(session.scheduledAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge variant="primary">{session.status}</Badge>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;