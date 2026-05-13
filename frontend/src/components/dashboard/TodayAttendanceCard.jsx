import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { UserMinus, CheckCircle2, TrendingUp } from 'lucide-react';

const TodayAttendanceCard = () => {
  const [data, setData] = useState({
    present: 0,
    total: 0,
    absentees: []
  });
  const [loading, setLoading] = useState(true);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        // 1. Get today's session ID
        const { data: session } = await supabase
          .from('sessions')
          .select('id')
          .eq('date', today)
          .single();

        if (!session) {
          setData({ present: 0, total: 0, absentees: [] });
          return;
        }

        // 2. Get total students count
        const { count: totalCount } = await supabase
          .from('students')
          .select('id', { count: 'exact' })
          .eq('is_active', true);

        // 3. Get attendance records for today
        const { data: records } = await supabase
          .from('attendance')
          .select('student_id, present, students(name, usn)')
          .eq('session_id', session.id);

        const presentCount = records?.filter(r => r.present).length || 0;
        const absentees = records?.filter(r => !r.present).map(r => r.students.name) || [];

        setData({ present: presentCount, total: totalCount || 0, absentees });
      } catch (error) {
        console.error('Error fetching today attendance:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAttendance();
  }, [today]);

  const percentage = data.total > 0 ? Math.round((data.present / data.total) * 100) : 0;

  if (loading) {
    return <div className="card-glass p-8 h-[240px] animate-pulse bg-surface-raised/50"></div>;
  }

  return (
    <div className="card-glass p-8 flex flex-col h-full">
      <div className="flex items-center justify-between mb-8">
        <p className="text-label text-fg-tertiary">Live Attendance</p>
        <div className="w-10 h-10 bg-success-bg border border-success-border rounded-xl flex items-center justify-center text-success">
          <TrendingUp size={20} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <h3 className="text-display-md text-fg-primary leading-none text-tabular">{percentage}%</h3>
            <p className="text-body-sm text-fg-secondary mt-2">
              {data.present} of {data.total} students present
            </p>
          </div>
          <div className="text-right">
            <span className="text-micro text-fg-tertiary uppercase tracking-wider">Status</span>
            <p className="text-body-sm font-semibold text-success flex items-center gap-1.5 justify-end mt-1">
              <CheckCircle2 size={16} /> Healthy
            </p>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="h-3 w-full bg-surface-raised rounded-full overflow-hidden border border-border-subtle">
          <div 
            className="h-full bg-accent-glow shadow-[0_0_12px_rgba(99,102,241,0.5)] transition-all duration-1000"
            style={{ width: `${percentage}%` }}
          ></div>
        </div>

        {/* Absentees Peek */}
        {data.absentees.length > 0 && (
          <div className="pt-4 border-t border-border-subtle">
            <div className="flex items-center gap-2 text-micro text-fg-tertiary uppercase mb-2">
              <UserMinus size={12} /> Absentees ({data.absentees.length})
            </div>
            <p className="text-body-sm text-fg-secondary truncate">
              {data.absentees.slice(0, 3).join(', ')}
              {data.absentees.length > 3 && ` +${data.absentees.length - 3} more`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TodayAttendanceCard;
