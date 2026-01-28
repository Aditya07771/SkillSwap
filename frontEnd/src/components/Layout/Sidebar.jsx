import { NavLink } from 'react-router-dom';
import {
  Home,
  Search,
  BookOpen,
  Calendar,
  MessageCircle,
  Wallet,
  User,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import './Layout.css';

const Sidebar = ({ isOpen }) => {
  const menuItems = [
    { icon: Home, label: 'Dashboard', path: '/dashboard' },
    { icon: Search, label: 'Browse Skills', path: '/skills' },
    { icon: BookOpen, label: 'My Skills', path: '/my-skills' },
    { icon: Calendar, label: 'Sessions', path: '/sessions' },
    { icon: MessageCircle, label: 'Chat', path: '/chat' },
    { icon: Wallet, label: 'Wallet', path: '/wallet' },
    { icon: Sparkles, label: 'AI Matches', path: '/matches' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  return (
    <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
      <div className="sidebar-content">
        <NavLink to="/my-skills" className="sidebar-add-btn">
          <PlusCircle size={20} />
          Add New Skill
        </NavLink>

        <nav className="sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? 'active' : ''}`
              }
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;