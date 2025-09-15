import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiDownload, FiPlus, FiFilter, FiRefreshCw, FiCopy, FiFileText, FiGrid, FiSearch } from 'react-icons/fi';

function Categories() {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Sample categories data
  const categoriesData = [
    { id: 1, name: 'Web Development', slug: 'web-development', courses: 28, description: 'Learn to build modern web applications', featured: true, status: 'Active', createdAt: '12/01/2024' },
    { id: 2, name: 'Mobile Development', slug: 'mobile-development', courses: 16, description: 'Master mobile app development for iOS and Android', featured: true, status: 'Active', createdAt: '15/01/2024' },
    { id: 3, name: 'Data Science', slug: 'data-science', courses: 14, description: 'Explore the world of data analysis and machine learning', featured: true, status: 'Active', createdAt: '20/01/2024' },
    { id: 4, name: 'UI/UX Design', slug: 'ui-ux-design', courses: 12, description: 'Learn to design beautiful and functional user interfaces', featured: true, status: 'Active', createdAt: '25/01/2024' },
    { id: 5, name: 'DevOps', slug: 'devops', courses: 8, description: 'Master the tools and practices for DevOps', featured: false, status: 'Active', createdAt: '28/01/2024' },
    { id: 6, name: 'Game Development', slug: 'game-development', courses: 10, description: 'Build engaging games for various platforms', featured: false, status: 'Active', createdAt: '01/02/2024' },
    { id: 7, name: 'Cloud Computing', slug: 'cloud-computing', courses: 6, description: 'Learn cloud architecture and deployment', featured: true, status: 'Active', createdAt: '05/02/2024' },
    { id: 8, name: 'Cybersecurity', slug: 'cybersecurity', courses: 9, description: 'Master security practices to protect systems and data', featured: false, status: 'Inactive', createdAt: '10/02/2024' },
    { id: 9, name: 'Blockchain', slug: 'blockchain', courses: 4, description: 'Understand blockchain technology and applications', featured: false, status: 'Active', createdAt: '15/02/2024' },
    { id: 10, name: 'Artificial Intelligence', slug: 'artificial-intelligence', courses: 7, description: 'Explore AI concepts and implementations', featured: true, status: 'Active', createdAt: '20/02/2024' },
  ];

  // Filter categories based on search term
  const filteredCategories = categoriesData.filter(category => 
    category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    category.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const itemsPerPage = 10;
  const indexOfLastCategory = currentPage * itemsPerPage;
  const indexOfFirstCategory = indexOfLastCategory - itemsPerPage;
  const currentCategories = filteredCategories.slice(indexOfFirstCategory, indexOfLastCategory);
  const totalPages = Math.ceil(filteredCategories.length / itemsPerPage);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Handle checkbox selection
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(currentCategories.map(category => category.id));
    } else {
      setSelectedRows([]);
    }
  };

  const handleSelectRow = (id) => {
    if (selectedRows.includes(id)) {
      setSelectedRows(selectedRows.filter(rowId => rowId !== id));
    } else {
      setSelectedRows([...selectedRows, id]);
    }
  };

  // Handle delete
  const handleDelete = (id) => {
    // In a real app, you would make an API call to delete the category
    alert(`Delete category with ID: ${id}`);
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Categories</h1>
          <div className="flex flex-wrap gap-3">
            <Link to="/categories/add" className="flex items-center bg-primary-500 text-white px-4 py-2 rounded-lg text-sm hover:bg-primary-600 transition-colors shadow-sm">
              <FiPlus className="mr-2" size={16} />
              Add Category
            </Link>
            <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <div className="dropdown relative">
              <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
                <FiDownload className="mr-2" size={16} />
                Export
              </button>
              {/* Dropdown menu would go here */}
            </div>
          </div>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search categories..."
              className="w-full px-4 py-2 pl-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          
          <div className="flex gap-3">
            <button className="flex items-center text-sm text-gray-600 border border-gray-200 px-3 py-2 rounded-lg hover:bg-gray-50">
              <FiFilter className="mr-2" size={16} />
              Filters
            </button>
            <button className="flex items-center text-sm bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200">
              <FiCopy className="mr-2" size={16} />
              Copy
            </button>
            <button className="flex items-center text-sm bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200">
              <FiFileText className="mr-2" size={16} />
              CSV
            </button>
            <button className="flex items-center text-sm bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200">
              <FiFileText className="mr-2" size={16} />
              Excel
            </button>
            <button className="flex items-center text-sm bg-gray-100 text-gray-600 px-3 py-2 rounded-lg hover:bg-gray-200">
              <FiFileText className="mr-2" size={16} />
              PDF
            </button>
          </div>
        </div>
        
        {/* Categories table */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input 
                    type="checkbox" 
                    className="rounded text-primary-500 focus:ring-primary-500"
                    onChange={handleSelectAll}
                    checked={selectedRows.length === currentCategories.length && currentCategories.length > 0}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slug</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courses</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Featured</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentCategories.map((category) => (
                <tr key={category.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <input 
                      type="checkbox" 
                      className="rounded text-primary-500 focus:ring-primary-500"
                      onChange={() => handleSelectRow(category.id)}
                      checked={selectedRows.includes(category.id)}
                    />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">#{category.id}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
                        <FiGrid size={20} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{category.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{category.slug}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{category.courses}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm text-gray-700 truncate max-w-xs">{category.description}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      category.featured
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {category.featured ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{category.createdAt}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      category.status === 'Active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {category.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Link to={`/categories/edit/${category.id}`} className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50">
                        <FiEdit2 size={18} />
                      </Link>
                      <button 
                        onClick={() => handleDelete(category.id)} 
                        className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50"
                      >
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6 mt-4">
          <div className="hidden sm:block">
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{indexOfFirstCategory + 1}</span> to{' '}
              <span className="font-medium">{Math.min(indexOfLastCategory, filteredCategories.length)}</span> of{' '}
              <span className="font-medium">{filteredCategories.length}</span> results
            </p>
          </div>
          <div className="flex gap-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                currentPage === 1
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Previous
            </button>
            {Array.from({ length: Math.min(totalPages, 5) }).map((_, index) => (
              <button
                key={index}
                onClick={() => handlePageChange(index + 1)}
                className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                  currentPage === index + 1
                    ? 'bg-primary-500 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
                }`}
              >
                {index + 1}
              </button>
            ))}
            {totalPages > 5 && <span className="px-2">...</span>}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md ${
                currentPage === totalPages
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
              }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Categories; 