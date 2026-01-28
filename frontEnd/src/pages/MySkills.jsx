import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, EyeOff, Star, Clock, Coins, Users } from 'lucide-react';
import useSkillStore from '../store/skillStore';
// import SkillForm from '../components/skills/SkillForm';
import Modal from '../components/common/Modal';
import Loading from '../components/common/Loading';
import { getCategoryIcon, getLevelColor } from '../utils/helpers';
import toast from 'react-hot-toast';

const MySkills = () => {
  const { mySkills, isLoading, fetchMySkills, createSkill, updateSkill, deleteSkill } = useSkillStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchMySkills();
  }, []);

  // Create skill
  const handleCreate = async (data) => {
    setIsSubmitting(true);
    const result = await createSkill(data);
    if (result.success) {
      toast.success('Skill created!');
      setIsModalOpen(false);
    } else {
      toast.error(result.error || 'Failed to create');
    }
    setIsSubmitting(false);
  };

  // Update skill
  const handleUpdate = async (data) => {
    setIsSubmitting(true);
    const result = await updateSkill(editingSkill._id, data);
    if (result.success) {
      toast.success('Skill updated!');
      setEditingSkill(null);
    } else {
      toast.error(result.error || 'Failed to update');
    }
    setIsSubmitting(false);
  };

  // Delete skill
  const handleDelete = async (id) => {
    if (!confirm('Delete this skill?')) return;
    const result = await deleteSkill(id);
    if (result.success) {
      toast.success('Skill deleted');
    } else {
      toast.error(result.error || 'Failed to delete');
    }
  };

  // Toggle active status
  const handleToggle = async (skill) => {
    const result = await updateSkill(skill._id, { isActive: !skill.isActive });
    if (result.success) {
      toast.success(skill.isActive ? 'Deactivated' : 'Activated');
    }
  };

  if (isLoading) return <Loading />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">My Skills</h1>
          <p className="text-gray-600">Manage skills you offer to teach</p>
        </div>
        <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
          <Plus className="w-5 h-5" />
          Add Skill
        </button>
      </div>

      {/* Skills Grid */}
      {mySkills.length === 0 ? (
        <div className="card text-center py-12">
          <h3 className="text-lg font-medium mb-2">No skills yet</h3>
          <p className="text-gray-500 mb-4">Create your first skill to start teaching!</p>
          <button onClick={() => setIsModalOpen(true)} className="btn btn-primary">
            <Plus className="w-5 h-5" />
            Create Skill
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {mySkills.map((skill) => (
            <div key={skill._id} className={`card ${!skill.isActive ? 'opacity-60' : ''}`}>
              {/* Header */}
              <div className="flex items-start gap-3 mb-3">
                <span className="text-3xl">{getCategoryIcon(skill.category)}</span>
                <div className="flex-1">
                  <h3 className="font-semibold">{skill.title}</h3>
                  <div className="flex gap-2 mt-1">
                    <span className={`badge text-xs ${getLevelColor(skill.level)}`}>
                      {skill.level}
                    </span>
                    {!skill.isActive && (
                      <span className="badge badge-warning text-xs">Inactive</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Description */}
              <p className="text-gray-600 text-sm mb-4 line-clamp-2">{skill.description}</p>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  {skill.rating?.average?.toFixed(1) || '0.0'}
                </span>
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" />
                  {skill.sessionCount || 0}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {skill.duration}m
                </span>
                <span className="flex items-center gap-1 text-primary-600 font-medium ml-auto">
                  <Coins className="w-4 h-4" />
                  {skill.creditCost}
                </span>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t">
                <button
                  onClick={() => handleToggle(skill)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                  title={skill.isActive ? 'Deactivate' : 'Activate'}
                >
                  {skill.isActive ? (
                    <Eye className="w-5 h-5 text-green-600" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-gray-400" />
                  )}
                </button>
                <button
                  onClick={() => setEditingSkill(skill)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <Edit2 className="w-5 h-5 text-gray-600" />
                </button>
                <button
                  onClick={() => handleDelete(skill._id)}
                  className="p-2 hover:bg-red-50 rounded-lg"
                >
                  <Trash2 className="w-5 h-5 text-red-600" />
                </button>
                <Link
                  to={`/skills/${skill._id}`}
                  className="btn btn-primary py-2 text-sm ml-auto"
                >
                  View
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Skill"
        size="lg"
      >
        {/* <SkillForm onSubmit={handleCreate} isLoading={isSubmitting} /> */}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingSkill}
        onClose={() => setEditingSkill(null)}
        title="Edit Skill"
        size="lg"
      >
        {editingSkill && (
          <SkillForm
            initialData={editingSkill}
            onSubmit={handleUpdate}
            isLoading={isSubmitting}
          />
        )}
      </Modal>
    </div>
  );
};

export default MySkills;