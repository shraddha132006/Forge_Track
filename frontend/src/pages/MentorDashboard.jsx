import React from 'react';
import Layout from '../components/Layout';
import StatStrip from '../components/dashboard/StatStrip';
import TodaySessionCard from '../components/dashboard/TodaySessionCard';
import TodayAttendanceCard from '../components/dashboard/TodayAttendanceCard';
import ProgramOverviewCard from '../components/dashboard/ProgramOverviewCard';
import RecentActivityCard from '../components/dashboard/RecentActivityCard';
import { useAuth } from '../hooks/useAuth';
import { Sparkles } from 'lucide-react';

const MentorDashboard = () => {
  const { user } = useAuth();

  return (
    <Layout title="Dashboard">
      <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-display-md text-fg-primary flex items-center gap-3">
              Welcome Back, {(user?.display_name || 'Mentor').split(' ')[0]} <Sparkles className="text-warning fill-warning/20 animate-pulse" size={28} />
            </h1>
            <p className="text-body-lg text-fg-secondary">
              Everything looks good today. You have a session in 2 hours.
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-surface-raised border border-border-default p-1.5 rounded-xl">
            <button className="px-4 py-2 bg-surface text-fg-primary rounded-lg text-sm font-semibold shadow-sm">Real-time</button>
            <button className="px-4 py-2 text-fg-tertiary hover:text-fg-secondary transition-colors text-sm font-semibold">Weekly</button>
            <button className="px-4 py-2 text-fg-tertiary hover:text-fg-secondary transition-colors text-sm font-semibold">Monthly</button>
          </div>
        </div>

        {/* Global Stats Bar */}
        <StatStrip />

        {/* Primary Grid (Session & Attendance) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <TodaySessionCard />
          <TodayAttendanceCard />
        </div>

        {/* Secondary Grid (Analytics & Activity) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <ProgramOverviewCard />
          <RecentActivityCard />
        </div>

        {/* Footer Info */}
        <div className="pt-8 text-center">
          <p className="text-micro text-fg-tertiary uppercase tracking-[0.2em]">
            Powered by ForgeSync AI Engine • Data synced 2m ago
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default MentorDashboard;
