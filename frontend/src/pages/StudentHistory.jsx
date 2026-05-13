import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { 
  Search, 
  User, 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  TrendingUp,
  Download,
  Filter
} from 'lucide-react';

const StudentHistory = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [student, setStudent] = useState(null);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ percent: 0, present: 0, total: 0 });
  const [loading, setLoading] = useState(false);
  const [allStudents, setAllStudents] = useState([]);

  useEffect(() => {
    // Prefetch student names for autocomplete
    const fetchStudents = async () => {
      const { data } = await supabase.from('students').select('id, name, usn').order('name');
      setAllStudents(data || []);
    };
    fetchStudents();
  }, []);

  const searchStudent = async (id) => {
    setLoading(true);
    try {
      // 1. Get Student Info
      const { data: stData } = await supabase
        .from('students')
        .select('*')
        .eq('id', id)
        .single();
      
      setStudent(stData);

      // 2. Get Attendance History
      const { data: attData } = await supabase
        .from('attendance')
        .select('present, marked_at, sessions(date, topic)')
        .eq('student_id', id)
        .order('marked_at', { ascending: false });

      setHistory(attData || []);

      // 3. Calc Stats
      const present = attData?.filter(a => a.present).length || 0;
      const total = attData?.length || 0;
      const percent = total > 0 ? Math.round((present / total) * 100) : 0;
      setStats({ percent, present, total });

    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Student History">
      <div className="space-y-8 max-w-6xl mx-auto animate-in fade-in duration-500">
        
        {/* Search Bar */}
        <div className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-fg-tertiary" size={20} />
          <input 
            type="text" 
            placeholder="Search by Name or USN..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-surface-raised border border-border-default rounded-2xl pl-12 pr-4 py-4 text-body-lg focus:outline-none focus:border-accent-glow focus:ring-4 focus:ring-accent-glow/10 transition-all shadow-2xl"
          />
          
          {/* Dropdown Suggestions */}
          {searchTerm.length > 1 && !student && (
            <div className="absolute top-full left-0 w-full mt-2 card-glass overflow-hidden z-50 max-h-60 overflow-y-auto">
              {allStudents
                .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.usn.includes(searchTerm))
                .map(s => (
                  <button 
                    key={s.id}
                    onClick={() => { setSearchTerm(s.name); searchStudent(s.id); }}
                    className="w-full text-left px-6 py-4 hover:bg-surface-raised transition-colors border-b border-border-subtle last:border-0 flex justify-between"
                  >
                    <span className="font-medium text-fg-primary">{s.name}</span>
                    <span className="text-micro text-fg-tertiary font-mono">{s.usn}</span>
                  </button>
                ))
              }
            </div>
          )}
        </div>

        {!student ? (
          <div className="flex flex-col items-center justify-center py-20 text-center space-y-4 opacity-50">
            <div className="w-20 h-20 bg-surface-raised rounded-full flex items-center justify-center border border-border-default">
              <User size={32} className="text-fg-tertiary" />
            </div>
            <h3 className="text-h3 text-fg-secondary">Search for a student to view their dossier</h3>
            <p className="text-body-sm text-fg-tertiary">Access attendance trends, material engagement, and history.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-1 space-y-6">
              <div className="card-glass p-8 text-center space-y-6 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-accent-glow"></div>
                <div className="w-24 h-24 bg-surface-inset border border-border-default rounded-full flex items-center justify-center mx-auto text-accent-glow font-display text-2xl font-bold">
                  {student.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h2 className="text-h2 text-fg-primary">{student.name}</h2>
                  <p className="text-body font-mono text-fg-tertiary mt-1">{student.usn}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4">
                  <div className="p-3 bg-surface-inset rounded-xl border border-border-subtle">
                    <p className="text-micro text-fg-tertiary uppercase">Branch</p>
                    <p className="text-body-sm font-bold text-fg-primary">{student.branch_code}</p>
                  </div>
                  <div className="p-3 bg-surface-inset rounded-xl border border-border-subtle">
                    <p className="text-micro text-fg-tertiary uppercase">Batch</p>
                    <p className="text-body-sm font-bold text-fg-primary">{student.batch}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Circle */}
              <div className="card-glass p-8 space-y-6">
                <div className="flex items-center justify-between">
                  <p className="text-label text-fg-tertiary">Performance</p>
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
                    {stats.present} / {stats.total} Sessions Present
                  </p>
                </div>
              </div>
            </div>

            {/* History List */}
            <div className="lg:col-span-2 space-y-6">
              <div className="card-glass overflow-hidden h-full flex flex-col">
                <div className="p-6 border-b border-border-subtle flex items-center justify-between bg-surface-raised/30">
                  <h3 className="text-h3 text-fg-primary flex items-center gap-3">
                    <Calendar size={20} className="text-fg-tertiary" /> Session History
                  </h3>
                  <div className="flex items-center gap-3">
                    <button className="p-2 text-fg-tertiary hover:text-fg-primary transition-colors"><Filter size={18} /></button>
                    <button className="p-2 text-fg-tertiary hover:text-fg-primary transition-colors"><Download size={18} /></button>
                  </div>
                </div>
                
                <div className="flex-1 overflow-y-auto no-scrollbar max-h-[600px]">
                  <table className="w-full border-collapse">
                    <tbody className="divide-y divide-border-subtle">
                      {history.map((row, idx) => (
                        <tr key={idx} className="hover:bg-surface-raised/30 transition-colors group">
                          <td className="py-5 px-8">
                            <p className="text-body-sm font-semibold text-fg-primary">{row.sessions.topic}</p>
                            <p className="text-micro text-fg-tertiary mt-1 font-mono uppercase">{row.sessions.date}</p>
                          </td>
                          <td className="py-5 px-8 text-right">
                            <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-micro font-bold border ${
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
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default StudentHistory;
