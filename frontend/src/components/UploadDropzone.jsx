import React, { useState, useCallback } from 'react';
import { Upload, File, X, Check } from 'lucide-react';

const UploadDropzone = ({ onFileSelect, selectedFile, onRemove }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.xlsx') || file.name.endsWith('.xls'))) {
      onFileSelect(file);
    } else {
      alert('Please upload a CSV or Excel file.');
    }
  };

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="space-y-4">
      {!selectedFile ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center transition-all duration-300 ${
            isDragging 
              ? 'border-accent-glow bg-accent-glow/5 scale-[1.02]' 
              : 'border-border-default bg-surface-inset hover:border-fg-tertiary'
          }`}
        >
          <input
            type="file"
            onChange={handleFileInput}
            accept=".csv, .xlsx, .xls"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-16 h-16 bg-surface-raised rounded-2xl flex items-center justify-center mb-6 shadow-inner">
            <Upload className={`transition-colors duration-300 ${isDragging ? 'text-accent-glow' : 'text-fg-tertiary'}`} size={32} />
          </div>
          <h3 className="text-h3 text-fg-primary mb-2">Upload Attendance Sheet</h3>
          <p className="text-body-sm text-fg-tertiary text-center max-w-xs">
            Drag and drop your CSV or Excel file here, or click to browse.
          </p>
          <div className="mt-8 flex gap-4 text-micro font-bold text-fg-tertiary uppercase tracking-widest">
            <span className="px-3 py-1 bg-surface-raised rounded-md border border-border-subtle">CSV</span>
            <span className="px-3 py-1 bg-surface-raised rounded-md border border-border-subtle">Excel</span>
          </div>
        </div>
      ) : (
        <div className="card-glass p-6 flex items-center justify-between animate-in fade-in zoom-in-95 duration-300">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-success-bg/20 rounded-xl flex items-center justify-center border border-success-border/30">
              <File className="text-success" size={24} />
            </div>
            <div>
              <p className="text-body font-bold text-fg-primary truncate max-w-[200px]">{selectedFile.name}</p>
              <p className="text-micro text-fg-tertiary uppercase font-mono">{(selectedFile.size / 1024).toFixed(2)} KB</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="p-2 text-success">
              <Check size={20} />
            </div>
            <button
              onClick={onRemove}
              className="p-2 text-fg-tertiary hover:text-danger hover:bg-danger-bg/10 rounded-lg transition-all"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UploadDropzone;
