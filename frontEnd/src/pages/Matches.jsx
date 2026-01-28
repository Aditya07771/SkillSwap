import { useState, useEffect } from 'react';
import { Sparkles, Target, Clock, Star } from 'lucide-react';
import { userAPI } from '../api/axios';
import Card from '../components/Common/Card';
import Avatar from '../components/Common/Avatar';
import Badge from '../components/Common/Badge';
import Button from '../components/Common/Button';
import Loader from '../components/Common/Loader';
import { Link } from 'react-router-dom';
// import './Matches.css';

const Matches = () => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    try {
      const { data } = await userAPI.getMatches({ limit: 20 });
      setMatches(data.data);
    } catch (error) {
      console.error('Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullScreen />;

  return (
    <div className="matches-page">
      <header className="page-header">
        <div className="page-header-content">
          <Sparkles size={32} className="page-header-icon" />
          <div>
            <h1>AI Skill Matches</h1>
            <p>Discover people who match your skill interests</p>
          </div>
        </div>
      </header>

      {matches.length === 0 ? (
        <Card className="matches-empty">
          <Target size={48} />
          <h3>No matches found</h3>
          <p>Add skills you want to learn to get personalized matches!</p>
          <Link to="/profile">
            <Button variant="primary">Update Profile</Button>
          </Link>
        </Card>
      ) : (
        <div className="matches-grid">
          {matches.map((match) => (
            <Card key={match.user._id} className="match-card">
              <div className="match-score">
                <div className="score-circle">
                  <span className="score-value">{match.matchScore}%</span>
                </div>
                <span className="score-label">Match</span>
              </div>

              <div className="match-user">
                <Avatar
                  src={match.user.avatar?.url}
                  name={match.user.name}
                  size="lg"
                />
                <h3>{match.user.name}</h3>
                <div className="match-rating">
                  <Star size={14} fill="#f59e0b" stroke="#f59e0b" />
                  <span>{match.user.rating?.average?.toFixed(1) || 'New'}</span>
                </div>
              </div>

              {match.matchedSkills?.length > 0 && (
                <div className="matched-skills">
                  <h4>Matched Skills</h4>
                  <div className="skills-tags">
                    {match.matchedSkills.map((skill, index) => (
                      <Badge key={index} variant="primary" size="sm">
                        {skill.offered}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {match.reasons?.length > 0 && (
                <div className="match-reasons">
                  {match.reasons.map((reason, index) => (
                    <span key={index} className="reason-tag">
                      ✓ {reason}
                    </span>
                  ))}
                </div>
              )}

              <Link to={`/profile/${match.user._id}`}>
                <Button variant="outline" fullWidth>
                  View Profile
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default Matches;