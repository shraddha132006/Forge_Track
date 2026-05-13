import React from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

const Layout = ({ children, title }) => {
  return (
    <div className="flex min-h-screen bg-void">
      <Sidebar />
      <div className="flex-1 ml-[260px] flex flex-col relative overflow-hidden">
        {/* Cosmic Glow Background */}
        <div className="absolute top-0 left-0 w-full h-[300px] bg-cosmic-glow pointer-events-none -z-10 opacity-50"></div>
        <div className="absolute inset-0 bg-dot-grid opacity-[0.03] pointer-events-none -z-10"></div>
        
        <TopBar title={title} />
        
        <main className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
