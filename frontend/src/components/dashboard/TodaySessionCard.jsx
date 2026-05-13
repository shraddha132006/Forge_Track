import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Calendar, Clock, MapPin, ArrowRight, Plus } from 'lucide-react';

const TodaySessionCard = () => {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const fetchTodaySession = async () => {
      try {
        const { data, error } = await supabase
          .from('sessions')
          .select('*')
          .eq('date', today)
          .single();

        if (error && error.code !== 'PGRST116') throw error;
        setSession(data);
      } catch (error) {
        console.error('Error fetching today session:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTodaySession();
  }, [today]);

  if (loading) {
    return <div className="card-glass p-8 h-[240px] animate-pulse bg-surface-raised/50"></div>;
  }

  return (
    <div className="card-glass p-8 flex flex-col justify-between h-full relative overflow-hidden group">
      {/* Accent Background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-accent-glow/5 blur-3xl -mr-10 -mt-10 group-hover:bg-accent-glow/10 transition-all"></div>
      
      <div className="space-y-6 relative z-10">
        <div className="flex items-center justify-between">
          <p className="text-label text-fg-tertiary">Today's Session</p>
          <div className="w-10 h-10 bg-surface-raised border border-border-default rounded-xl flex items-center justify-center text-accent-glow">
            <Calendar size={20} />
          </div>
        </div>

        {session ? (
          <div className="space-y-4">
            <h3 className="text-display-sm text-fg-primary leading-tight">{session.topic}</h3>
            <div className="flex flex-wrap gap-4 text-body-sm text-fg-secondary">
              <div className="flex items-center gap-1.5">
                <Clock size={16} /> {session.duration_hours}h
              </div>
              <div className="flex items-center gap-1.5">
                <MapPin size={16} /> {session.session_type}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <h3 className="text-h2 text-fg-secondary">No session scheduled</h3>
            <p className="text-body-sm text-fg-tertiary">Take a breather or schedule a new one.</p>
          </div>
        )}
      </div>

      <div className="pt-8 relative z-10">
        {session ? (
          <button 
            onClick={() => navigate('/attendance')}
            className="w-full bg-fg-primary text-void h-12 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-fg-primary/90 transition-all group/btn"
          >
            Mark Attendance <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>
        ) : (
          <button 
            onClick={() => navigate('/attendance')}
            className="w-full bg-surface-raised text-fg-primary border border-border-default h-12 rounded-lg font-bold text-sm flex items-center justify-center gap-2 hover:bg-surface transition-all group/btn"
          >
            <Plus size={18} /> Schedule Session
          </button>
        )}
      </div>
    </div>
  );
};

export default TodaySessionCard;
