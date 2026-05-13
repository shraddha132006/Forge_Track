import React from 'react';
import { LayoutDashboard, CheckSquare, Users, BookOpen, Upload, LogOut, Check, AlertCircle, Info } from 'lucide-react';

const DevTokens = () => {
  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-16">
      {/* Header Section */}
      <section className="space-y-4">
        <p className="text-label text-fg-tertiary">Visual Foundation</p>
        <h1 className="text-display-hero">Design System</h1>
        <p className="text-body-lg text-fg-secondary max-w-2xl">
          Testing the ForgeTrack tokens: dark-first, cosmic glows, and premium typography.
        </p>
      </section>

      {/* Typography Section */}
      <section className="space-y-8">
        <h2 className="text-h2 border-b border-border-subtle pb-4">Typography</h2>
        <div className="grid gap-8">
          <div className="space-y-2">
            <p className="text-micro text-fg-tertiary">text-display-hero (72px, Satoshi, Bold)</p>
            <p className="text-display-hero">ForgeTrack 2026</p>
          </div>
          <div className="space-y-2">
            <p className="text-micro text-fg-tertiary">text-display-lg (56px, Satoshi, Bold)</p>
            <p className="text-display-lg">The Future of Bootcamp Tracking</p>
          </div>
          <div className="space-y-2">
            <p className="text-micro text-fg-tertiary">text-display-md (40px, Satoshi, Bold, Tabular)</p>
            <p className="text-display-md text-tabular">89.4%</p>
          </div>
          <div className="space-y-2">
            <p className="text-micro text-fg-tertiary">text-display-sm (32px, Inter, Semibold)</p>
            <p className="text-display-sm">Current Student Count: 1,240</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
            <div className="space-y-2">
              <p className="text-h3">Body Large (16px)</p>
              <p className="text-body-lg text-fg-secondary">
                This is the primary body copy. It uses Inter and is designed for readability on dark backgrounds.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-h3">Mono Font (JetBrains Mono)</p>
              <p className="text-body font-mono text-fg-primary">USN: 4SH24CS045</p>
              <p className="text-body font-mono text-fg-primary">DATE: 2026-05-07</p>
            </div>
          </div>
        </div>
      </section>

      {/* Surfaces & Borders Section */}
      <section className="space-y-8">
        <h2 className="text-h2 border-b border-border-subtle pb-4">Surfaces & Borders</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="card-glass p-8 space-y-4">
            <p className="text-label text-fg-tertiary">Default Card</p>
            <h3 className="text-h3">Standard Glass</h3>
            <p className="text-body-sm text-fg-secondary">
              bg-surface + card-gradient + shadow-card
            </p>
          </div>
          <div className="card-glass-raised p-8 space-y-4 border border-border-default">
            <p className="text-label text-fg-tertiary">Raised Card</p>
            <h3 className="text-h3">Modal / Popover</h3>
            <p className="text-body-sm text-fg-secondary">
              bg-surface-raised + shadow-raised
            </p>
          </div>
          <div className="bg-surface-inset p-8 rounded-xl border border-border-default space-y-4">
            <p className="text-label text-fg-tertiary">Inset Well</p>
            <h3 className="text-h3">Form Inputs</h3>
            <p className="text-body-sm text-fg-secondary">
              bg-surface-inset for input fields
            </p>
          </div>
        </div>
      </section>

      {/* Interactive Elements Section */}
      <section className="space-y-8">
        <h2 className="text-h2 border-b border-border-subtle pb-4">Interactive Elements</h2>
        <div className="flex flex-wrap gap-4">
          <button className="bg-fg-primary text-void px-6 py-2.5 rounded-md font-medium text-sm hover:bg-fg-primary/90 transition-colors">
            Primary Button
          </button>
          <button className="bg-surface-raised text-fg-primary border border-border-default px-6 py-2.5 rounded-md font-medium text-sm hover:bg-surface transition-colors">
            Secondary Button
          </button>
          <button className="text-danger border border-danger-border bg-danger-bg px-6 py-2.5 rounded-md font-medium text-sm hover:bg-danger-bg/80 transition-colors">
            Destructive Action
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          <div className="space-y-4">
            <label className="text-label text-fg-secondary">Search Students</label>
            <input 
              type="text" 
              placeholder="e.g. Rahul Kumar..." 
              className="w-full bg-surface-inset border border-border-default rounded-md px-4 py-3 text-sm focus:outline-none focus:border-accent-glow focus:ring-4 focus:ring-accent-glow/20 transition-all placeholder:text-fg-tertiary"
            />
          </div>
          <div className="flex flex-wrap gap-4 items-end">
            <div className="px-3 py-1 bg-success-bg text-success border border-success-border rounded-full text-xs font-semibold flex items-center gap-1.5">
              <Check size={14} /> Present
            </div>
            <div className="px-3 py-1 bg-danger-bg text-danger border border-danger-border rounded-full text-xs font-semibold flex items-center gap-1.5">
              <AlertCircle size={14} /> Absent
            </div>
            <div className="px-3 py-1 bg-warning-bg text-warning border border-warning-border rounded-full text-xs font-semibold flex items-center gap-1.5">
              <Info size={14} /> Warning
            </div>
          </div>
        </div>
      </section>

      {/* Icons Section */}
      <section className="space-y-8">
        <h2 className="text-h2 border-b border-border-subtle pb-4">Iconography (Lucide 1.75 stroke)</h2>
        <div className="grid grid-cols-4 md:grid-cols-8 gap-8">
          <div className="flex flex-col items-center gap-2">
            <LayoutDashboard size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Dashboard</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <CheckSquare size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Attendance</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Users size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Students</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <BookOpen size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Materials</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Upload size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Upload</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <LogOut size={24} strokeWidth={1.75} className="text-fg-secondary" />
            <span className="text-micro text-fg-tertiary">Logout</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DevTokens;
