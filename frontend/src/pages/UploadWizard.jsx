import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import UploadDropzone from '../components/UploadDropzone';
import { 
  Sparkles, 
  ChevronRight, 
  Check, 
  AlertCircle, 
  Layers, 
  Calendar,
  ArrowRight,
  Loader2
} from 'lucide-react';

const UploadWizard = () => {
  const [step, setStep] = useState(1);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [backendData, setBackendData] = useState(null);
  const [selectedSheets, setSelectedSheets] = useState([]);
  const [conflictResolution, setConflictResolution] = useState({});
  const [missingDateInfo, setMissingDateInfo] = useState('');

  const steps = [
    { id: 1, name: 'Upload', icon: <Layers size={18} /> },
    { id: 2, name: 'Select Sheets', icon: <Layers size={18} /> },
    { id: 3, name: 'AI Analysis', icon: <Sparkles size={18} /> },
    { id: 4, name: 'Conflicts', icon: <AlertCircle size={18} /> },
    { id: 5, name: 'Review', icon: <Check size={18} /> }
  ];

  const handleFileUpload = async (selectedFile) => {
    setFile(selectedFile);
    setLoading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Upload failed');
      
      const data = await response.json();
      setBackendData(data);
      
      if (data.type === 'excel' && data.sheets.length > 0) {
        setStep(2);
      } else {
        // If CSV or single sheet Excel, go straight to analysis
        setStep(3);
        handleAnalyze(selectedFile, null);
      }
    } catch (error) {
      console.error(error);
      alert('Error connecting to backend. Make sure the FastAPI server is running on port 8000.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (selectedFile, sheetName) => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', selectedFile || file);
      if (sheetName) formData.append('sheet_name', sheetName);

      const response = await fetch('http://localhost:8000/process-sheet', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Analysis failed');
      
      const data = await response.json();
      setBackendData(prev => ({ ...prev, ...data }));
      setStep(4);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleNext = () => {
    if (step === 2) {
      handleAnalyze(file, selectedSheets[0]);
    } else {
      setStep(prev => prev + 1);
    }
  };

  const handleFinalize = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      if (selectedSheets.length > 0) formData.append('sheet_names', JSON.stringify(selectedSheets));
      formData.append('usn_col', backendData.analysis.usn_col);
      formData.append('date_cols', JSON.stringify(backendData.analysis.date_cols));
      formData.append('conflict_resolution', conflictResolution.mode || 'skip');
      if (missingDateInfo) formData.append('days_of_week', missingDateInfo);

      const response = await fetch('http://localhost:8000/finalize-import', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) throw new Error('Import failed');
      
      const result = await response.json();
      alert(`Import Successful! Imported ${result.imported} records across ${result.sessions} sessions.`);
      setStep(1);
      setFile(null);
      setBackendData(null);
    } catch (error) {
      console.error(error);
      alert('Error finalizing import.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
              <h2 className="text-display-sm text-fg-primary">Import Attendance Data</h2>
              <p className="text-body-lg text-fg-secondary">Our AI agent will help you map fields and resolve gaps automatically.</p>
            </div>
            <UploadDropzone onFileSelect={handleFileUpload} selectedFile={file} onRemove={() => setFile(null)} />
          </div>
        );
      case 2:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h3 className="text-h2 text-fg-primary">Select Sheets</h3>
              <p className="text-body-lg text-fg-secondary">We found multiple sheets in your Excel file. Select the ones you want to process.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {backendData?.sheets.map(sheet => (
                <button
                  key={sheet}
                  onClick={() => {
                    setSelectedSheets(prev => 
                      prev.includes(sheet) ? prev.filter(s => s !== sheet) : [...prev, sheet]
                    );
                  }}
                  className={`p-6 rounded-2xl border transition-all text-left flex items-center justify-between ${
                    selectedSheets.includes(sheet)
                      ? 'border-accent-glow bg-accent-glow/5 shadow-lg shadow-accent-glow/10'
                      : 'border-border-default bg-surface-raised hover:border-fg-tertiary'
                  }`}
                >
                  <span className={`font-bold ${selectedSheets.includes(sheet) ? 'text-fg-primary' : 'text-fg-secondary'}`}>
                    {sheet}
                  </span>
                  {selectedSheets.includes(sheet) && <Check className="text-accent-glow" size={20} />}
                </button>
              ))}
            </div>
            <div className="pt-8 flex justify-end">
              <button
                disabled={selectedSheets.length === 0}
                onClick={handleNext}
                className="bg-fg-primary text-void px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all disabled:opacity-50"
              >
                Analyze Selected Sheets <ChevronRight size={18} />
              </button>
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="card-glass p-8 space-y-6">
              <div className="flex items-center gap-4 text-accent-glow">
                <Sparkles className="animate-pulse" size={24} />
                <h3 className="text-h3">AI is analyzing your data...</h3>
              </div>
              <div className="space-y-4">
                <div className="h-2 bg-surface-inset rounded-full overflow-hidden">
                  <div className="h-full bg-accent-glow animate-progress-indefinite w-1/3"></div>
                </div>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <p className="text-body-sm text-fg-primary">Detected Columns:</p>
                      <ul className="text-xs text-fg-secondary list-disc pl-5">
                        <li>USN: <span className="text-accent-glow font-mono">{backendData.analysis.usn_col}</span></li>
                        <li>Name: <span className="text-accent-glow font-mono">{backendData.analysis.name_col}</span></li>
                        <li>Dates: <span className="text-accent-glow font-mono">{backendData.analysis.date_cols?.join(', ')}</span></li>
                      </ul>
                    </div>
                    {backendData.analysis.are_dates_missing && (
                      <p className="text-body-sm text-warning italic">⚠️ The AI detected generic session headers instead of dates. You will need to provide schedule details in the next step.</p>
                    )}
                  </div>
                ) : (
                  <p className="text-body-sm text-fg-tertiary italic">Mapping columns: USN, Student Name, and Attendance Dates found.</p>
                )}
              </div>
            </div>
            <div className="pt-8 flex justify-end">
              <button
                onClick={handleNext}
                className="bg-fg-primary text-void px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all"
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="space-y-2">
              <h3 className="text-h2 text-fg-primary">Resolve Conflicts</h3>
              <p className="text-body-lg text-fg-secondary">We detected some duplicate entries or missing information.</p>
            </div>
            <div className="space-y-4">
              <div className="p-6 bg-warning-bg/10 border border-warning-border/30 rounded-2xl flex gap-4">
                <AlertCircle className="text-warning mt-1" size={24} />
                <div className="space-y-4">
                  <div>
                    <p className="font-bold text-fg-primary">Conflict Detection</p>
                    {backendData?.conflicts?.length > 0 ? (
                      <ul className="text-body-sm text-fg-secondary list-disc pl-5 mt-2 space-y-1">
                        {backendData.conflicts.map((c, i) => <li key={i}>{c.message}</li>)}
                      </ul>
                    ) : (
                      <p className="text-body-sm text-fg-secondary mt-1">No existing sessions conflict with this import. If they do in the future, how would you like to proceed?</p>
                    )}
                  </div>
                  <div className="flex gap-4 pt-2 border-t border-warning-border/30 mt-4">
                    <button 
                      onClick={() => setConflictResolution({ mode: 'skip' })}
                      className={`text-xs font-bold uppercase tracking-widest ${conflictResolution.mode === 'skip' ? 'text-fg-primary underline' : 'text-fg-tertiary hover:text-fg-primary'}`}
                    >
                      Skip Existing
                    </button>
                    <button 
                      onClick={() => setConflictResolution({ mode: 'overwrite' })}
                      className={`text-xs font-bold uppercase tracking-widest ${conflictResolution.mode === 'overwrite' ? 'text-accent-glow underline' : 'text-fg-tertiary hover:text-fg-primary'}`}
                    >
                      Overwrite Existing
                    </button>
                  </div>
                </div>
              </div>

              {backendData?.analysis?.are_dates_missing && (
                <div className="p-6 bg-surface-raised border border-border-default rounded-2xl space-y-4">
                  <div className="flex gap-4">
                    <Calendar className="text-accent-glow mt-1" size={24} />
                    <div className="space-y-2 flex-1">
                      <p className="font-bold text-fg-primary">Missing Dates Information</p>
                      <p className="text-body-sm text-fg-secondary">The AI detected generic session headers (e.g., Session 1). To generate actual dates, please enter the days of the week this class runs.</p>
                      <input 
                        type="text" 
                        value={missingDateInfo}
                        onChange={(e) => setMissingDateInfo(e.target.value)}
                        placeholder="e.g. Mondays and Wednesdays" 
                        className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow transition-all"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
            <div className="pt-8 flex justify-end">
              <button
                onClick={handleNext}
                className="bg-fg-primary text-void px-8 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all"
              >
                Apply Resolutions <ArrowRight size={18} />
              </button>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-success-bg/20 rounded-full flex items-center justify-center border border-success-border/30 mx-auto">
                <Check className="text-success" size={40} />
              </div>
              <h2 className="text-display-sm text-fg-primary">Ready to Import</h2>
              <p className="text-body-lg text-fg-secondary max-w-md mx-auto">
                We've mapped {backendData?.analysis?.date_cols?.length || 0} sessions for the student records found in <span className="font-mono text-accent-glow">{file?.name}</span>.
              </p>
              {backendData?.analysis?.usn_col && (
                <div className="text-xs text-fg-tertiary">
                  Mapping by USN column: <span className="font-bold">{backendData.analysis.usn_col}</span>
                </div>
              )}
            </div>
            
            <div className="pt-8 flex justify-center gap-4">
              <button
                onClick={() => setStep(1)}
                className="px-8 py-3 rounded-xl font-bold text-sm text-fg-tertiary hover:text-fg-primary transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleFinalize}
                className="bg-fg-primary text-void px-12 py-3 rounded-xl font-bold text-sm flex items-center gap-2 hover:bg-fg-primary/90 transition-all shadow-lg shadow-accent-glow/20"
              >
                Finalize Import <Check size={18} />
              </button>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <Layout title="Bulk Import">
      <div className="max-w-4xl mx-auto space-y-12 pb-20">
        {/* Progress Stepper */}
        <div className="flex items-center justify-between px-4 overflow-x-auto no-scrollbar pb-4">
          {steps.map((s, i) => (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center gap-2 min-w-max">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                  step > s.id ? 'bg-success-bg border-success-border text-success' :
                  step === s.id ? 'border-accent-glow bg-accent-glow/10 text-accent-glow' :
                  'border-border-default text-fg-tertiary'
                }`}>
                  {step > s.id ? <Check size={18} /> : s.icon}
                </div>
                <span className={`text-micro font-bold uppercase tracking-widest ${
                  step === s.id ? 'text-fg-primary' : 'text-fg-tertiary'
                }`}>
                  {s.name}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="h-px bg-border-subtle flex-1 min-w-[40px] mb-6"></div>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Wizard Content */}
        <div className="min-h-[400px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-in fade-in duration-300">
              <Loader2 className="text-accent-glow animate-spin" size={40} />
              <p className="text-body-sm text-fg-tertiary">Processing request...</p>
            </div>
          ) : (
            renderStepContent()
          )}
        </div>
      </div>
    </Layout>
  );
};

export default UploadWizard;
