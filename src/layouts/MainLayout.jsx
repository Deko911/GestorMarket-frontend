// src/layouts/MainLayout.jsx
import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(() => {
    const saved = localStorage.getItem('gestormarket_sidebar_collapsed');
    return saved === 'true';
  });

  const toggleSidebar = () => {
    setCollapsed(prev => {
      const newVal = !prev;
      localStorage.setItem('gestormarket_sidebar_collapsed', newVal);
      return newVal;
    });
  };

  // Auto-collapse sidebar on smaller screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth <= 1024) {
        setCollapsed(true);
      } else {
        setCollapsed(false);
      }
    };

    window.addEventListener('resize', handleResize);
    // Call once initially
    handleResize();

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <div className="app-container">
      {/* Left Sidebar */}
      <Sidebar collapsed={collapsed} />

      {/* Right Content area */}
      <div className={`main-content ${collapsed ? 'collapsed' : ''}`}>
        <Navbar toggleSidebar={toggleSidebar} sidebarCollapsed={collapsed} />

        {/* Main Content injection point */}
        <main style={{ flex: 1 }}>
          <Outlet style={{ overflowY: 'auto' }} />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
