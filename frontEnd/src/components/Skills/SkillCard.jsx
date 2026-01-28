import { Link } from 'react-router-dom';
import { Clock, Users, Star } from 'lucide-react';
import Card from '../Common/Card';
import Avatar from '../Common/Avatar';
import Badge from '../Common/Badge';
import Rating from '../Common/Rating';
// import './Skills.css';

const SkillCard = ({ skill }) => {
  const categoryColors = {
    programming: 'primary',
    design: 'success',
    music: 'warning',
    language: 'danger',
    fitness: 'success',
    business: 'primary',
    other: 'default',
  };

  return (
    <Link to={`/skills/${skill._id}`}>
      <Card hover className="skill-card">
        <div className="skill-card-header">
          <Badge variant={categoryColors[skill.category] || 'default'}>
            {skill.category}
          </Badge>
          <Badge variant="default">{skill.level}</Badge>
        </div>

        <h3 className="skill-card-title">{skill.title}</h3>
        <p className="skill-card-desc">{skill.description}</p>

        <div className="skill-card-meta">
          <div className="skill-meta-item">
            <Clock size={16} />
            <span>{skill.duration || 60} min</span>
          </div>
          <div className="skill-meta-item">
            <Users size={16} />
            <span>{skill.sessionCount || 0} sessions</span>
          </div>
        </div>

        <div className="skill-card-footer">
          <div className="skill-card-owner">
            <Avatar
              src={skill.ownerId?.avatar?.url}
              name={skill.ownerId?.name}
              size="sm"
            />
            <div>
              <span className="owner-name">{skill.ownerId?.name}</span>
              <Rating value={skill.ownerId?.rating?.average || 0} size="sm" />
            </div>
          </div>
          <div className="skill-card-price">
            <span className="price-value">{skill.creditCost}</span>
            <span className="price-label">credits</span>
          </div>
        </div>
      </Card>
    </Link>
  );
};

export default SkillCard;