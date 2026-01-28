import { Star } from 'lucide-react';
import './Common.css';

const Rating = ({ value, onChange, readonly = true, size = 'sm' }) => {
  const stars = [1, 2, 3, 4, 5];

  return (
    <div className={`rating rating-${size}`}>
      {stars.map((star) => (
        <Star
          key={star}
          size={size === 'sm' ? 16 : size === 'md' ? 20 : 24}
          className={`rating-star ${star <= value ? 'filled' : ''} ${!readonly ? 'clickable' : ''}`}
          onClick={() => !readonly && onChange && onChange(star)}
          fill={star <= value ? '#f59e0b' : 'none'}
          stroke={star <= value ? '#f59e0b' : '#d1d5db'}
        />
      ))}
      {readonly && value > 0 && (
        <span className="rating-value">{value.toFixed(1)}</span>
      )}
    </div>
  );
};

export default Rating;