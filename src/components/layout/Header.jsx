import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiSearch, FiUser, FiLogOut, FiSettings, FiHelpCircle, FiExternalLink } from 'react-icons/fi';
import { useDispatch } from 'react-redux';
import { logout } from '../../redux/reducers/authSlice';

const Header = ({ collapsed }) => {
  const [showProfile, setShowProfile] = useState(false);
  const [pageTitle, setPageTitle] = useState('Dashboard');
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (showProfile) {
        if (!event.target.closest('.profile-dropdown')) {
          setShowProfile(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showProfile]);

  // Update page title based on current route
  useEffect(() => {
    const path = location.pathname;
    let title = 'Dashboard';
    
    if (path === '/') title = 'Dashboard';
    else if (path === '/users') title = 'Users';
    else if (path === '/courses') title = 'Courses';
    else if (path === '/orders') title = 'Orders';
    else if (path === '/events') title = 'Events';
    else if (path === '/help-videos') title = 'Help Videos';
    else if (path === '/questions-bank') title = 'Questions Bank';
    else if (path === '/webinar') title = 'Webinar';
    else if (path === '/meetings') title = 'Meetings';
    else if (path === '/location') title = 'Location';
    else if (path === '/push-notification') title = 'Push Notification';
    else if (path === '/coupons') title = 'Coupons';
    else if (path === '/instructors') title = 'Instructors';
    else if (path === '/instructors-payout') title = 'Instructors Payout';
    else if (path === '/faqs') title = 'FAQs';
    else if (path === '/pages') title = 'Pages';
    else if (path === '/testimonials') title = 'Testimonials';
    else if (path === '/test') title = 'Design Test';
    
    setPageTitle(title);
  }, [location]);

  const handleLogout = () => {
    dispatch(logout());
    setShowProfile(false);
    navigate('/login');
  };
  
  return (
    <header className={`fixed top-0 right-0 h-16 bg-white shadow-sm ${collapsed ? 'left-20' : 'left-64'} transition-all duration-300 z-10`}>
      <div className="flex justify-between items-center h-full px-6">
        {/* Left side */}
        <div className="flex items-center">
          <h2 className="text-xl font-semibold text-gray-800">{pageTitle}</h2>
          <div className="hidden md:flex text-xs text-gray-500 ml-4">
            <span className="mx-1">Home</span>
            <span className="mx-1">/</span>
            <span className="mx-1 text-primary-500">{pageTitle}</span>
          </div>
        </div>
        
        {/* Search bar - hidden on mobile */}
        <div className="hidden md:flex items-center relative mx-4 flex-grow max-w-2xl">
          <div className="relative w-full">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search..." 
              className="w-full py-2 pl-10 pr-4 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            />
          </div>
        </div>
        
        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Visit Site */}
          <Link to="https://www.farzacademy.com" target="_blank" className="hidden md:flex items-center text-sm text-primary-600 hover:text-primary-800 transition-colors">
            <span>Visit Site</span>
            <FiExternalLink className="ml-1" size={14} />
          </Link>
          
          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center text-sm text-red-600 hover:text-red-700 transition-colors border border-red-200 hover:bg-red-50 px-3 py-1.5 rounded-lg"
          >
            <FiLogOut className="mr-1.5" size={16} />
            <span className="hidden sm:inline">Logout</span>
          </button>
          
          {/* User profile dropdown */}
          <div className="relative profile-dropdown">
            <button 
              className="flex items-center space-x-2 focus:outline-none"
              onClick={() => setShowProfile(!showProfile)}
            >
              <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white shadow-sm">
                <FiUser size={16} />
              </div>
              <span className="hidden md:inline-block text-sm font-medium">Hi! Farz</span>
            </button>
            
            {showProfile && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg py-2 z-20 border animate-fade-in">
                <div className="px-4 py-3 border-b">
                  <h3 className="font-semibold text-gray-800">Farz</h3>
                  <p className="text-xs text-gray-500">Administrator</p>
                </div>
                <ul>
                  <li>
                    <Link to="/profile" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <FiUser className="mr-3 text-gray-400" />
                      My Profile
                    </Link>
                  </li>
                  <li>
                    <Link to="/settings" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <FiSettings className="mr-3 text-gray-400" />
                      Settings
                    </Link>
                  </li>
                  <li>
                    <Link to="/help" className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                      <FiHelpCircle className="mr-3 text-gray-400" />
                      Help Center
                    </Link>
                  </li>
                  <li className="border-t mt-2 pt-2">
                    <button
                      onClick={handleLogout}
                      className="flex items-center w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <FiLogOut className="mr-3 text-red-500" />
                      Logout
                    </button>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header; 