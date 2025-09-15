import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="bg-gray-50 min-h-screen">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
      <Header collapsed={collapsed} />
      
      <main 
        className={`pt-24 pb-10 px-6 ${
          collapsed ? 'ml-20' : 'ml-64'
        } transition-all duration-300`}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default Layout; 