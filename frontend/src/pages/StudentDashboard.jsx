import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import {
  TrendingUp,
  Calendar,
  FileText,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Video,
  Link as LinkIcon,
  User,
} from 'lucide-react';

const StudentDashboard = () => {
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(true);
  const [student, setStudent] = useState(null);
  const [stats, setStats] = useState({ percent: 0, present: 0, total: 0 });
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    if (user?.display_name) {
      fetchStudentData(user.display_name);
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchStudentData = async (usn) => {
    setLoading(true);
    try {
      // 1. Get Student Info
      const { data: stData, error: stError } = await supabase
        .from('students')
        .select('*')
        .eq('usn', usn)
        .single();

      if (stError || !stData) {
        setLoading(false);
        return;
      }
      setStudent(stData);

      // 2. Get Attendance History
      const { data: attData } = await supabase
        .from('attendance')
        .select('present, marked_at, sessions(date, topic)')
        .eq('student_id', stData.id)
        .order('marked_at', { ascending: false })
        .limit(10);

      setHistory(attData || []);

      // Calculate Stats
      const { data: allAttData } = await supabase
        .from('attendance')
        .select('present')
        .eq('student_id', stData.id);
        
      if (allAttData) {
        const present = allAttData.filter(a => a.present).length;
        const total = allAttData.length;
        const percent = total > 0 ? Math.round((present / total) * 100) : 0;
        setStats({ percent, present, total });
      }

      // 3. Get Upcoming Sessions
      const today = new Date().toISOString().split('T')[0];
      const { data: sessData } = await supabase
        .from('sessions')
        .select('*')
        .gte('date', today)
        .order('date', { ascending: true })
        .limit(5);
        
      setUpcomingSessions(sessData || []);

      // 4. Get Materials
      const { data: matData } = await supabase
        .from('materials')
        .select('*, sessions(topic)')
        .order('created_at', { ascending: false })
        .limit(5);
        
      setMaterials(matData || []);

    } catch (error) {
      console.error('Error fetching student dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'recording': return <Video className="text-danger" size={20} />;
      case 'document': return <FileText className="text-warning" size={20} />;
      case 'link': return <LinkIcon className="text-success" size={20} />;
      default: return <FileText className="text-accent-glow" size={20} />;
    }
  };

  if (loading) {
    return (
      <Layout title="Dashboard">
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-12 h-12 border-4 border-surface-raised border-t-accent-glow rounded-full animate-spin"></div>
          <p className="text-body-sm text-fg-tertiary">Loading your dashboard...</p>
        </div>
      </Layout>
    );
  }

  if (!student) {
    return (
      <Layout title="Dashboard">
        <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-20 h-20 bg-surface-raised rounded-full flex items-center justify-center border border-border-default">
            <User size={32} className="text-fg-tertiary" />
          </div>
          <h3 className="text-h3 text-fg-secondary">Student profile not found</h3>
          <p className="text-body-sm text-fg-tertiary">We couldn't find a student record matching your USN ({user?.display_name || 'unknown'}).</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Dashboard">
      <div className="space-y-8 max-w-6xl mx-auto animate-in fade-in duration-500">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-display-md text-fg-primary flex items-center gap-3">
              Welcome, {student.name.split(' ')[0]}
            </h1>
            <p className="text-body-lg text-fg-secondary font-mono">
              USN: {student.usn} • Batch: {student.batch}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Attendance & Upcoming */}
          <div className="lg:col-span-1 space-y-8">
            
            {/* Attendance Card */}
            <div className="card-glass p-8 space-y-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-accent-glow"></div>
              <div className="flex items-center justify-between">
                <p className="text-label text-fg-tertiary">Overall Attendance</p>
                <TrendingUp size={18} className="text-success" />
              </div>
              <div className="flex flex-col items-center py-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90">
                    <circle cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8" className="text-surface-raised" />
                    <circle cx="64" cy="64" r="58" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray={364.4} strokeDashoffset={364.4 - (364.4 * stats.percent / 100)} className="text-accent-glow transition-all duration-1000" />
                  </svg>
                  <span className="absolute text-h2 text-tabular text-fg-primary">{stats.percent}%</span>
                </div>
                <p className="text-body-sm text-fg-secondary mt-6 font-medium">
                  {stats.present} / {stats.total} Sessions Attended
                </p>
              </div>
            </div>

            {/* Upcoming Sessions Card */}
            <div className="card-glass p-6 flex flex-col h-auto">
              <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
                <h3 className="text-h3 text-fg-primary flex items-center gap-2">
                  <Calendar size={18} className="text-accent-glow" /> Upcoming Sessions
                </h3>
              </div>
              <div className="flex-1 space-y-4">
                {upcomingSessions.length > 0 ? (
                  upcomingSessions.map(session => (
                    <div key={session.id} className="p-4 bg-surface-inset rounded-xl border border-border-subtle hover:border-accent-glow/30 transition-colors">
                      <p className="text-body-sm font-bold text-fg-primary">{session.topic}</p>
                      <p className="text-micro text-fg-tertiary mt-2 font-mono uppercase">{session.date}</p>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center opacity-70">
                    <p className="text-body-sm text-fg-tertiary">No upcoming sessions scheduled.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: History & Materials */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Recent Attendance History */}
            <div className="card-glass overflow-hidden flex flex-col">
              <div className="p-6 border-b border-border-subtle flex items-center justify-between bg-surface-raised/30">
                <h3 className="text-h3 text-fg-primary flex items-center gap-2">
                  <CheckCircle2 size={18} className="text-accent-glow" /> Recent History
                </h3>
              </div>
              <div className="flex-1">
                {history.length > 0 ? (
                  <table className="w-full border-collapse">
                    <tbody className="divide-y divide-border-subtle">
                      {history.map((row, idx) => (
                        <tr key={idx} className="hover:bg-surface-raised/30 transition-colors">
                          <td className="py-4 px-6">
                            <p className="text-body-sm font-semibold text-fg-primary">{row.sessions?.topic}</p>
                            <p className="text-micro text-fg-tertiary mt-1 font-mono uppercase">{row.sessions?.date}</p>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-micro font-bold border ${
                              row.present 
                                ? 'bg-success-bg border-success-border text-success' 
                                : 'bg-danger-bg border-danger-border text-danger'
                            }`}>
                              {row.present ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                              {row.present ? 'PRESENT' : 'ABSENT'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-12 text-center opacity-70">
                    <p className="text-body-sm text-fg-tertiary">No attendance history available.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Recent Materials */}
            <div className="card-glass p-6">
              <div className="flex items-center justify-between border-b border-border-subtle pb-4 mb-4">
                <h3 className="text-h3 text-fg-primary flex items-center gap-2">
                  <FileText size={18} className="text-accent-glow" /> Recent Materials
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {materials.length > 0 ? (
                  materials.map(mat => (
                    <div key={mat.id} className="p-5 bg-surface-inset rounded-xl border border-border-subtle flex flex-col justify-between group hover:border-accent-glow/30 transition-colors">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getIcon(mat.type)}
                        </div>
                        <div>
                          <p className="text-body-sm font-bold text-fg-primary line-clamp-1">{mat.title}</p>
                          <p className="text-micro text-fg-tertiary mt-1">{mat.sessions?.topic}</p>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-border-default flex justify-between items-center">
                        <span className="text-micro text-fg-tertiary uppercase font-bold">{mat.type}</span>
                        <a 
                          href={mat.url} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex items-center gap-1.5 text-xs font-bold text-accent-glow hover:underline group/link"
                        >
                          Access <ExternalLink size={12} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                        </a>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full py-8 text-center opacity-70">
                    <p className="text-body-sm text-fg-tertiary">No materials available yet.</p>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </Layout>
  );
};

export default StudentDashboard;
