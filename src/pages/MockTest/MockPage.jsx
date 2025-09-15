import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash } from 'react-icons/fa';
import { serverUrl } from '../../global/server';
import axios from 'axios';

const MockPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [mockTestsData, setMockTestsData] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editIndex, setEditIndex] = useState(null);

  // Filter mock tests for this course
  const mockTests = mockTestsData.filter(m => String(m.courseId) === String(courseId));
  const [formData, setFormData] = useState({
    title: '',
    courseId: courseId,
    duration: '',
    totalATypeQuestions: '',
    totalKTypeQuestions: '',
    totalQuestions: '',
    perQuestionMarks: '',
    totalMarks: ''
  });

  const itemsPerPage = 15; // Changed to 4 items per page
  const [mockPage, setMockPage] = useState(1);
  const mockTotalPages = Math.ceil(mockTests.length / itemsPerPage);
  const mockStart = (mockPage - 1) * itemsPerPage;
  const mockPaginated = mockTests.slice(mockStart, mockStart + itemsPerPage);

  // Fetch mock tests
  const fetchMockTests = async () => {
    try {
      const response = await axios.get(`${serverUrl}/get-mock-admin/${courseId}`);
      setMockTestsData(response.data);
    } catch (error) {
      console.error('Error fetching mock tests:', error);
    }
  };

  useEffect(() => {
    fetchMockTests();
  }, [courseId]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => {
      const updated = { ...prev, [name]: value };
      // Calculate totalQuestions as sum of A and K type questions
      const aType = Number(name === 'totalATypeQuestions' ? value : prev.totalATypeQuestions);
      const kType = Number(name === 'totalKTypeQuestions' ? value : prev.totalKTypeQuestions);
      updated.totalQuestions = (!isNaN(aType) && !isNaN(kType)) ? aType + kType : '';
      // Calculate totalMarks if relevant fields change
      const pqm = Number(name === 'perQuestionMarks' ? value : prev.perQuestionMarks);
      updated.totalMarks = (!isNaN(updated.totalQuestions) && !isNaN(pqm)) ? updated.totalQuestions * pqm : '';
      return updated;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editIndex !== null) {
        const mockId = mockPaginated[editIndex]._id;
        await axios.put(`${serverUrl}/update-mock-admin/${mockId}`, {
          ...formData,
        });
        const updatedMocks = [...mockTestsData];
        const globalIndex = mockTestsData.findIndex(
          m => m._id === mockId
        );
        updatedMocks[globalIndex] = { ...formData, _id: mockId };
        setMockTestsData(updatedMocks);
      } else {
        await axios.post(`${serverUrl}/create-mock`, {
          ...formData,
        });
        await fetchMockTests(); // Re-fetch mock tests after creating a new one
      }
      setFormData({
        title: '',
        courseId: courseId,
        duration: '',
        totalATypeQuestions: '',
        totalKTypeQuestions: '',
        totalQuestions: '',
        perQuestionMarks: '',
        totalMarks: ''
      });
      setEditIndex(null);
      setShowForm(false);
    } catch (error) {
      console.error('Error creating/updating mock test:', error);
    }
  };

  const handleEdit = (index) => {
    setFormData(mockPaginated[index]);
    setEditIndex(index);
    setShowForm(true);
  };

  const handleDelete = async (index) => {
    const mockId = mockPaginated[index]._id;
    try {
      await axios.delete(`${serverUrl}/delete-mock-admin/${mockId}`);
      const globalIndex = mockTestsData.findIndex(
        m => m._id === mockId
      );
      const updated = [...mockTestsData];
      updated.splice(globalIndex, 1);
      setMockTestsData(updated);
    } catch (error) {
      console.error('Error deleting mock test:', error);
    }
  };

  // Pagination handlers
  const handlePreviousPage = () => {
    if (mockPage > 1) {
      setMockPage(prev => prev - 1);
    }
  };

  const handleNextPage = () => {
    if (mockPage < mockTotalPages) {
      setMockPage(prev => prev + 1);
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-6 bg-white p-4 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-bold">Mock Tests</h2>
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
            {showForm ? 'Close Form' : 'Add Mock'}
          </button>
        </div>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="mb-4 p-4 border rounded bg-white shadow">
          <div className="grid grid-cols-2 gap-4">
            <input name="title" value={formData.title} onChange={handleFormChange} placeholder="Mock Title" required className="border p-2 rounded" />
            <input name="duration" value={formData.duration} onChange={handleFormChange} placeholder="Duration" required className="border p-2 rounded" />

            <div className="flex gap-4 col-span-2">
              <div className="relative flex-1">
                <input
                  name="totalATypeQuestions"
                  type="number"
                  min="0"
                  value={formData.totalATypeQuestions || ''}
                  onChange={handleFormChange}
                  placeholder="Number of A type Questions"
                  required
                  className="border p-2 rounded w-full"
                />
              </div>
              <div className="relative flex-1">
                <input
                  name="totalKTypeQuestions"
                  type="number"
                  min="0"
                  value={formData.totalKTypeQuestions || ''}
                  onChange={handleFormChange}
                  placeholder="Number of K type Questions"
                  required
                  className="border p-2 rounded w-full"
                />
              </div>
              <div className="relative flex-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-sm">
                  Total Number of Questions:
                </span>
                <input
                  name="totalQuestions"
                  type="number"
                  min="1"
                  value={formData.totalQuestions}
                  readOnly
                  className="border p-2 rounded pl-[200px]  bg-gray-100 w-full"
                  style={{ minWidth: 0 }}
                />
              </div>
            </div>

            <input name="perQuestionMarks" type="number" min="1" value={formData.perQuestionMarks} onChange={handleFormChange} placeholder="Per Question Marks" required className="border p-2 rounded" />

            {/* Total Marks with prefix inside input */}
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none text-sm">
                Total Marks:
              </span>
              <input
                name="totalMarks"
                value={formData.totalMarks || ''}
                readOnly
                className="border p-2 rounded pl-[100px] bg-gray-100 w-full"
                style={{ minWidth: 0 }}
              />
            </div>
          </div>
          <button type="submit" className="mt-4 bg-blue-500 text-white cursor-pointer px-4 py-2 rounded">
            {editIndex !== null ? 'Update' : 'Submit'}
          </button>
        </form>
      )}

      <table className="w-full border bg-white mt-4">
        <thead className="bg-blue-100">
          <tr>
            <th className="border px-2 py-1">Mock ID</th>
            <th className="border px-2 py-1">Mock Title</th>
            <th className="border px-2 py-1">Duration</th>
            <th className="border px-2 py-1">Total Q</th>
            <th className="border px-2 py-1">Per Q Mark</th>
            <th className="border px-2 py-1">Total Marks</th>
            <th className="border px-2 py-1">Add Questions</th>
            <th className="border px-2 py-1">Actions</th>
          </tr>
        </thead>
        <tbody>
          {mockPaginated.map((mock, index) => (
            <tr key={mock._id} className="text-center">
              <td className="border px-2 py-1">{mock._id}</td>
              <td className="border px-2 py-1">{mock.title}</td>
              <td className="border px-2 py-1">{mock.duration}</td>
              <td className="border px-2 py-1">{mock.totalQuestions}</td>
              <td className="border px-2 py-1">{mock.perQuestionMarks}</td>
              <td className="border px-2 py-1">{mock.totalMarks}</td>
              <td className="border px-2 py-1">
                <button
                  onClick={() => navigate(`/mockquestion/${courseId}/${mock._id}`)}
                  className="bg-blue-700 text-white px-2 py-1 cursor-pointer rounded"
                >
                  Add Questions
                </button>
              </td>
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
          className={`px-4 py-2 rounded ${mockPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white'}`}
          onClick={handlePreviousPage}
          disabled={mockPage === 1}
        >
          Previous
        </button>
        <span>Page {mockPage} of {mockTotalPages}</span>
        <button
          className={`px-4 py-2 rounded ${mockPage === mockTotalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-500 text-white'}`}
          onClick={handleNextPage}
          disabled={mockPage === mockTotalPages}
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default MockPage;