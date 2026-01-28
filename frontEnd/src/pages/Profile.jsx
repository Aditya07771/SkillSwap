import { useState, useEffect } from 'react';
import { 
  User, Mail, Edit2, Save, X, Camera, Star, 
  Award, BookOpen, Calendar, Loader2 
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import { userAPI } from '../api/axios';
// import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateProfile, fetchUser } = useAuthStore();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    skillsWanted: '',
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        skillsWanted: user.skillsWanted?.join(', ') || '',
      });
    }
    loadStats();
  }, [user]);

  const loadStats = async () => {
    try {
      const response = await userAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const result = await updateProfile({
      name: formData.name,
      bio: formData.bio,
      skillsWanted: formData.skillsWanted.split(',').map(s => s.trim()).filter(Boolean),
    });

    if (result.success) {
      toast.success('Profile updated successfully!');
      setIsEditing(false);
      fetchUser();
    } else {
      toast.error(result.error || 'Failed to update profile');
    }
    setIsLoading(false);
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      await userAPI.updateAvatar(formData);
      toast.success('Avatar updated!');
      fetchUser();
    } catch (error) {
      toast.error('Failed to update avatar');
    }
  };

  if (!user) {
    // return <Loading />;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold">My Profile</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {/* Profile Card */}
        <div className="md:col-span-2">
          <div className="card">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center gap-4">
                {/* Avatar */}
                <div className="relative">
                  <img
                    src={user.avatar?.url || `https://ui-avatars.com/api/?name=${user.name}&size=100`}
                    alt={user.name}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                  <label className="absolute bottom-0 right-0 w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-700">
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <h2 className="text-xl font-bold">{user.name}</h2>
                  <p className="text-gray-500">{user.email}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="font-medium">{user.rating?.average?.toFixed(1) || '0.0'}</span>
                    <span className="text-gray-500">({user.rating?.count || 0} reviews)</span>
                  </div>
                </div>
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn btn-secondary"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
              )}
            </div>

            {/* Edit Form */}
            {isEditing ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="input"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bio
                  </label>
                  <textarea
                    name="bio"
                    value={formData.bio}
                    onChange={handleChange}
                    rows={4}
                    className="input"
                    placeholder="Tell others about yourself..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Skills You Want to Learn (comma separated)
                  </label>
                  <input
                    type="text"
                    name="skillsWanted"
                    value={formData.skillsWanted}
                    onChange={handleChange}
                    className="input"
                    placeholder="React, Guitar, Spanish..."
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="btn btn-secondary flex-1"
                  >
                    <X className="w-4 h-4" />
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary flex-1"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Save className="w-4 h-4" />
                    )}
                    Save Changes
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                {/* Bio */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">Bio</h3>
                  <p className="text-gray-700">
                    {user.bio || 'No bio added yet'}
                  </p>
                </div>

                {/* Skills Wanted */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-2">
                    Skills I Want to Learn
                  </h3>
                  {user.skillsWanted?.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {user.skillsWanted.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500">No skills added yet</p>
                  )}
                </div>

                {/* Member Since */}
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-1">
                    Member Since
                  </h3>
                  <p className="text-gray-700 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats Card */}
          <div className="card">
            <h3 className="font-semibold mb-4">Statistics</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Sessions Taught</span>
                <span className="font-medium">{stats?.sessions?.taught || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Sessions Learned</span>
                <span className="font-medium">{stats?.sessions?.learned || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Skills Offered</span>
                <span className="font-medium">{stats?.skillsOffered || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Reviews Received</span>
                <span className="font-medium">{stats?.reviews?.received || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Credits Earned</span>
                <span className="font-medium text-green-600">+{stats?.credits?.earned || 0}</span>
              </div>
            </div>
          </div>

          {/* Badges Card */}
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              Badges ({user.badges?.length || 0})
            </h3>
            {user.badges?.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {user.badges.map((badge, index) => (
                  <div
                    key={index}
                    className="flex flex-col items-center p-2 bg-gray-50 rounded-lg"
                    title={badge.name}
                  >
                    <span className="text-2xl">{badge.icon}</span>
                    <span className="text-xs text-gray-600 mt-1 text-center">
                      {badge.name}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                Complete sessions to earn badges!
              </p>
            )}
          </div>

          {/* Skills Offered */}
          <div className="card">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-600" />
              Skills Offered ({user.skillsOffered?.length || 0})
            </h3>
            {user.skillsOffered?.length > 0 ? (
              <div className="space-y-2">
                {user.skillsOffered.map((skill) => (
                  <div
                    key={skill._id}
                    className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
                  >
                    <span className="text-sm font-medium">{skill.title}</span>
                    <span className="text-xs text-primary-600">
                      {skill.creditCost} credits
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">
                No skills offered yet
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;