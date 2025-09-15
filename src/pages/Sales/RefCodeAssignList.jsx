import React, { useState, useEffect } from 'react';
import { FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { serverUrl } from '../../global/server';

const RefCodeAssignList = () => {
  const { refcouponId, courseId } = useParams();
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ userEmail: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const usersPerPage = 10;
  const indexOfLastUser = currentPage * usersPerPage;
  const indexOfFirstUser = indexOfLastUser - usersPerPage;
  const currentUsers = users.slice(indexOfFirstUser, indexOfLastUser);
  const totalPages = Math.ceil(users.length / usersPerPage);

  useEffect(() => {
    fetchAssignedUsers();
  }, [refcouponId, courseId]);

  const fetchAssignedUsers = async () => {
    setLoading(true);
    try {
   
      const response = await axios.get(`${serverUrl}/ref-copoun-assin-user-list/${refcouponId}/${courseId}`, {
      
      });
      if (response.data.success) {
        setUsers(response.data.data.emails);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Failed to fetch assigned users.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (pageNumber) => setCurrentPage(pageNumber);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleAddUser = () => {
    if (showForm) {
      setShowForm(false);
      setFormData({ userEmail: '' });
      setError('');
    } else {
      setFormData({ userEmail: '' });
      setShowForm(true);
      setError('');
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }
  };

  const handleDelete = async (userEmail) => {
    if (window.confirm(`Are you sure you want to unassign ${userEmail}?`)) {
      setLoading(true);
      try {
   
        const response = await axios.delete(`${serverUrl}/delete-ref-copoun-assin-user-list/${refcouponId}/${courseId}`, {
        
          data: { userEmail },
        });
        if (response.data.success) {
          await fetchAssignedUsers();
        } else {
          setError(response.data.message);
        }
      } catch (err) {
        setError('Failed to unassign user.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const payload = {
    
      userEmail: formData.userEmail,
    };

    try {
   
      const response = await axios.post(`${serverUrl}/add-ref-copoun-assin-user-list/${refcouponId}/${courseId}`, payload, {
      
      });
      if (response.data.success) {
        await fetchAssignedUsers();
        setShowForm(false);
        setFormData({ userEmail: '' });
      } else {
        setError(response.data.message || 'Something went wrong.');
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Server error. Please try again.');
      }
      console.error('Submit Error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex justify-between mb-4 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
        <h2 className="text-2xl font-semibold mb-4">Assigned Users Management</h2>
        <button
          className="mb-4 bg-cyan-600 hover:bg-cyan-700 cursor-pointer text-white px-4 py-2 rounded"
          onClick={handleAddUser}
          disabled={loading}
        >
          {showForm ? 'Close Form' : 'Add User'}
        </button>
      </div>

      {error && (
        <div className="bg-red-100 text-red-800 p-3 rounded mb-4">
          {error}
        </div>
      )}

      {loading && <div className="text-center">Loading...</div>}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded p-4 mb-6">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block mb-1 font-semibold">User Email</label>
              <input
                type="email"
                name="userEmail"
                value={formData.userEmail}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                disabled={loading}
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-cyan-600 hover:bg-cyan-700 cursor-pointer text-white px-4 py-2 rounded"
            disabled={loading}
          >
            Assign User
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-md shadow">
        <table className="min-w-full bg-white shadow-black">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-4 py-2">Assign User Mails</th>
              <th className="px-4 py-2">Settings</th>
            </tr>
          </thead>
          <tbody>
            {currentUsers.map((email, index) => (
              <tr key={index} className="border-t">
                <td className="px-4 py-2">{email}</td>
                <td className="px-4 py-2">
                  <button
                    onClick={() => handleDelete(email)}
                    className="text-red-500 hover:text-red-700"
                    disabled={loading}
                    title="Unassign User"
                  >
                    <FaTrash size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-center mt-4 space-x-2">
        {[...Array(totalPages)].map((_, index) => (
          <button
            key={index}
            onClick={() => handlePageChange(index + 1)}
            className={`px-3 py-1 rounded ${currentPage === index + 1 ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
            disabled={loading}
          >
            {index + 1}
          </button>
        ))}
      </div>
    </div>
  );
};

export default RefCodeAssignList;