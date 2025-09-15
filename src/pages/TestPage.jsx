import React from 'react';
import { FiCheckCircle, FiClock, FiArrowRight } from 'react-icons/fi';

const TestPage = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Modern Design Test</h1>
      
      {/* Cards Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {/* Card 1 */}
        <div className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Feature Card</h3>
            <div className="p-2 bg-primary-50 text-primary-500 rounded-full">
              <FiCheckCircle size={20} />
            </div>
          </div>
          <p className="text-gray-600 mb-4">This is a sample feature card with modern design elements.</p>
          <button className="text-primary-500 font-medium flex items-center group">
            Learn More <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        {/* Card 2 */}
        <div className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl shadow-card hover:shadow-card-hover transition-shadow p-6 text-white">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Gradient Card</h3>
            <div className="p-2 bg-white/20 rounded-full">
              <FiClock size={20} />
            </div>
          </div>
          <p className="text-white/90 mb-4">This card uses a gradient background with a slight transparency.</p>
          <button className="text-white font-medium flex items-center group">
            View Details <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
        
        {/* Card 3 */}
        <div className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-shadow p-6 border-l-4 border-primary-500">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Bordered Card</h3>
            <div className="p-2 bg-primary-50 text-primary-500 rounded-full">
              <FiCheckCircle size={20} />
            </div>
          </div>
          <p className="text-gray-600 mb-4">A card with a colored border accent on the left side.</p>
          <button className="text-primary-500 font-medium flex items-center group">
            Explore <FiArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
      
      {/* Button Variations */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Button Styles</h2>
        <div className="flex flex-wrap gap-4">
          <button className="px-6 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors">
            Primary Button
          </button>
          <button className="px-6 py-2 bg-white text-primary-500 border border-primary-500 rounded-lg hover:bg-primary-50 transition-colors">
            Outlined Button
          </button>
          <button className="px-6 py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
            Neutral Button
          </button>
          <button className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors">
            Success Button
          </button>
          <button className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
            Danger Button
          </button>
        </div>
      </div>
      
      {/* Forms */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Modern Form Elements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input 
              type="email" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your email"
            />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <input 
              type="password" 
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="Enter your password"
            />
          </div>
        </div>
      </div>
      
      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Alert Styles</h2>
        <div className="space-y-4">
          <div className="bg-blue-50 border-l-4 border-blue-500 text-blue-700 p-4 rounded-r-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <FiCheckCircle className="h-5 w-5 text-blue-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm">Information alert with an icon and left border.</p>
              </div>
            </div>
          </div>
          <div className="bg-green-50 border border-green-200 text-green-700 p-4 rounded-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <FiCheckCircle className="h-5 w-5 text-green-500" />
              </div>
              <div className="ml-3">
                <p className="text-sm">Success alert with complete border and rounded corners.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TestPage; 