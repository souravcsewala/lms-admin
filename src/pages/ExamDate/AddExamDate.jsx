import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';

import { serverUrl } from '../../global/server';

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const day = date.getDate();
  const daySuffix = (d) => {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
      case 1: return 'st';
      case 2: return 'nd';
      case 3: return 'rd';
      default: return 'th';
    }
  };
  const month = date.toLocaleString('default', { month: 'long' });
  const year = date.getFullYear();
  return `${day}${daySuffix(day)} ${month}, ${year}`;
}

const AddExamDate = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [showForm, setShowForm] = useState(false);
  const [editingExam, setEditingExam] = useState(null);
  const [examSchedules, setExamSchedules] = useState([]);
  const [formData, setFormData] = useState({
    examName: '',
    applicationStart: '',
    applicationEnd: '',
    examDate: '',
    fee: '',
    reasonableAdjustmentDeadline: '',
    resultDate: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

 
  useEffect(() => {
    const fetchExamSchedules = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`${serverUrl}/admin/get/exam-date/${courseId}`);
        console.log(response)
        setExamSchedules(response.data.examSchedules);
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to fetch exam schedules');
        console.log(err)
      } finally {
        setLoading(false);
      }
    };
    fetchExamSchedules();
  }, [courseId]);

  const handleAddExam = () => {
    if (showForm) {
      setShowForm(false);
      setFormData({
        examName: '',
        applicationStart: '',
        applicationEnd: '',
        examDate: '',
        fee: '',
        reasonableAdjustmentDeadline: '',
        resultDate: ''
      });
      setEditingExam(null);
      setError(null);
    } else {
      setShowForm(true);
      setEditingExam(null);
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        courseId,
        examName: formData.examName,
        applicationPeriod: {
          startDate: formData.applicationStart,
          endDate: formData.applicationEnd
        },
        examDate: formData.examDate,
        fee: { amount: parseFloat(formData.fee), currency: 'INR' },
        reasonableAdjustmentDeadline: formData.reasonableAdjustmentDeadline,
        resultDate: formData.resultDate
      };

      if (editingExam !== null) {
     
        const response = await axios.put(`${serverUrl}/admin/update/exam-date/${examSchedules[editingExam]._id}`, payload);
        const updatedSchedules = [...examSchedules];
        updatedSchedules[editingExam] = response.data.examSchedule;
        setExamSchedules(updatedSchedules);
      } else {
    
        const response = await axios.post(`${serverUrl}/add/exam-date`, payload);
        setExamSchedules([...examSchedules, response.data.examSchedule]);
      }

      setShowForm(false);
      setFormData({
        examName: '',
        applicationStart: '',
        applicationEnd: '',
        examDate: '',
        fee: '',
        reasonableAdjustmentDeadline: '',
        resultDate: ''
      });
      setEditingExam(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save exam schedule');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (index) => {
    const exam = examSchedules[index];
    setFormData({
      examName: exam.examName || '',
      applicationStart: exam.applicationPeriod?.startDate?.split('T')[0] || '',
      applicationEnd: exam.applicationPeriod?.endDate?.split('T')[0] || '',
      examDate: exam.examDate?.split('T')[0] || '',
      fee: exam.fee?.amount || '',
      reasonableAdjustmentDeadline: exam.reasonableAdjustmentDeadline?.split('T')[0] || '',
      resultDate: exam.resultDate?.split('T')[0] || ''
    });
    setEditingExam(index);
    setShowForm(true);
    setError(null);
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  };

  const handleDelete = async (index) => {
    setLoading(true);
    try {
      await axios.delete(`${serverUrl}/admin/delete/exam-date/${examSchedules[index]._id}`);
      const updated = [...examSchedules];
      updated.splice(index, 1);
      setExamSchedules(updated);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete exam schedule');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      <div className="flex flex-wrap gap-2 justify-between items-center mb-4 bg-white p-6 rounded-xl shadow-md border-l-4 border-purple-500">
        <h2 className="text-2xl font-semibold mb-4">Exam Schedule Management</h2>
        <div className="flex gap-2">
          <button
            className="mb-4 bg-purple-950 hover:bg-indigo-700 cursor-pointer text-white px-4 py-2 rounded disabled:opacity-50"
            onClick={handleAddExam}
            disabled={loading}
          >
            {showForm ? 'Close Form' : 'Add Exam'}
          </button>
          <button
            className="mb-4 bg-gray-400 hover:bg-gray-500 cursor-pointer text-white px-4 py-2 rounded disabled:opacity-50"
            onClick={() => navigate(-1)}
            disabled={loading}
          >
            Back to Courses
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded mb-4">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white shadow-md rounded p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-semibold">Exam Name</label>
              <input
                type="text"
                name="examName"
                value={formData.examName}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Application Period Start</label>
              <input
                type="date"
                name="applicationStart"
                value={formData.applicationStart}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Application Period End</label>
              <input
                type="date"
                name="applicationEnd"
                value={formData.applicationEnd}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Exam Date</label>
              <input
                type="date"
                name="examDate"
                value={formData.examDate}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Fees (INR)</label>
              <input
                type="number"
                name="fee"
                value={formData.fee}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                min="0"
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Reasonable Adjustment Deadline</label>
              <input
                type="date"
                name="reasonableAdjustmentDeadline"
                value={formData.reasonableAdjustmentDeadline}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
            <div>
              <label className="block mb-1 font-semibold">Results By</label>
              <input
                type="date"
                name="resultDate"
                value={formData.resultDate}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-4 bg-purple-950 hover:bg-indigo-700 cursor-pointer text-white px-4 py-2 rounded disabled:opacity-50"
            disabled={loading}
          >
            {editingExam !== null ? 'Update Exam' : 'Add Exam'}
          </button>
        </form>
      )}

      {loading && (
        <div className="text-center py-4">
          <p>Loading...</p>
        </div>
      )}

      <div className="overflow-x-auto rounded-md shadow">
        <table className="min-w-full bg-white border">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="border px-4 py-2">Exam Name</th>
              <th className="border px-4 py-2">Application Period</th>
              <th className="border px-4 py-2">Exam Date</th>
              <th className="border px-4 py-2">Fees (INR)</th>
              <th className="border px-4 py-2">Reasonable Adjustment Deadline</th>
              <th className="border px-4 py-2">Results By</th>
              <th className="border px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {examSchedules.map((exam, idx) => (
              <tr key={exam._id} className="border-t">
                <td className="border px-4 py-2">{exam.examName}</td>
                <td className="border px-4 py-2">
                  {formatDate(exam.applicationPeriod?.startDate)} to {formatDate(exam.applicationPeriod?.endDate)}
                </td>
                <td className="border px-4 py-2">{formatDate(exam.examDate)}</td>
                <td className="border px-4 py-2">{exam.fee?.amount}</td>
                <td className="border px-4 py-2">{formatDate(exam.reasonableAdjustmentDeadline)}</td>
                <td className="border px-4 py-2">{formatDate(exam.resultDate)}</td>
                <td className="px-4 py-2 flex space-x-2">
                  <button
                    onClick={() => handleEdit(idx)}
                    className="text-blue-500 hover:text-blue-700 disabled:opacity-50"
                    disabled={loading}
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(idx)}
                    className="text-red-500 hover:text-red-700 disabled:opacity-50"
                    disabled={loading}
                  >
                    <FaTrash size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {examSchedules.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="text-center text-gray-500 py-4 border">
                  No exam schedules available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AddExamDate;