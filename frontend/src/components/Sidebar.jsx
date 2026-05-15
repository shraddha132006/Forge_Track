import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Users, 
  BookOpen, 
  Upload, 
  Settings, 
  LogOut,
  ChevronLeft,
  UserCheck,
  Calendar
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Sidebar = () => {
  const { user, isMentor, isStudent, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const mentorLinks = [
    { label: 'Overview', items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' }
    ]},
    { label: 'Activity', items: [
      { to: '/attendance', icon: CheckSquare, label: 'Mark Attendance' },
      { to: '/history', icon: Users, label: 'Student History' },
      { to: '/materials', icon: BookOpen, label: 'Materials' }
    ]},
    { label: 'Data', items: [
      { to: '/upload', icon: Upload, label: 'Upload CSV' }
    ]}
  ];

  const studentLinks = [
    { label: 'My Portal', items: [
      { to: '/student-portal', icon: LayoutDashboard, label: 'Dashboard' },
      { to: '/me/attendance', icon: UserCheck, label: 'My Attendance' },
      { to: '/me/upcoming', icon: Calendar, label: 'Upcoming' },
      { to: '/me/materials', icon: BookOpen, label: 'Materials' }
    ]}
  ];

  const sections = isMentor ? mentorLinks : studentLinks;

  return (
    <aside className="w-[260px] h-screen bg-canvas border-r border-border-subtle flex flex-col py-8 px-4 fixed left-0 top-0 z-50">
      {/* Logo */}
      <div className="flex items-center justify-between mb-10 px-2">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-accent-glow rounded-lg flex items-center justify-center">
            <span className="text-fg-primary font-bold">F</span>
          </div>
          <span className="font-display font-bold text-xl tracking-tight">ForgeTrack</span>
        </div>
        <button className="text-fg-tertiary hover:text-fg-primary transition-colors">
          <ChevronLeft size={18} />
        </button>
      </div>

      {/* User Welcome */}
      <div className="mb-10 px-2">
        <p className="text-label text-fg-tertiary mb-1">Welcome Back,</p>
        <p className="text-body font-semibold text-fg-primary truncate">{user?.display_name || 'User'}</p>
        <p className="text-micro text-fg-tertiary mt-1">Role: {user?.role}</p>
      </div>

      {/* Nav Sections */}
      <nav className="flex-1 space-y-8 overflow-y-auto no-scrollbar">
        {sections.map((section) => (
          <div key={section.label} className="space-y-2">
            <p className="text-label text-fg-tertiary px-2 mb-4">{section.label}</p>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `
                    flex items-center gap-3 h-11 px-3 rounded-lg transition-all
                    ${isActive 
                      ? 'bg-surface-raised text-fg-primary border-l-2 border-accent-glow' 
                      : 'text-fg-secondary hover:bg-surface hover:text-fg-primary'}
                  `}
                >
                  <item.icon size={20} strokeWidth={1.75} />
                  <span className="text-body font-medium">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="mt-auto pt-6 space-y-1">
        <NavLink
          to="/settings"
          className={({ isActive }) => `
            flex items-center gap-3 h-11 px-3 rounded-lg transition-all
            ${isActive 
              ? 'bg-surface-raised text-fg-primary' 
              : 'text-fg-secondary hover:bg-surface hover:text-fg-primary'}
          `}
        >
          <Settings size={20} strokeWidth={1.75} />
          <span className="text-body font-medium">Settings</span>
        </NavLink>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 h-11 px-3 rounded-lg text-fg-secondary hover:bg-danger-bg hover:text-danger transition-all"
        >
          <LogOut size={20} strokeWidth={1.75} />
          <span className="text-body font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
