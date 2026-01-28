import { useState, useEffect } from 'react';
import { skillAPI } from '../api/axios';
import SkillCard from '../components/Skills/SkillCard';
import SkillFilters from '../components/Skills/SkillFilters';
import Loader from '../components/Common/Loader';
// import './Skills.css';

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    level: '',
    sortBy: 'createdAt',
  });
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });

  useEffect(() => {
    fetchSkills();
  }, [filters]);

  const fetchSkills = async () => {
    setLoading(true);
    try {
      const { data } = await skillAPI.getSkills({
        ...filters,
        page: pagination.page,
        limit: 12,
      });
      setSkills(data.data);
      setPagination({
        page: data.pagination.currentPage,
        totalPages: data.pagination.totalPages,
      });
    } catch (error) {
      console.error('Failed to fetch skills');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="skills-page">
      <header className="page-header">
        <h1>🎯 Browse Skills</h1>
        <p>Discover skills to learn from our community</p>
      </header>

      <SkillFilters filters={filters} setFilters={setFilters} />

      {loading ? (
        <div className="skills-loading">
          <Loader size="lg" />
        </div>
      ) : skills.length === 0 ? (
        <div className="skills-empty">
          <h3>No skills found</h3>
          <p>Try adjusting your filters</p>
        </div>
      ) : (
        <div className="skills-grid">
          {skills.map((skill) => (
            <SkillCard key={skill._id} skill={skill} />
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={pagination.page === 1}
            onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
          >
            Previous
          </button>
          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            disabled={pagination.page === pagination.totalPages}
            onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default Skills;