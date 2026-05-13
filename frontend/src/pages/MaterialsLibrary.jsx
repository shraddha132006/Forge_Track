import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { supabase } from '../lib/supabase';
import { 
  Plus, 
  FileText, 
  Video, 
  Link as LinkIcon, 
  Search, 
  ExternalLink, 
  Trash2, 
  Edit3,
  Filter,
  Check
} from 'lucide-react';

const MaterialsLibrary = () => {
  const [materials, setMaterials] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [newMaterial, setNewMaterial] = useState({
    title: '',
    type: 'slides',
    url: '',
    session_id: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [matRes, sessRes] = await Promise.all([
        supabase.from('materials').select('*, sessions(topic)').order('created_at', { ascending: false }),
        supabase.from('sessions').select('id, topic, date').order('date', { ascending: false })
      ]);
      setMaterials(matRes.data || []);
      setSessions(sessRes.data || []);
      if (sessRes.data?.length > 0) setNewMaterial(prev => ({ ...prev, session_id: sessRes.data[0].id }));
    } catch (error) {
      console.error('Error fetching materials:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      const { error } = await supabase.from('materials').insert([newMaterial]);
      if (error) throw error;
      setShowAdd(false);
      setNewMaterial({ title: '', type: 'slides', url: '', session_id: sessions[0]?.id });
      fetchData();
    } catch (error) {
      console.error('Error adding material:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;
    const { error } = await supabase.from('materials').delete().eq('id', id);
    if (!error) fetchData();
  };

  const getIcon = (type) => {
    switch (type) {
      case 'recording': return <Video className="text-danger" size={20} />;
      case 'document': return <FileText className="text-warning" size={20} />;
      case 'link': return <LinkIcon className="text-success" size={20} />;
      default: return <FileText className="text-accent-glow" size={20} />;
    }
  };

  return (
    <Layout title="Materials Library">
      <div className="space-y-8 animate-in fade-in duration-500">
        
        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-fg-tertiary" size={18} />
              <input 
                type="text" 
                placeholder="Search materials..." 
                className="bg-surface-raised border border-border-default rounded-lg pl-10 pr-4 py-2.5 text-sm w-80 focus:outline-none focus:border-accent-glow transition-all"
              />
            </div>
            <button className="flex items-center gap-2 bg-surface-raised border border-border-default px-4 py-2.5 rounded-lg text-sm font-semibold text-fg-secondary hover:text-fg-primary transition-all">
              <Filter size={18} /> Filter
            </button>
          </div>

          <button 
            onClick={() => setShowAdd(true)}
            className="bg-fg-primary text-void px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all shadow-lg shadow-accent-glow/20"
          >
            <Plus size={18} /> Add Resource
          </button>
        </div>

        {/* Materials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {loading ? (
            Array(6).fill(0).map((_, i) => (
              <div key={i} className="card-glass p-6 h-48 animate-pulse bg-surface-raised/50"></div>
            ))
          ) : materials.length > 0 ? (
            materials.map((mat) => (
              <div key={mat.id} className="card-glass p-6 group hover:border-accent-glow/30 transition-all flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-surface-inset border border-border-default flex items-center justify-center shadow-inner">
                      {getIcon(mat.type)}
                    </div>
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button className="p-1.5 text-fg-tertiary hover:text-fg-primary"><Edit3 size={16} /></button>
                      <button onClick={() => handleDelete(mat.id)} className="p-1.5 text-fg-tertiary hover:text-danger"><Trash2 size={16} /></button>
                    </div>
                  </div>
                  <h4 className="text-h3 text-fg-primary leading-snug line-clamp-2">{mat.title}</h4>
                  <p className="text-body-sm text-fg-tertiary mt-2 flex items-center gap-1.5">
                    For session: <span className="text-fg-secondary font-medium">{mat.sessions?.topic}</span>
                  </p>
                </div>

                <div className="pt-6 flex items-center justify-between border-t border-border-subtle mt-6">
                  <span className="text-micro text-fg-tertiary uppercase font-bold tracking-widest">{mat.type}</span>
                  <a 
                    href={mat.url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 text-sm font-bold text-accent-glow hover:underline group/link"
                  >
                    Open Resource <ExternalLink size={14} className="group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-transform" />
                  </a>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-surface-raised rounded-2xl flex items-center justify-center mx-auto border border-border-default">
                <FileText size={32} className="text-fg-tertiary" />
              </div>
              <h3 className="text-h3 text-fg-secondary">Your library is empty</h3>
              <p className="text-body-sm text-fg-tertiary max-w-xs mx-auto">Upload slide decks, recordings, or documentation for your students to access.</p>
            </div>
          )}
        </div>

        {/* Add Material Modal */}
        {showAdd && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-void/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="w-full max-w-lg card-glass p-8 shadow-2xl animate-in zoom-in-95 duration-300">
              <h3 className="text-display-sm text-fg-primary mb-8">Add Resource</h3>
              
              <form onSubmit={handleAdd} className="space-y-6">
                <div className="space-y-2">
                  <label className="text-label text-fg-secondary">Title</label>
                  <input 
                    required
                    value={newMaterial.title}
                    onChange={(e) => setNewMaterial({...newMaterial, title: e.target.value})}
                    placeholder="e.g. Intro to LLMs Slide Deck"
                    className="w-full bg-surface-inset border border-border-default rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-label text-fg-secondary">Type</label>
                    <select 
                      value={newMaterial.type}
                      onChange={(e) => setNewMaterial({...newMaterial, type: e.target.value})}
                      className="w-full bg-surface-inset border border-border-default rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent-glow appearance-none"
                    >
                      <option value="slides">Slides</option>
                      <option value="recording">Recording</option>
                      <option value="document">Document</option>
                      <option value="link">Other Link</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-label text-fg-secondary">Session</label>
                    <select 
                      value={newMaterial.session_id}
                      onChange={(e) => setNewMaterial({...newMaterial, session_id: e.target.value})}
                      className="w-full bg-surface-inset border border-border-default rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent-glow appearance-none"
                    >
                      {sessions.map(s => (
                        <option key={s.id} value={s.id}>{s.date} - {s.topic}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-label text-fg-secondary">Resource URL</label>
                  <input 
                    required
                    type="url"
                    value={newMaterial.url}
                    onChange={(e) => setNewMaterial({...newMaterial, url: e.target.value})}
                    placeholder="https://drive.google.com/..."
                    className="w-full bg-surface-inset border border-border-default rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-4">
                  <button 
                    type="button"
                    onClick={() => setShowAdd(false)}
                    className="px-6 py-2.5 rounded-lg font-bold text-sm text-fg-tertiary hover:text-fg-primary transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="bg-fg-primary text-void px-8 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all shadow-lg"
                  >
                    <Check size={18} /> Save Resource
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default MaterialsLibrary;
