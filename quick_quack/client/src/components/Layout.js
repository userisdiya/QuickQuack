// client/src/components/Layout.js
import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout = () => {
  return (
    <div className="layout">
      <Sidebar />
      <div className="main-content-wrapper">
        <Outlet />
      </div>
    </div>
  );
};

export default Layout;