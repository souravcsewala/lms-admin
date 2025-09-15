import React, { useState, useEffect, useRef } from 'react';
import { FiUsers, FiGrid, FiBookOpen, FiShoppingCart, FiHelpCircle, FiFileText, FiUser, FiAward, 
  FiDownload, FiPieChart, FiBarChart2, FiArrowUp, FiArrowDown, FiSettings, FiCalendar, 
  FiFilter, FiRefreshCw, FiMaximize2, FiX, FiInfo, FiChevronDown } from 'react-icons/fi';
import StatCard from '../components/dashboard/StatCard';
import { MonthlyUsersChart, UserDistributionChart, OrdersChart } from '../components/dashboard/Chart';
import axios from 'axios';
import { serverUrl } from '../global/server';

const Dashboard = () => {
  // State for animation
  const [selectedTab, setSelectedTab] = useState('all');
  const [activeCard, setActiveCard] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [expandedChart, setExpandedChart] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState(null);

  const filterRef = useRef(null);

  useEffect(() => {
    if (!showFilters) return;
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) {
        setShowFilters(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showFilters]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setDashboardLoading(true);
      setDashboardError(null);
      try {
        const res = await axios.get(`${serverUrl}/dashboard/summary?filter=${selectedTab}`);
           console.log("res",res.data)
        setDashboardData(res.data.data);
      } catch (err) {
        setDashboardError(err.response?.data?.message || 'Error loading dashboard data');
      } finally {
        setDashboardLoading(false);
      }
    };
    fetchDashboardData();
  }, [selectedTab]);

  // Use dynamic stats if available
  const stats = dashboardData ? [
    {
      title: 'Users',
      value: dashboardData.stats.users.total.toString(),
      icon: <FiUsers size={24} />,
      color: 'blue',
      moreInfoLink: '/users',
      change: dashboardData.stats.users.change,
      tooltip: 'Total number of registered users on the platform'
    },
    {
      title: 'Courses',
      value: dashboardData.stats.courses.total.toString(),
      icon: <FiBookOpen size={24} />,
      color: 'yellow',
      moreInfoLink: '/courses',
      change: dashboardData.stats.courses.change,
      tooltip: 'Total number of courses published'
    },
    {
      title: 'Orders',
      value: dashboardData.stats.orders.total.toString(),
      icon: <FiShoppingCart size={24} />,
      color: 'red',
      moreInfoLink: '/orders',
      change: dashboardData.stats.orders.change,
      tooltip: 'Total orders placed'
    },
    {
      title: 'Instructors',
      value: dashboardData.stats.instructors.total.toString(),
      icon: <FiUser size={24} />,
      color: 'green',
      moreInfoLink: '/instructors',
      change: dashboardData.stats.instructors.change,
      tooltip: 'Total registered instructors'
    },
    {
      title: 'Testimonials',
      value: dashboardData.stats.testimonials.total.toString(),
      icon: <FiAward size={24} />,
      color: 'indigo',
      moreInfoLink: '/testimonials',
      change: dashboardData.stats.testimonials.change,
      tooltip: 'User testimonials published'
    },
    {
      title: 'Revenue',
      value: dashboardData.stats.revenue.total.toLocaleString(),
      icon: <FiPieChart size={24} />,
      color: 'purple',
      moreInfoLink: '/orders',
      change: dashboardData.stats.revenue.change,
      tooltip: 'Total revenue (paid/partial-paid orders)'
    }
  ] : [];

  // Recent activities data
  const activities = dashboardData?.recentActivities || [];

  // Filter options for the dashboard
  const filterOptions = [
    { id: 'all', label: 'All Time' },
    { id: 'today', label: 'Today' },
    { id: 'week', label: 'This Week' },
    { id: 'month', label: 'This Month' },
    { id: 'quarter', label: 'This Quarter' },
    { id: 'year', label: 'This Year' },
    { id: 'custom', label: 'Custom Range' }
  ];

  const toggleExpand = (chartId) => {
    if (expandedChart === chartId) {
      setExpandedChart(null);
    } else {
      setExpandedChart(chartId);
    }
  };

  const AnimatedCounter = ({ value, duration = 2000 }) => {
    const [count, setCount] = useState(0);
    const numericValue = parseInt(String(value ?? '0').replace(/,/g, ''));
    
    useEffect(() => {
      let start = 0;
      const end = numericValue;
      const increment = end / (duration / 16);
      const timer = setInterval(() => {
        start += increment;
        if (start > end) start = end;
        setCount(Math.floor(start));
        if (start === end) clearInterval(timer);
      }, 16);
      
      return () => clearInterval(timer);
    }, [duration, numericValue]);
    
    // Format count with commas
    const formattedCount = count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    
    return <span>{isNaN(numericValue) ? value : formattedCount}</span>;
  };

  // Function to handle filter change
  const handleFilterChange = (filterId) => {
    setSelectedTab(filterId);
    setShowFilters(false); // close filter dropdown on any option click
    if (filterId === 'custom') {
      setShowDatePicker(true);
    } else {
      setShowDatePicker(false);
    }
  };
  
  if (dashboardLoading) {
    return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;
  }
  if (dashboardError) {
    return <div className="p-8 text-center text-red-500">{dashboardError}</div>;
  }

  // Use dynamic charts if available
  const monthlyUsersChartData = (dashboardData?.charts?.monthlyUsers || []).map(item => ({
    name: item.month,
    value: item.users
  }));
  const monthlyOrdersChartData = (dashboardData?.charts?.monthlyOrders || []).map(item => ({
    name: item.month,
    value: item.orders
  }));
  const userDistributionChartData = (dashboardData?.charts?.userDistribution || []).map(item => ({
    name: item.role.charAt(0).toUpperCase() + item.role.slice(1) + (item.role === "student" ? "s" : "s"),
    value: item.count
  }));

  // Use dynamic quick stats if available
  const quickStats = dashboardData?.quickStats || null;

  // Dynamic chart titles
  const periodLabel = filterOptions.find(opt => opt.id === selectedTab)?.label || 'This Month';

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-500">Welcome back, Farz! Here's what's happening today.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="relative" ref={filterRef}>
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm"
            >
              <FiFilter className="mr-2" size={16} />
              Filter
              <FiChevronDown className="ml-2" size={14} />
            </button>
            
            {showFilters && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg overflow-hidden z-20 animate-fade-in-down">
                <div className="py-2">
                  {filterOptions.map(option => (
                    <button
                      key={option.id}
                      onClick={() => handleFilterChange(option.id)}
                      className={`w-full text-left px-4 py-2 text-sm ${
                        selectedTab === option.id ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <button
            onClick={() => setSelectedTab('all')}
            className="flex items-center bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-300 transition-colors shadow-sm"
            style={{ minWidth: '80px' }}
          >
            All Time
          </button>
          
          {/* <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
            <FiCalendar className="mr-2" size={16} />
          
          </button> */}
          
          {/* <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
            <FiDownload className="mr-2" size={16} />
            Export Report
          </button> */}
          
          {/* <button className="flex items-center bg-primary-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-600 transition-colors shadow-sm">
            <FiBarChart2 className="mr-2" size={16} />
            Analytics
          </button> */}
          
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center bg-gray-100 text-gray-700 p-2 rounded-lg text-sm hover:bg-gray-200 transition-colors shadow-sm"
            title="Refresh Dashboard"
          >
            <FiRefreshCw size={16} />
          </button>
        </div>
      </div>

      {showDatePicker && (
        <div className="bg-white p-4 rounded-xl shadow-sm mb-8 animate-fade-in-down">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-800">Custom Date Range</h3>
            <button onClick={() => setShowDatePicker(false)} className="text-gray-500 hover:text-gray-700">
              <FiX size={20} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input 
                type="date" 
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button 
              className="bg-primary-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-600 transition-colors"
              onClick={() => setShowDatePicker(false)}
            >
              Apply Range
            </button>
          </div>
        </div>
      )}

      {/* Stats Overview */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-8 transition-all duration-300 hover:shadow-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
          Stats Overview
          <div className="relative group ml-2">
            <FiInfo size={16} className="text-gray-400 cursor-pointer" />
            <div className="absolute left-0 bottom-full mb-2 w-48 bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
              Key performance indicators for your platform
            </div>
          </div>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.slice(0, 4).map((stat, index) => (
            <div 
              key={index} 
              className={`flex flex-col transition-all duration-300 ${
                activeCard === index ? 'transform scale-105' : ''
              }`}
              onMouseEnter={() => setActiveCard(index)}
              onMouseLeave={() => setActiveCard(null)}
            >
              <div className="relative group">
                <StatCard 
                  title={stat.title}
                  value={<AnimatedCounter value={stat.value} />}
                  icon={stat.icon}
                  color={stat.color}
                  moreInfoLink={stat.moreInfoLink}
                  isActive={activeCard === index}
                  change={stat.change}
                />
                {stat.tooltip && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {stat.tooltip}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* More Stats */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-8 transition-all duration-300 hover:shadow-md">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Additional Stats</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.slice(4).map((stat, index) => (
            <div 
              key={index + 4} 
              className={`flex flex-col transition-all duration-300 ${
                activeCard === (index + 4) ? 'transform scale-105' : ''
              }`}
              onMouseEnter={() => setActiveCard(index + 4)}
              onMouseLeave={() => setActiveCard(null)}
            >
              <div className="relative group">
                <StatCard 
                  title={stat.title}
                  value={<AnimatedCounter value={stat.value} />}
                  icon={stat.icon}
                  color={stat.color}
                  moreInfoLink={stat.moreInfoLink}
                  isActive={activeCard === (index + 4)}
                  change={stat.change}
                />
                {stat.tooltip && (
                  <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-black text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                    {stat.tooltip}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Chart Navigation Tabs */}
      <div className="mb-4">
        <div className="flex border-b">
          <button
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === 'all' 
                ? 'border-b-2 border-primary-500 text-primary-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => handleFilterChange('all')}
          >
            All Time
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === 'month' 
                ? 'border-b-2 border-primary-500 text-primary-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => handleFilterChange('month')}
          >
            Monthly
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === 'week' 
                ? 'border-b-2 border-primary-500 text-primary-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => handleFilterChange('week')}
          >
            Weekly
          </button>
          <button
            className={`px-4 py-2 text-sm font-medium ${
              selectedTab === 'year' 
                ? 'border-b-2 border-primary-500 text-primary-600' 
                : 'text-gray-500 hover:text-gray-700'
            }`}
            onClick={() => handleFilterChange('year')}
          >
            Yearly
          </button>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-md ${
          expandedChart === 'users' ? 'lg:col-span-2' : ''
        }`}>
          <div className="flex justify-between items-center px-6 pt-6">
            <h3 className="text-lg font-semibold text-gray-800">Monthly Registered Users - {periodLabel}</h3>
            <button 
              onClick={() => toggleExpand('users')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              title={expandedChart === 'users' ? 'Collapse' : 'Expand'}
            >
              <FiMaximize2 size={16} className="text-gray-500" />
            </button>
          </div>
          <MonthlyUsersChart data={monthlyUsersChartData} />
        </div>
        
        <div className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-md ${
          expandedChart === 'orders' ? 'lg:col-span-2' : ''
        }`}>
          <div className="flex justify-between items-center px-6 pt-6">
            <h3 className="text-lg font-semibold text-gray-800">Total Orders - {periodLabel}</h3>
            <button 
              onClick={() => toggleExpand('orders')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              title={expandedChart === 'orders' ? 'Collapse' : 'Expand'}
            >
              <FiMaximize2 size={16} className="text-gray-500" />
            </button>
          </div>
          <OrdersChart data={monthlyOrdersChartData} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className={`bg-white rounded-xl shadow-sm overflow-hidden transition-all duration-500 hover:shadow-md ${
          expandedChart === 'distribution' ? 'lg:col-span-2' : ''
        }`}>
          <div className="flex justify-between items-center px-6 pt-6">
            <h3 className="text-lg font-semibold text-gray-800">User Distribution - {periodLabel}</h3>
            <button 
              onClick={() => toggleExpand('distribution')}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
              title={expandedChart === 'distribution' ? 'Collapse' : 'Expand'}
            >
              <FiMaximize2 size={16} className="text-gray-500" />
            </button>
          </div>
          <UserDistributionChart data={userDistributionChartData} />
        </div>
        
        <div className="bg-white rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-300">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800">Recent Activities</h3>
              <button className="text-xs text-primary-600 hover:text-primary-700 transition-colors">View All</button>
            </div>
            <div className="space-y-4">
              {activities.map((activity) => (
                <div 
                  key={activity.id} 
                  className="flex items-start pb-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer"
                  onClick={() => window.location.href = activity.link}
                >
                  <div className={`rounded-full p-2 mr-3 ${activity.iconBg} transform transition-transform group-hover:scale-110`}>
                    {activity.icon}
                  </div>
                  <div>
                    <p className="text-sm text-gray-800 font-medium">{activity.text}</p>
                    <p className="text-xs text-gray-500">{activity.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats - with interactivity */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl shadow-sm p-6 text-white transform transition-transform duration-300 hover:scale-105 hover:shadow-lg cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-black text-lg">Total Revenue</h3>
            <div className="p-2 bg-white/20 rounded-full">
              <FiPieChart size={20} />
            </div>
          </div>
          <div className="text-3xl font-bold mb-2 text-black">
            <AnimatedCounter value={quickStats?.totalRevenue?.current || "0"} duration={2500} />
          </div>
          <div className="flex items-center text-sm text-green-600">
            <FiArrowUp className="mr-1" />
            <span>{(quickStats?.totalRevenue?.change && typeof quickStats.totalRevenue.change === 'object') ? quickStats.totalRevenue.change.value : (quickStats?.totalRevenue?.change || '0')} from last month</span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 transform transition-transform duration-300 hover:scale-105 hover:shadow-lg cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-lg">Conversion Rate</h3>
            <div className="p-2 bg-green-100 text-green-600 rounded-full">
              <FiBarChart2 size={20} className="animate-pulse" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800 mb-2">5.2%</div>
          <div className="flex items-center text-sm text-green-600">
            <FiArrowUp className="mr-1" />
            <span>1.2% from last month</span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm p-6 transform transition-transform duration-300 hover:scale-105 hover:shadow-lg cursor-pointer">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800 text-lg">Active Students</h3>
            <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
              <FiUsers size={20} className="animate-pulse" />
            </div>
          </div>
          <div className="text-3xl font-bold text-gray-800 mb-2">
            <AnimatedCounter value={quickStats?.activeStudents?.current || "0"} duration={2500} />
          </div>
          <div className="flex items-center text-sm text-green-600">
            <FiArrowUp className="mr-1" />
            <span>{(quickStats?.activeStudents?.change && typeof quickStats.activeStudents.change === 'object') ? quickStats.activeStudents.change.value : (quickStats?.activeStudents?.change || '0')} from last month</span>
          </div>
        </div>

        
      </div>
    </div>
  );
};

export default Dashboard; 