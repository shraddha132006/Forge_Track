import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Calendar, Users, Percent, BookOpen } from 'lucide-react';

const StatStrip = () => {
  const [stats, setStats] = useState({
    totalSessions: 0,
    avgAttendance: 0,
    activeStudents: 0,
    lastSession: '—'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [sessionsRes, studentsRes, attendanceRes] = await Promise.all([
          supabase.from('sessions').select('id, date', { count: 'exact' }).order('date', { ascending: false }),
          supabase.from('students').select('id', { count: 'exact' }).eq('is_active', true),
          supabase.from('attendance').select('present')
        ]);

        const totalSessions = sessionsRes.count || 0;
        const activeStudents = studentsRes.count || 0;
        const lastSession = sessionsRes.data?.[0]?.date || '—';
        
        const presentCount = attendanceRes.data?.filter(a => a.present).length || 0;
        const totalRecords = attendanceRes.data?.length || 0;
        const avgAttendance = totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0;

        setStats({ totalSessions, avgAttendance, activeStudents, lastSession });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const items = [
    { label: 'Total Sessions', value: stats.totalSessions, icon: Calendar },
    { label: 'Avg Attendance', value: `${stats.avgAttendance}%`, icon: Percent },
    { label: 'Active Students', value: stats.activeStudents, icon: Users },
    { label: 'Last Session', value: stats.lastSession, icon: BookOpen }
  ];

  return (
    <div className="flex items-center overflow-x-auto no-scrollbar border-y border-border-subtle py-4 px-2 mb-10 gap-10">
      {items.map((item, index) => (
        <div key={item.label} className="flex items-center gap-3 shrink-0">
          <item.icon size={18} className="text-fg-tertiary" strokeWidth={1.75} />
          <div className="flex flex-col">
            <span className="text-label text-fg-tertiary">{item.label}</span>
            <span className="text-body-lg font-semibold text-tabular text-fg-primary">
              {loading ? <span className="w-12 h-4 bg-surface-raised rounded animate-pulse inline-block"></span> : item.value}
            </span>
          </div>
          {index < items.length - 1 && (
            <div className="h-8 w-px bg-border-subtle ml-6"></div>
          )}
        </div>
      ))}
    </div>
  );
};

export default StatStrip;
