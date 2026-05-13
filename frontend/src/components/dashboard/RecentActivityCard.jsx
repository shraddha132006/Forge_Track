import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { History, FileUp, CheckSquare, Clock } from 'lucide-react';

const RecentActivityCard = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        // Fetch last 5 attendance updates
        const { data: attendance } = await supabase
          .from('attendance')
          .select('marked_at, marked_by, sessions(topic)')
          .order('marked_at', { ascending: false })
          .limit(5);

        // Fetch last 5 imports
        const { data: imports } = await supabase
          .from('import_log')
          .select('uploaded_at, uploaded_by, filename')
          .order('uploaded_at', { ascending: false })
          .limit(5);

        const combined = [
          ...(attendance?.map(a => ({
            type: 'attendance',
            time: a.marked_at,
            user: a.marked_by,
            detail: `Marked for ${a.sessions.topic}`
          })) || []),
          ...(imports?.map(i => ({
            type: 'import',
            time: i.uploaded_at,
            user: i.uploaded_by,
            detail: `Imported ${i.filename}`
          })) || [])
        ]
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 6);

        setActivities(combined);
      } catch (error) {
        console.error('Error fetching activity:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
  }, []);

  const formatTime = (iso) => {
    const date = new Date(iso);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return <div className="card-glass p-8 h-[300px] animate-pulse bg-surface-raised/50"></div>;
  }

  return (
    <div className="card-glass p-8 flex flex-col h-full overflow-hidden">
      <div className="flex items-center justify-between mb-8">
        <p className="text-label text-fg-tertiary">Recent Activity</p>
        <div className="w-10 h-10 bg-surface-raised border border-border-default rounded-xl flex items-center justify-center text-fg-secondary">
          <History size={20} />
        </div>
      </div>

      <div className="space-y-6 overflow-y-auto no-scrollbar">
        {activities.length > 0 ? (
          activities.map((act, idx) => (
            <div key={idx} className="flex gap-4 group">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  act.type === 'import' ? 'bg-accent-glow/10 text-accent-glow' : 'bg-success-bg text-success'
                }`}>
                  {act.type === 'import' ? <FileUp size={16} /> : <CheckSquare size={16} />}
                </div>
                {idx < activities.length - 1 && (
                  <div className="w-px h-full bg-border-subtle mt-2 group-last:hidden"></div>
                )}
              </div>
              <div className="pb-6">
                <p className="text-body-sm font-semibold text-fg-primary leading-tight">{act.detail}</p>
                <div className="flex items-center gap-3 mt-1.5 text-micro text-fg-tertiary">
                  <span className="flex items-center gap-1"><Clock size={12} /> {formatTime(act.time)}</span>
                  <span className="flex items-center gap-1">• By {act.user}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center text-fg-tertiary">
            <p className="text-body-sm">No recent activity found.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentActivityCard;
