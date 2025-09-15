import React from 'react';

const StatCard = ({ title, value, icon, color, moreInfoLink, isActive, change }) => {
  const bgColors = {
    blue: 'bg-primary-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
    orange: 'bg-orange-500',
  };

  const hoverColors = {
    blue: 'group-hover:bg-primary-600',
    green: 'group-hover:bg-green-600',
    yellow: 'group-hover:bg-yellow-600',
    red: 'group-hover:bg-red-600',
    purple: 'group-hover:bg-purple-600',
    indigo: 'group-hover:bg-indigo-600',
    orange: 'group-hover:bg-orange-600',
  };

  const bgClass = bgColors[color] || 'bg-primary-500';
  const hoverClass = hoverColors[color] || 'group-hover:bg-primary-600';
  
  return (
    <div className={`bg-white rounded-xl shadow-card transition-all duration-300 group overflow-hidden
      ${isActive ? 'shadow-card-hover ring-2 ring-opacity-50 ring-' + color + '-300' : 'hover:shadow-card-hover hover:scale-102'}`}>
      <div className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-gray-500 text-sm font-medium mb-1">{title}</h3>
            <div className="text-3xl font-bold text-gray-800">{value}</div>
            {change && change.value !== undefined && (
              <div className={`mt-1 text-sm ${change.isPositive ? 'text-green-600' : 'text-red-600'}`}>{change.value}</div>
            )}
          </div>
          <div className={`p-3 rounded-full ${bgClass} ${hoverClass} text-white shadow-md transition-colors duration-300 transform group-hover:scale-110`}>
            <div className="group-hover:animate-pulse">
              {icon}
            </div>
          </div>
        </div>
      </div>
      {moreInfoLink && (
        <div className={`px-6 py-3 bg-gray-50 group-hover:bg-gray-100 border-t flex justify-center transition-all duration-300`}>
          <a href={moreInfoLink} className="text-sm text-primary-600 hover:text-primary-700 flex items-center group/link">
            More info <span className="ml-1 group-hover/link:translate-x-1 transition-transform">→</span>
          </a>
        </div>
      )}
    </div>
  );
};

export default StatCard; 