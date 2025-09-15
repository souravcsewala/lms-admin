import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiUsers, 
  FiBookOpen, 
  FiShoppingCart, 
  FiHelpCircle, 
  FiCalendar, 
  FiMapPin, 
  FiSend, 
  FiTag, 
  FiBook,
  FiUserCheck,
  FiDollarSign,
  FiSettings,
  FiMenu,
  FiX,
  FiUser,
  FiChevronDown,
  FiChevronRight,
  
  FiGrid,
  FiPackage,
  FiGlobe,
  FiStar,
  FiFileText,
  FiRefreshCw,
  FiLayers,
  FiClipboard,
  FiLock,
  FiEdit3,
  FiMessageSquare
} from 'react-icons/fi';
import React from 'react';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const location = useLocation();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeSubMenu, setActiveSubMenu] = useState(null);

  // Group navigation items

  
  const SidebarItems = [
    {
      name: "Dashboard", 
      icon: <FiHome size={20} />, 
      path: "/",
    },
    {
      name: 'Users',
      icon: <FiUsers size={20} />,
      dropdown: true,  
      subMenu: [
        { 
          name: "Users", 
          path: "/users",
          icon: <FiUser size={20} />
        },

/*{ 
          name: 'Categories', 
          icon: <FiGrid size={20} />, 
          path: '/categories',
          subItems: [
            { name: 'Categories', icon: <FiGrid size={18} />, path: '/categories' },
            { name: 'Sub Categories', icon: <FiGrid size={18} />, path: '/sub-categories' },
            { name: 'Child Categories', icon: <FiGrid size={18} />, path: '/child-categories' },
          ] 
        },
       { 
          name: 'Courses', 
          icon: <FiBookOpen size={20} />, 
          path: '/courses',
          subItems: [
            { name: 'Categories', icon: <FiGrid size={18} />, path: '/categories' },
            { name: 'Courses', icon: <FiBookOpen size={18} />, path: '/courses' },
            { name: 'Bundle Courses', icon: <FiPackage size={18} />, path: '/bundle-courses' },
            { name: 'Course Languages', icon: <FiGlobe size={18} />, path: '/course-languages' },
            { name: 'Course Reviews', icon: <FiStar size={18} />, path: '/course-reviews' },
            { name: 'Assignment', icon: <FiFileText size={18} />, path: '/assignment' },
            { name: 'Refund Policy', icon: <FiRefreshCw size={18} />, path: '/refund-policy' },
            { name: 'Batch', icon: <FiLayers size={18} />, path: '/batch' },
            { name: 'Quiz Review', icon: <FiClipboard size={18} />, path: '/quiz-review' },
            { name: 'Private Course', icon: <FiLock size={18} />, path: '/private-course' },
          ] 
        },
        { name: 'Instructors', icon: <FiUserCheck size={20} />, path: '/instructors' },
        { name: 'Instructors Payout', icon: <FiDollarSign size={20} />, path: '/instructors-payout' },*/

        { 
          name: "Faculty", 
          path: "/faculty",
          icon: <FiUserCheck size={20} />
        },
      ],
    },
    {
      name: 'Students',
      icon: <FiUserCheck size={20} />,
      path: '/student',
    },
    {
      name: 'Courses',
      icon: <FiBookOpen size={20} />,
      dropdown: true,
      subMenu: [
        {
          name: 'Courses',
          path: '/courses',
          icon: <FiBookOpen size={20} />
        },
        
        {
          name: 'Mock Test',
          path: '/mock-test-courses',
          icon: <FiFileText size={20} />
        },
        {
          name: 'Question Bank',
          path: '/question-bank-course-list',
          icon: <FiHelpCircle size={20} />
        },

          {
          name: 'Notes',
          path: '/courses-notes',
          icon: <FiBookOpen size={20} />
        },
          {
          name: 'Add exam Date to course',
          path: '/courses-exam-date',
          icon: <FiBookOpen size={20} />
        },
         {
          name: 'Add Module to course',
          path: '/courses-add-module',
          icon: <FiBookOpen size={20} />
        },
           {
          name: 'Add Topic-lecture to course',
          path: '/courses-add-curriculum',
          icon: <FiBookOpen size={20} />
        },
      ],
    },
    // {
    //   name: 'Special Courses',
    //   icon: <FiBookOpen size={20} />,
    //   dropdown: true,
    //   subMenu: [
    //     {
    //       name: 'PACES Course',
    //       path: '/paces-course',
    //       icon: <FiFileText size={20} />
    //     },
    //   ],
    // },
    {
      name: 'Classes',
      icon: <FiBook size={20} />,
      dropdown: true,
      subMenu: [
        {
          name: 'Live Classes',
          path: '/live',
          icon: <FiBookOpen size={20} />
        },
        
        {
          name: 'Recorded Classes',
          path: '/recorded',
          icon: <FiFileText size={20} />
        },
        
      ],
    },
    {
      name: 'Sales',
      icon: <FiShoppingCart size={20} />,
      dropdown: true,
      subMenu: [
        {
          name: 'Orders',
          path: '/orders',
          icon: <FiPackage size={20} />
        },
        {
          name: 'Coupons',
          path: '/coupons',
          icon: <FiTag size={20} />
        },
          {
          name: 'RefCoupons',
          path: '/Ref-coupons',
          icon: <FiTag size={20} />
        },
      ],
    },
    {
      name: 'Events',
      icon: <FiCalendar size={20} />,
      dropdown: true,
      subMenu: [
        {
          name: 'Events',
          path: '/events',
          icon: <FiCalendar size={20} />
        },
        {
          name: 'Webinar',
          path: '/webinar',
          icon: <FiGlobe size={20} />
        },
        {
          name: 'Meetings',
          path: '/meetings',
          icon: <FiUsers size={20} />
        },
      ],
    },

      {
      name: 'Blogs',
      icon: <FiMessageSquare size={20} />,
      path: '/blogs',
    },

    {
      name: 'Marketing',
      icon: <FiGrid size={20} />,
      dropdown: true,
      subMenu: [
        {
          name: 'Popup Lead Form',
          path: '/popup-lead',
          icon: <FiLayers size={20} />
        },
        {
          name: 'Mock Test Lead Form',
          path: '/home-page-mock-test-lead',
          icon: <FiEdit3 size={20} />
        },
        {
          name: 'Inquiry Lead Form',
          path: '/home-page-inquiry-lead',
          icon: <FiEdit3 size={20} />
        },
        {
          name: 'Testimonials',
          path: '/testimonials',
          icon: <FiStar size={20} />
        },
      ],
    },
    {
      name: 'Messages',
      icon: <FiMessageSquare size={20} />,
      path: '/messages',
    },
  ];

  // Handle group dropdown toggle
  const toggleDropdown = (index) => {
    if (collapsed) return;
    
    if (activeDropdown === index) {
      setActiveDropdown(null);
    } else {
      setActiveDropdown(index);
    }
  };

  // Handle submenu toggle
  const toggleSubMenu = (e, itemName) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (collapsed) return;
    
    if (activeSubMenu === itemName) {
      setActiveSubMenu(null);
    } else {
      setActiveSubMenu(itemName);
    }
  };

  // Check if any item in a group is active
  const isGroupActive = (item) => {
    if (item.dropdown) {
      return item.subMenu.some(subItem => location.pathname === subItem.path);
    }
    return location.pathname === item.path;
  };

  // Check if a submenu item is active
  const isSubMenuActive = (subMenu) => {
    return subMenu.some(item => location.pathname === item.path);
  };

  // Auto-expand group with active item
  useEffect(() => {
    SidebarItems.forEach((item, index) => {
      if (isGroupActive(item)) {
        setActiveDropdown(index);
      }
    });
  }, [location.pathname]);

  return (
    <div 
      className={`bg-white shadow-lg h-screen transition-all duration-300 flex flex-col fixed left-0 top-0 z-10
        ${collapsed ? 'w-20 items-center' : 'w-64'}
      `}
    >
      {/* Sidebar Header */}
      <div className={`flex items-center justify-between p-4 border-b w-full ${collapsed ? 'justify-center' : ''}`}>
        {!collapsed && (
          <div className="flex items-center space-x-2">
            <img src="/farz-logo.png" alt="Farz Academy" className="h-8 w-8" />
            <h1 className="text-xl font-bold text-primary-600">Farz Auxiliar</h1>
          </div>
        )}
        {collapsed && (
          <img src="/farz-logo.png" alt="Farz Academy" className="h-8 w-8 mx-auto" />
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)} 
          className="text-gray-500 hover:text-primary-600 focus:outline-none transition-colors"
        >
          {collapsed ? <FiMenu size={20} /> : <FiX size={20} />}
        </button>
      </div>

      {/* User Profile */}
      <div className={`p-4 border-b w-full ${collapsed ? 'flex justify-center' : ''}`}>
        <div className="flex items-center">
          <div className="w-10 h-10 rounded-full bg-primary-500 text-white flex items-center justify-center mr-3 shadow-sm">
            <FiUser size={20} />
          </div>
          {!collapsed && (
            <div>
              <h2 className="font-medium text-gray-800">Farz</h2>
              <span className="text-xs text-green-500 font-medium">Online</span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <div className="overflow-y-auto flex-grow scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 w-full">
        <div className={`${!collapsed && 'px-4'} pt-4 w-full`}>
          {SidebarItems.map((item, index) => (
            <div key={index} className="mb-4 w-full">
              {item.dropdown ? (
                <div className="w-full">
                  <button
                    className={`w-full text-left py-2 px-3 rounded-md flex items-center transition-colors hover:cursor-pointer
                      ${collapsed ? 'justify-center' : 'justify-between'}
                      ${activeDropdown === index || isSubMenuActive(item.subMenu) 
                        ? 'bg-primary-50 text-primary-600 font-medium' 
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                    onClick={() => toggleDropdown(index)}
                  >
                    <div className={`flex items-center w-full ${collapsed ? 'justify-center' : ''}`}>
                      <span className={activeDropdown === index ? 'text-primary-500' : ''}>
                        {item.icon}
                      </span>
                      {!collapsed && <span className="ml-3">{item.name}</span>}
                    </div>
                    {!collapsed && (
                      activeDropdown === index 
                        ? <FiChevronDown size={16} /> 
                        : <FiChevronRight size={16} />
                    )}
                  </button>
                  
                  {/* Dropdown items */}
                  {!collapsed && activeDropdown === index && (
                    <div className="mt-1 ml-8 space-y-1">
                      {item.subMenu.map((subItem, subIndex) => (
                        <Link
                          key={subIndex}
                          to={subItem.path}
                          className={`flex items-center space-x-3 p-2 rounded-lg transition-colors hover:cursor-pointer ${
                            location.pathname === subItem.path
                              ? 'bg-primary-50 text-primary-600 font-medium'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <span className={location.pathname === subItem.path ? 'text-primary-500' : ''}>
                            {subItem.icon}
                          </span>
                          <span>{subItem.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to={item.path}
                  className={`flex items-center w-full
                    ${collapsed ? 'justify-center py-4' : 'justify-start space-x-3'}
                    p-3 rounded-lg transition-colors
                    ${location.pathname === item.path
                      ? 'bg-primary-50 text-primary-600 font-medium'
                      : 'text-gray-700 hover:bg-gray-100'}
                  `}
                  title={collapsed ? item.name : ''}
                >
                  <span className={location.pathname === item.path ? 'text-primary-500' : ''}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.name}</span>}
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
      
      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t mt-auto w-full">
          <div className="bg-primary-50 rounded-lg p-3 text-center">
            <p className="text-xs text-gray-600">Version 1.0.0</p>
            <p className="text-xs text-primary-600 font-medium">&copy; 2025 Farz Academy</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sidebar; 