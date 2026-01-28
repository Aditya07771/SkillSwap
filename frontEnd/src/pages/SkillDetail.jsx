import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, Users, Star, Calendar, MessageCircle } from 'lucide-react';
import { skillAPI, sessionAPI, reviewAPI } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Card from '../components/Common/Card';
import Button from '../components/Common/Button';
import Avatar from '../components/Common/Avatar';
import Badge from '../components/Common/Badge';
import Rating from '../components/Common/Rating';
import Modal from '../components/Common/Modal';
import Input from '../components/Common/Input';
import Loader from '../components/Common/Loader';
import toast from 'react-hot-toast';
import './SkillDetail.css';

const SkillDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [skill, setSkill] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingModal, setBookingModal] = useState(false);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    fetchSkillData();
  }, [id]);

  const fetchSkillData = async () => {
    try {
      const [skillRes, reviewsRes] = await Promise.all([
        skillAPI.getSkill(id),
        reviewAPI.getSkillReviews(id),
      ]);
      setSkill(skillRes.data.data);
      setReviews(reviewsRes.data.data);
    } catch (error) {
      toast.error('Failed to load skill');
      navigate('/skills');
    } finally {
      setLoading(false);
    }
  };

  const handleBookSession = async () => {
    if (!bookingDate) {
      toast.error('Please select a date and time');
      return;
    }

    setBooking(true);
    try {
      await sessionAPI.createSession({
        skillId: id,
        scheduledAt: bookingDate,
        notes: bookingNotes,
      });
      toast.success('Session request sent!');
      setBookingModal(false);
      navigate('/sessions');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <Loader fullScreen />;
  if (!skill) return null;

  const isOwner = user?._id === skill.ownerId?._id;

  return (
    <div className="skill-detail">
      <div className="skill-detail-main">
        <Card className="skill-detail-card">
          <div className="skill-detail-header">
            <div>
              <div className="skill-badges">
                <Badge variant="primary">{skill.category}</Badge>
                <Badge variant="default">{skill.level}</Badge>
              </div>
              <h1>{skill.title}</h1>
            </div>
            <div className="skill-price">
              <span className="price-value">{skill.creditCost}</span>
              <span className="price-label">credits</span>
            </div>
          </div>

          <div className="skill-meta">
            <div className="meta-item">
              <Clock size={18} />
              <span>{skill.duration} min</span>
            </div>
            <div className="meta-item">
              <Users size={18} />
              <span>{skill.sessionCount} sessions</span>
            </div>
            <div className="meta-item">
              <Star size={18} />
              <span>{skill.rating?.average?.toFixed(1) || 'New'}</span>
            </div>
          </div>

          <div className="skill-description">
            <h3>About this skill</h3>
            <p>{skill.description}</p>
          </div>

          {skill.tags?.length > 0 && (
            <div className="skill-tags">
              {skill.tags.map((tag, index) => (
                <span key={index} className="skill-tag">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {isAuthenticated && !isOwner && (
            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={Calendar}
              onClick={() => setBookingModal(true)}
              disabled={user?.credits < skill.creditCost}
            >
              {user?.credits < skill.creditCost
                ? 'Insufficient Credits'
                : 'Book Session'}
            </Button>
          )}
        </Card>

        <Card className="reviews-card">
          <h3>Reviews ({reviews.length})</h3>
          {reviews.length === 0 ? (
            <p className="no-reviews">No reviews yet</p>
          ) : (
            <div className="reviews-list">
              {reviews.map((review) => (
                <div key={review._id} className="review-item">
                  <Avatar
                    src={review.reviewerId?.avatar?.url}
                    name={review.reviewerId?.name}
                    size="sm"
                  />
                  <div className="review-content">
                    <div className="review-header">
                      <span className="reviewer-name">{review.reviewerId?.name}</span>
                      <Rating value={review.rating} size="sm" />
                    </div>
                    <p className="review-comment">{review.comment}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      <div className="skill-detail-sidebar">
        <Card className="teacher-card">
          <h3>Meet Your Teacher</h3>
          <div className="teacher-info">
            <Avatar
              src={skill.ownerId?.avatar?.url}
              name={skill.ownerId?.name}
              size="xl"
            />
            <h4>{skill.ownerId?.name}</h4>
            <Rating value={skill.ownerId?.rating?.average || 0} size="md" />
            <p className="teacher-bio">{skill.ownerId?.bio || 'No bio yet'}</p>
          </div>

          {skill.ownerId?.badges?.length > 0 && (
            <div className="teacher-badges">
              {skill.ownerId.badges.map((badge, index) => (
                <span key={index} className="teacher-badge" title={badge.name}>
                  {badge.icon}
                </span>
              ))}
            </div>
          )}

          <Button
            variant="outline"
            fullWidth
            icon={MessageCircle}
            onClick={() => navigate(`/profile/${skill.ownerId?._id}`)}
          >
            View Profile
          </Button>
        </Card>
      </div>

      <Modal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        title="Book Session"
      >
        <div className="booking-form">
          <div className="booking-summary">
            <p><strong>{skill.title}</strong></p>
            <p>{skill.creditCost} credits • {skill.duration} min</p>
          </div>

          <Input
            label="Select Date & Time"
            type="datetime-local"
            value={bookingDate}
            onChange={(e) => setBookingDate(e.target.value)}
            min={new Date().toISOString().slice(0, 16)}
            required
          />

          <div className="input-group">
            <label className="input-label">Notes (optional)</label>
            <textarea
              value={bookingNotes}
              onChange={(e) => setBookingNotes(e.target.value)}
              placeholder="What would you like to learn?"
              className="booking-textarea"
              rows={3}
            />
          </div>

          <div className="booking-actions">
            <Button variant="secondary" onClick={() => setBookingModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleBookSession}
              loading={booking}
            >
              Confirm Booking
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default SkillDetail;