import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  Menu,
  X,
  Bell,
  MessageCircle,
  Wallet,
  LogOut,
  User,
  ChevronDown,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { chatAPI } from '../../api/axios';
import Avatar from '../Common/Avatar';
import './Layout.css';

const Navbar = ({ sidebarOpen, setSidebarOpen }) => {
  const { user, logout } = useAuth();
  const { connected } = useSocket();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (user) {
      fetchUnread();
    }
  }, [user]);

  const fetchUnread = async () => {
    try {
      const { data } = await chatAPI.getUnreadCount();
      setUnreadCount(data.data.unreadCount);
    } catch (error) {
      console.error('Failed to fetch unread count');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-left">
        <button
          className="navbar-menu-btn"
          onClick={() => setSidebarOpen(!sidebarOpen)}
        >
          {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
        <Link to="/" className="navbar-logo">
          <span className="logo-icon">🔄</span>
          <span className="logo-text">SkillSwap</span>
        </Link>
      </div>

      {user && (
        <div className="navbar-right">
          <div className="navbar-credits">
            <Wallet size={18} />
            <span>{user.credits} credits</span>
          </div>

          <Link to="/chat" className="navbar-icon-btn">
            <MessageCircle size={22} />
            {unreadCount > 0 && (
              <span className="navbar-badge">{unreadCount}</span>
            )}
          </Link>

          <button className="navbar-icon-btn">
            <Bell size={22} />
          </button>

          <div className="navbar-profile">
            <button
              className="navbar-profile-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <Avatar src={user.avatar?.url} name={user.name} size="sm" />
              <span className="navbar-profile-name">{user.name}</span>
              <ChevronDown size={16} />
            </button>

            {dropdownOpen && (
              <div className="navbar-dropdown">
                <Link
                  to="/profile"
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <User size={18} />
                  Profile
                </Link>
                <Link
                  to="/wallet"
                  className="dropdown-item"
                  onClick={() => setDropdownOpen(false)}
                >
                  <Wallet size={18} />
                  Wallet
                </Link>
                <hr className="dropdown-divider" />
                <button className="dropdown-item danger" onClick={handleLogout}>
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            )}
          </div>

          <span className={`connection-status ${connected ? 'online' : 'offline'}`}>
            {connected ? '●' : '○'}
          </span>
        </div>
      )}
    </nav>
  );
};

export default Navbar;