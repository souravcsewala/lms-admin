import React, { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiDownload, FiRefreshCw, FiSearch } from 'react-icons/fi';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const Users = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRows, setSelectedRows] = useState([]);
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [formData, setFormData] = useState({ _id: null, name: '', email: '', role: '', mobile: '' });

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get(`${serverUrl}/get-all-user`);
      console.log(response);
      const data = Array.isArray(response.data.users) ? response.data.users : [];
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setUsers([]);
    }
  };

  const filteredUsers = users.filter(user => {
    if (!user) return false;
    const name = user.fullname || '';
    const email = user.email || '';
    const role = user.role || '';
    return (
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      role.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const itemsPerPage = 10;
  const indexOfLastUser = currentPage * itemsPerPage;
  const indexOfFirstUser = indexOfLastUser - itemsPerPage;
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

  const handleSelectAll = (e) => {
    setSelectedRows(e.target.checked ? currentUsers.map(user => user._id).filter(_id => _id !== undefined) : []);
  };

  const handleSelectRow = (_id) => {
    if (_id !== undefined) {
      setSelectedRows(selectedRows.includes(_id) ? selectedRows.filter(rowId => rowId !== _id) : [...selectedRows, _id]);
    }
  };

  const handleDelete = async (_id) => {
    if (_id !== undefined && window.confirm('Are you sure you want to delete this user?')) {
      try {
        await axios.delete(`${serverUrl}/delete-user/${_id}`);
        setUsers(users.filter(user => user._id !== _id));
      } catch (error) {
        console.error('Error deleting user:', error);
      }
    }
  };

  const openEditModal = async (user) => {
    if (user?._id) {
      try {
        const response = await axios.get(`${serverUrl}/get-user/${user._id}`);
        setFormData({ _id: user._id, name: response.data.user.fullname, email: response.data.user.email, role: response.data.user.role, mobile: response.data.user.phone });
        setIsEdit(true);
        setShowModal(true);
      } catch (error) {
        console.error('Error fetching user:', error);
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${serverUrl}/update-user/${formData._id}`, formData);
      setUsers(users.map(user => (user._id === formData._id ? { ...user, fullname: formData.name, email: formData.email, role: formData.role, phone: formData.mobile } : user)));
      setShowModal(false);
    } catch (error) {
      console.error('Error updating user:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Users List</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="h-5 w-5 text-blue-400" />
          </div>
        </div>
      </div>

      <div className="flex justify-end items-center mb-6">
        <div className="flex gap-3">
          <button onClick={fetchUsers} className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
            <FiRefreshCw className="mr-2" size={16} />
            Refresh
          </button>
          <button className="flex items-center bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-50 transition-colors shadow-sm">
            <FiDownload className="mr-2" size={16} />
            Export
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white rounded-lg overflow-hidden">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3">
                  <input type="checkbox" onChange={handleSelectAll} checked={selectedRows.length === currentUsers.length && currentUsers.length > 0} />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Registration Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {currentUsers.map(user => (
                <tr key={user._id || `fallback-${Math.random().toString(36).substr(2, 9)}`}>
                  <td className="px-4 py-3">
                    <input type="checkbox" checked={selectedRows.includes(user._id)} onChange={() => handleSelectRow(user._id)} />
                  </td>
                  <td className="px-4 py-3 text-sm">{user.fullname || '-'}</td>
                  <td className="px-4 py-3 text-sm">{user.email || '-'}</td>
                  <td className="px-4 py-3 text-sm">{user.role || '-'}</td>
                  <td className="px-4 py-3 text-sm">{user.phone || '-'}</td>
                  <td className="px-4 py-3 text-sm">
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    }) : '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center space-x-2">
                      <button onClick={() => openEditModal(user)} className="text-indigo-600 hover:text-indigo-900 p-1 rounded-full hover:bg-indigo-50">
                        <FiEdit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(user._id)} className="text-red-600 hover:text-red-900 p-1 rounded-full hover:bg-red-50">
                        <FiTrash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="text-sm text-gray-700 mt-8 text-center">
          Showing {Math.min((currentPage - 1) * itemsPerPage + 1, filteredUsers.length)} to{' '}
          {Math.min(currentPage * itemsPerPage, filteredUsers.length)} of {filteredUsers.length} users
        </div>

        <div className="flex justify-center items-center mt-4 gap-2 mb-4">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-lg border font-medium ${currentPage === 1 ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'}`}
          >
            Previous
          </button>

          {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
            const startPage = Math.max(1, currentPage - 2);
            const pageNumber = startPage + i;
            if (pageNumber <= totalPages) {
              return (
                <button
                  key={pageNumber}
                  onClick={() => handlePageChange(pageNumber)}
                  className={`px-3 py-1 rounded-lg border font-medium ${currentPage === pageNumber ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'}`}
                >
                  {pageNumber}
                </button>
              );
            }
            return null;
          }).filter(Boolean)}

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-lg border font-medium ${currentPage === totalPages ? 'bg-gray-200 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'}`}
          >
            Next
          </button>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-lg font-semibold mb-4">Edit User</h2>
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <input
                type="text"
                placeholder="Name"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg"
                required
              />
              <input
                type="text"
                placeholder="Email"
                value={formData.email || ''}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg"
                required
              />
              <select
                value={formData.role || ''}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg"
                required
              >
                <option value="" disabled>Select Role</option>
                <option value="user">User</option>
                <option value="faculty">Faculty</option>
              </select>
              <input
                type="text"
                placeholder="Mobile"
                value={formData.mobile || ''}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full border border-gray-300 px-4 py-2 rounded-lg"
                required
              />
              <div className="flex justify-end space-x-2">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 rounded-lg">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;