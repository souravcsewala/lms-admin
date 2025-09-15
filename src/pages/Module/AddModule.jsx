import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { serverUrl } from '../../global/server';
import axios from 'axios';

const AddModule = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [modulesData, setModulesData] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);

  // Filter modules for this course
  const modules = modulesData.filter(m => String(m.courseId) === String(courseId));
  const [formData, setFormData] = useState({
    moduleTitle: '',
    courseId: courseId,
  });

  const itemsPerPage = 4;
  const [modulePage, setModulePage] = useState(1);
  const moduleTotalPages = Math.ceil(modules.length / itemsPerPage);
  const moduleStart = (modulePage - 1) * itemsPerPage;
  const modulePaginated = modules.slice(moduleStart, moduleStart + itemsPerPage);

  // Fetch modules
  const fetchModules = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-get/subject/${courseId}`);
      setModulesData(response.data.data || response.data); // Adjust based on API response structure
    } catch (error) {
      console.error('Error fetching modules:', error);
    }
  };

  useEffect(() => {
    fetchModules();
  }, [courseId]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId !== null) {
        await axios.put(`${serverUrl}/admin-update/subject/${editId}`, {
          ...formData,
        });
        const updatedModules = [...modulesData];
        const globalIndex = modulesData.findIndex(m => m._id === editId);
        updatedModules[globalIndex] = { ...formData, _id: editId };
        setModulesData(updatedModules);
      } else {
        await axios.post(`${serverUrl}/add/subject`, {
          ...formData,
        });
        await fetchModules(); // Re-fetch modules after creating a new one
      }
      setFormData({
        moduleTitle: '',
        courseId: courseId,
      });
      setEditId(null);
      setShowForm(false);
    } catch (error) {
      console.error('Error creating/updating module:', error);
      alert(error.response?.data?.message || 'An error occurred');
    }
  };

  const handleEdit = (index) => {
    setFormData({
      moduleTitle: modulePaginated[index].moduleTitle,
      courseId: courseId,
    });
    setEditId(modulePaginated[index]._id);
    setShowForm(true);
  };

  const handleDelete = async (index) => {
    const moduleId = modulePaginated[index]._id;
    try {
      await axios.delete(`${serverUrl}/admin-delete/subject/${moduleId}`);
      const updated = [...modulesData];
      const globalIndex = modulesData.findIndex(m => m._id === moduleId);
      updated.splice(globalIndex, 1);
      setModulesData(updated);
    } catch (error) {
      console.error('Error deleting module:', error);
      alert(error.response?.data?.message || 'An error occurred');
    }
  };

  // Pagination handlers
  const handlePreviousPage = () => {
    if (modulePage > 1) {
      setModulePage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (modulePage < moduleTotalPages) {
      setModulePage(prev => prev + 1);
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-6 bg-white p-4 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-bold">Modules</h2>
        <div>
          <button
            className="bg-gray-500 text-white px-3 py-1 cursor-pointer rounded mr-2"
            onClick={() => navigate(-1)} 
          >
            Back
          </button>
          <button
            className="bg-blue-600 text-white px-3 py-1 cursor-pointer rounded"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Close Form' : 'Add Module'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white shadow">
          <div className="grid grid-cols-1 gap-4">
            <input
              name="moduleTitle"
              value={formData.moduleTitle}
              onChange={handleFormChange}
              placeholder="Module Title"
              required
              className="border p-2 rounded"
            />
          </div>
          <button type="submit" className="mt-4 bg-blue-500 text-white cursor-pointer px-4 py-2 rounded">
            {editId !== null ? 'Update' : 'Submit'}
          </button>
        </form>
      )}

      <table className="w-full border bg-white mt-4">
        <thead className="bg-blue-100">
          <tr>
            <th className="border px-2 py-1">Module ID</th>
            <th className="border px-2 py-1">Module Title</th>
            <th className="border px-2 py-1">Action</th>
          </tr>
        </thead>
        <tbody>
          {modulePaginated.map((module, index) => (
            <tr key={module._id} className="text-center">
              <td className="border px-2 py-1">{module._id}</td>
              <td className="border px-2 py-1">{module.moduleTitle}</td>
              <td className="border px-2 py-1">
                <button className="text-blue-500 cursor-pointer mr-4" onClick={() => handleEdit(index)}>
                  <FaEdit />
                </button>
                <button className="text-red-500 cursor-pointer" onClick={() => handleDelete(index)}>
                  <FaTrash />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Pagination Controls */}
      <div className="flex justify-between items-center mt-4">
        <button
          className={`px-4 py-2 rounded ${modulePage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white'}`}
          onClick={handlePreviousPage}
          disabled={modulePage === 1}
        >
          Previous
        </button>
        <span>Page {modulePage} of {moduleTotalPages}</span>
        <button
          className={`px-4 py-2 rounded ${modulePage === moduleTotalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white'}`}
          onClick={handleNextPage}
          disabled={modulePage === moduleTotalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default AddModule;