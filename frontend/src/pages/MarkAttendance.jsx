import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { 
  Check, 
  X, 
  Search, 
  Calendar as CalendarIcon, 
  Save, 
  CheckCheck,
  AlertCircle,
  Loader2
} from 'lucide-react';

const MarkAttendance = () => {
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({}); // { student_id: boolean }
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    setMessage(null);
    try {
      // 1. Get or Create Session for this date
      let { data: session, error: sError } = await supabase
        .from('sessions')
        .select('id, topic')
        .eq('date', date)
        .single();

      if (sError && sError.code === 'PGRST116') {
        // Create a default session if not exists
        const { data: newSession, error: createError } = await supabase
          .from('sessions')
          .insert({ date, topic: `Session for ${date}`, month_number: new Date(date).getMonth() + 1 })
          .select()
          .single();
        if (createError) throw createError;
        session = newSession;
      } else if (sError) throw sError;

      setSessionId(session.id);

      // 2. Get All Active Students
      const { data: studentList, error: stError } = await supabase
        .from('students')
        .select('id, name, usn')
        .eq('is_active', true)
        .order('name');

      if (stError) throw stError;
      setStudents(studentList);

      // 3. Get existing attendance for this session
      const { data: existingAtt, error: attError } = await supabase
        .from('attendance')
        .select('student_id, present')
        .eq('session_id', session.id);

      if (attError) throw attError;

      const attMap = {};
      existingAtt?.forEach(a => {
        attMap[a.student_id] = a.present;
      });
      setAttendance(attMap);

    } catch (error) {
      console.error('Error fetching attendance data:', error);
      setMessage({ type: 'error', text: 'Failed to load data.' });
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (id) => {
    setAttendance(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const markAll = (present) => {
    const newAtt = {};
    students.forEach(s => {
      newAtt[s.id] = present;
    });
    setAttendance(newAtt);
  };

  const handleSave = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const records = students.map(s => ({
        student_id: s.id,
        session_id: sessionId,
        present: !!attendance[s.id],
        marked_by: 'mentor'
      }));

      const { error } = await supabase
        .from('attendance')
        .upsert(records, { onConflict: 'student_id, session_id' });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Attendance saved successfully!' });
    } catch (error) {
      console.error('Error saving attendance:', error);
      setMessage({ type: 'error', text: 'Failed to save attendance.' });
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = students.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.usn.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <Layout title="Mark Attendance">
      <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in duration-500">
        
        {/* Controls Bar */}
        <div className="card-glass p-6 flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary" size={18} />
              <input 
                type="date" 
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="bg-surface-inset border border-border-default rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-accent-glow transition-all"
              />
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary" size={18} />
              <input 
                type="text" 
                placeholder="Search USN or Name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-surface-inset border border-border-default rounded-lg pl-10 pr-4 py-2.5 text-sm w-64 focus:outline-none focus:border-accent-glow transition-all"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button 
              onClick={() => markAll(true)}
              className="px-4 py-2.5 text-micro font-bold text-fg-secondary hover:text-fg-primary uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <CheckCheck size={16} /> Mark All Present
            </button>
            <button 
              onClick={handleSave}
              disabled={saving || loading}
              className="bg-fg-primary text-void px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all shadow-lg shadow-accent-glow/10 disabled:opacity-50"
            >
              {saving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
              Save Attendance
            </button>
          </div>
        </div>

        {/* Status Message */}
        {message && (
          <div className={`p-4 rounded-xl border flex items-center gap-3 animate-in zoom-in-95 duration-300 ${
            message.type === 'success' ? 'bg-success-bg border-success-border text-success' : 'bg-danger-bg border-danger-border text-danger'
          }`}>
            {message.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
            <p className="text-body-sm font-semibold">{message.text}</p>
          </div>
        )}

        {/* Student Table */}
        <div className="card-glass overflow-hidden">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-surface-raised/50 border-b border-border-subtle">
                <th className="text-left py-4 px-6 text-label text-fg-tertiary">Student Name</th>
                <th className="text-left py-4 px-6 text-label text-fg-tertiary">USN</th>
                <th className="text-center py-4 px-6 text-label text-fg-tertiary">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-6 px-6"><div className="h-4 w-40 bg-surface-raised rounded"></div></td>
                    <td className="py-6 px-6"><div className="h-4 w-24 bg-surface-raised rounded"></div></td>
                    <td className="py-6 px-6 flex justify-center"><div className="h-10 w-24 bg-surface-raised rounded-lg"></div></td>
                  </tr>
                ))
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-surface-raised/30 transition-colors">
                    <td className="py-4 px-6 font-medium text-fg-primary">{student.name}</td>
                    <td className="py-4 px-6 font-mono text-fg-tertiary text-tabular">{student.usn}</td>
                    <td className="py-4 px-6">
                      <div className="flex justify-center">
                        <div className="bg-surface-inset border border-border-default p-1 rounded-xl flex">
                          <button
                            onClick={() => setAttendance(prev => ({ ...prev, [student.id]: true }))}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-micro font-bold transition-all ${
                              attendance[student.id] === true 
                                ? 'bg-success text-void shadow-lg shadow-success/20' 
                                : 'text-fg-tertiary hover:text-fg-secondary'
                            }`}
                          >
                            <Check size={14} strokeWidth={3} /> PRESENT
                          </button>
                          <button
                            onClick={() => setAttendance(prev => ({ ...prev, [student.id]: false }))}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-micro font-bold transition-all ${
                              attendance[student.id] === false 
                                ? 'bg-danger text-fg-primary shadow-lg shadow-danger/20' 
                                : 'text-fg-tertiary hover:text-fg-secondary'
                            }`}
                          >
                            <X size={14} strokeWidth={3} /> ABSENT
                          </button>
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" className="py-12 text-center text-fg-tertiary text-body">
                    No students found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
};

export default MarkAttendance;
