import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Award, Target, Zap } from 'lucide-react';

const ProgramOverviewCard = () => {
  const [topStudents, setTopStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopStudents = async () => {
      try {
        // This is a simplified aggregate for the dashboard
        // In production, you'd use a RPC or a more complex query
        const { data: attendance } = await supabase
          .from('attendance')
          .select('student_id, present, students(name)');

        const counts = {};
        attendance?.forEach(a => {
          if (!counts[a.student_id]) counts[a.student_id] = { name: a.students.name, present: 0, total: 0 };
          counts[a.student_id].total++;
          if (a.present) counts[a.student_id].present++;
        });

        const sorted = Object.values(counts)
          .map(s => ({ ...s, percent: Math.round((s.present / s.total) * 100) }))
          .sort((a, b) => b.percent - a.percent)
          .slice(0, 3);

        setTopStudents(sorted);
      } catch (error) {
        console.error('Error fetching top students:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopStudents();
  }, []);

  if (loading) {
    return <div className="card-glass p-8 h-[300px] animate-pulse bg-surface-raised/50"></div>;
  }

  return (
    <div className="card-glass p-8 flex flex-col h-full bg-cosmic-glow bg-no-repeat bg-right-top">
      <div className="flex items-center justify-between mb-8">
        <p className="text-label text-fg-tertiary">Program Highlights</p>
        <div className="w-10 h-10 bg-warning-bg border border-warning-border rounded-xl flex items-center justify-center text-warning">
          <Award size={20} />
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-surface-inset border border-border-default flex items-center justify-center text-accent-glow">
            <Target size={24} strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-micro text-fg-tertiary uppercase">Target Met</p>
            <p className="text-body font-semibold text-fg-primary">94% of sessions completed</p>
          </div>
        </div>

        <div className="pt-6 border-t border-border-subtle">
          <p className="text-label text-fg-tertiary mb-4">Top Performers</p>
          <div className="space-y-4">
            {topStudents.map((s, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-surface-raised border border-border-subtle flex items-center justify-center text-micro text-fg-secondary font-bold">
                    #{idx + 1}
                  </div>
                  <span className="text-body-sm text-fg-primary font-medium">{s.name}</span>
                </div>
                <span className="text-body-sm font-bold text-accent-glow text-tabular">{s.percent}%</span>
              </div>
            ))}
          </div>
        </div>

        <button className="w-full mt-4 flex items-center justify-center gap-2 text-micro font-bold text-fg-tertiary hover:text-fg-primary transition-colors uppercase tracking-widest">
          View All Leaderboard <Zap size={14} className="fill-current" />
        </button>
      </div>
    </div>
  );
};

export default ProgramOverviewCard;
