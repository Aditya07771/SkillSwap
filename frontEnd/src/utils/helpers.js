import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';

// Format date
export const formatDate = (date) => {
  const d = new Date(date);
  if (isToday(d)) return `Today at ${format(d, 'h:mm a')}`;
  if (isYesterday(d)) return `Yesterday at ${format(d, 'h:mm a')}`;
  return format(d, 'MMM d, yyyy h:mm a');
};

// Format relative time
export const formatRelativeTime = (date) => {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
};

// Format credits
export const formatCredits = (credits) => {
  return new Intl.NumberFormat().format(credits);
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-gray-100 text-gray-800',
    rejected: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

// Get level color
export const getLevelColor = (level) => {
  const colors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-blue-100 text-blue-800',
    advanced: 'bg-purple-100 text-purple-800',
    expert: 'bg-red-100 text-red-800',
  };
  return colors[level] || 'bg-gray-100 text-gray-800';
};

// Get category icon
export const getCategoryIcon = (category) => {
  const icons = {
    programming: '💻',
    design: '🎨',
    music: '🎵',
    language: '🌍',
    fitness: '💪',
    cooking: '🍳',
    business: '💼',
    photography: '📷',
    writing: '✍️',
    marketing: '📢',
    other: '📚',
  };
  return icons[category] || '📚';
};

// Truncate text
export const truncate = (text, length = 100) => {
  if (!text) return '';
  return text.length > length ? text.slice(0, length) + '...' : text;
};

// Generate avatar placeholder
export const getInitials = (name) => {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
};