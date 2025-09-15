import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FiEdit2, FiTrash2, FiDownload, FiPlus, FiFilter, FiRefreshCw, FiCopy, FiFileText, FiUser, FiSearch } from 'react-icons/fi';

const Users = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Sample user data
  const usersData = [
    { id: 1, image: 'https://randomuser.me/api/portraits/men/1.jpg', name: 'Dr. Robin Ray', courses: 'React Masterclass', email: 'robin@farzacademy.com', role: 'Instructor', mobile: '1234512345', registrationDate: '04/07/2021', country: 'United Kingdom', status: 'Active' },
    { id: 2, image: 'https://randomuser.me/api/portraits/men/2.jpg', name: 'Dr. KEHINDE SUNMBOYE', courses: 'Node.js Advanced', email: 'kehinde.instructor@gmail.com', role: 'Instructor', mobile: '9872355522', registrationDate: '06/10/2021', country: 'United Kingdom', status: 'Active' },
    { id: 3, image: 'https://randomuser.me/api/portraits/men/3.jpg', name: 'Dr. Ashok Sengupta', courses: 'Python for ML', email: 'ashok@farzacademy', role: 'Instructor', mobile: '3055222525', registrationDate: '08/10/2021', country: 'India', status: 'Active' },
    { id: 4, image: 'https://randomuser.me/api/portraits/men/4.jpg', name: 'Dr. Sushil Agarwal', courses: 'Frontend Development', email: 'sushil@farzacademy', role: 'Instructor', mobile: '2566666555', registrationDate: '08/10/2021', country: 'India', status: 'Active' },
    { id: 5, image: 'https://randomuser.me/api/portraits/men/5.jpg', name: 'Dr. Saif Haddad', courses: '', email: 'saif@gmail.com', role: 'User', mobile: '1235546522', registrationDate: '26/10/2021', country: 'United Kingdom', status: 'Active' },
    { id: 6, image: 'https://randomuser.me/api/portraits/men/6.jpg', name: 'Navneet Virk', courses: 'Free Mega Mock Test', email: 'navneetvirk88@gmail.com', role: 'User', mobile: '7087759058', registrationDate: '27/10/2021', country: 'India', status: 'Active' },
    { id: 7, image: 'https://randomuser.me/api/portraits/men/7.jpg', name: 'Balaji Tuppekar', courses: 'Free Mega Mock Test', email: 'drbalajituppekar@gmail.com', role: 'User', mobile: '8421070165', registrationDate: '28/10/2021', country: 'India', status: 'Active' },
    { id: 8, image: 'https://randomuser.me/api/portraits/men/8.jpg', name: 'Asif Iqbal', courses: 'Critical Care FREE', email: 'asifanesthesia@gmail.com', role: 'Instructor', mobile: '9836890632', registrationDate: '28/10/2021', country: 'India', status: 'Active' },
    { id: 9, image: 'https://randomuser.me/api/portraits/women/1.jpg', name: 'Debasish Saha', courses: 'Master Class for MRCP', email: 'debasish10@gmail.com', role: 'User', mobile: '9007062113', registrationDate: '28/10/2021', country: 'India', status: 'Active' },
    { id: 10, image: 'https://randomuser.me/api/portraits/women/2.jpg', name: 'Ayan Mukherjee', courses: '', email: 'ayan123@farzacademy.com', role: 'User', mobile: '8906220859', registrationDate: '29/10/2021', country: 'India', status: 'Active' },
  ];

  // Filter users based on search term
  const filteredUsers = usersData.filter(user => 
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination
  const itemsPerPage = 10;
  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  // Handle page change
  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  // Handle checkbox selection
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(currentUsers.map(user => user.id));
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
    // In a real app, you would make an API call to delete the user
    alert(`Delete user with ID: ${id}`);
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <h1 className="text-2xl font-bold text-gray-800">Users</h1>
          <div className="flex flex-wrap gap-3">
            <Link to="/users/add" className="flex items-center bg-[#0066FF] text-white px-5 py-2.5 rounded-lg text-sm hover:bg-[#0052CC] transition-colors shadow-sm font-medium">
              <FiPlus className="mr-2" size={16} />
              Add User
            </Link>
            <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
              <FiDownload className="mr-2" size={16} />
              Export
            </button>
          </div>
        </div>
        
        {/* Search and filters */}
        <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
          <div className="relative w-full md:w-96">
            <input
              type="text"
              placeholder="Search users..."
              className="w-full px-4 py-2 pl-10 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          </div>
          
          <div className="flex flex-wrap gap-3">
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
        
        {/* Users table */}
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left">
                  <input 
                    type="checkbox" 
                    className="rounded text-primary-500 focus:ring-primary-500"
                    onChange={handleSelectAll}
                    checked={selectedRows.length === currentUsers.length && currentUsers.length > 0}
                  />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Courses</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <input 
                      type="checkbox" 
                      className="rounded text-primary-500 focus:ring-primary-500"
                      onChange={() => handleSelectRow(user.id)}
                      checked={selectedRows.includes(user.id)}
                    />
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <img 
                        src={user.image} 
                        alt={user.name} 
                        className="w-full h-full object-cover"
                        onError={(e) => {e.target.src = 'https://via.placeholder.com/40?text=User'}} 
                      />
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.courses || '-'}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.email}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.role}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.mobile}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.registrationDate}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-sm text-gray-700">{user.country}</div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                      user.status === 'Active' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Link to={`/users/edit/${user.id}`} className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50">
                        <FiEdit2 size={18} />
                      </Link>
                      <button 
                        onClick={() => handleDelete(user.id)} 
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
              Showing <span className="font-medium">{indexOfFirstUser + 1}</span> to{' '}
              <span className="font-medium">{Math.min(indexOfLastUser, filteredUsers.length)}</span> of{' '}
              <span className="font-medium">{filteredUsers.length}</span> results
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
};

export default Users; 