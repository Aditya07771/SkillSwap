import { Search, Filter } from 'lucide-react';
// import './Skills.css';

const SkillFilters = ({ filters, setFilters }) => {
  const categories = [
    { value: '', label: 'All Categories' },
    { value: 'programming', label: 'Programming' },
    { value: 'design', label: 'Design' },
    { value: 'music', label: 'Music' },
    { value: 'language', label: 'Language' },
    { value: 'fitness', label: 'Fitness' },
    { value: 'business', label: 'Business' },
    { value: 'other', label: 'Other' },
  ];

  const levels = [
    { value: '', label: 'All Levels' },
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
    { value: 'expert', label: 'Expert' },
  ];

  const handleChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="skill-filters">
      <div className="filter-search">
        <Search size={20} className="filter-search-icon" />
        <input
          type="text"
          placeholder="Search skills..."
          value={filters.search}
          onChange={(e) => handleChange('search', e.target.value)}
          className="filter-search-input"
        />
      </div>

      <select
        value={filters.category}
        onChange={(e) => handleChange('category', e.target.value)}
        className="filter-select"
      >
        {categories.map((cat) => (
          <option key={cat.value} value={cat.value}>
            {cat.label}
          </option>
        ))}
      </select>

      <select
        value={filters.level}
        onChange={(e) => handleChange('level', e.target.value)}
        className="filter-select"
      >
        {levels.map((lvl) => (
          <option key={lvl.value} value={lvl.value}>
            {lvl.label}
          </option>
        ))}
      </select>

      <select
        value={filters.sortBy}
        onChange={(e) => handleChange('sortBy', e.target.value)}
        className="filter-select"
      >
        <option value="createdAt">Newest First</option>
        <option value="rating.average">Top Rated</option>
        <option value="creditCost">Price: Low to High</option>
        <option value="sessionCount">Most Popular</option>
      </select>
    </div>
  );
};

export default SkillFilters;