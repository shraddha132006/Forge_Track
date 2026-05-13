import React from 'react';
import { Search, Bell } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const TopBar = ({ title = "Dashboard" }) => {
  const { user } = useAuth();
  
  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <header className="h-20 border-b border-border-subtle flex items-center justify-between px-8 sticky top-0 bg-void/80 backdrop-blur-md z-40">
      {/* Breadcrumbs / Title */}
      <div className="flex items-center gap-2">
        <span className="text-fg-tertiary text-body-sm uppercase tracking-wider">Overview /</span>
        <h2 className="text-h2 text-fg-primary">{title}</h2>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-6">
        {/* Search */}
        <div className="relative hidden md:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary" size={18} />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="bg-surface-inset border border-border-default rounded-md pl-10 pr-4 py-2 text-sm w-64 focus:outline-none focus:border-accent-glow transition-all"
          />
        </div>

        {/* Notifications */}
        <button className="relative text-fg-secondary hover:text-fg-primary transition-colors">
          <Bell size={20} strokeWidth={1.75} />
          <span className="absolute top-0 right-0 w-2 h-2 bg-accent-glow rounded-full border-2 border-void"></span>
        </button>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-6 border-l border-border-subtle">
          <div className="text-right hidden sm:block">
            <p className="text-body-sm font-semibold text-fg-primary leading-none">{user?.display_name}</p>
            <p className="text-micro text-fg-tertiary mt-1 uppercase tracking-tighter">{user?.role}</p>
          </div>
          <div className="w-10 h-10 rounded-full bg-surface-raised border border-border-default flex items-center justify-center text-accent-glow font-bold">
            {getInitials(user?.display_name)}
          </div>
        </div>
      </div>
    </header>
  );
};

export default TopBar;
