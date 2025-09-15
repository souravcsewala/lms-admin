import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const Addstudentform = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    userEmail: '',
    installmentPayment: false,
    firstPayment: '',
  });
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const response = await axios.get(`${serverUrl}/details/course/${courseId}`);
        if (response.data.success && response.data.data) {
          setCourse(response.data.data);
        } else {
          throw new Error('Invalid response structure');
        }
        setLoading(false);
      } catch (err) {
        setError(err.message || 'Error fetching course');
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const { userEmail, installmentPayment, firstPayment } = formData;

    if (!userEmail) {
      setFormError('User email is required');
      return;
    }

    if (installmentPayment) {
      const fp = parseFloat(firstPayment);
      if (isNaN(fp) || fp <= 0 || fp >= course.price) {
        setFormError('Invalid first payment amount');
        return;
      }
    }

    try {
      const payload = {
        userEmail,
        courseId,
        installmentPayment,
        ...(installmentPayment && { firstPayment: parseFloat(firstPayment) }),
      };

      const response = await axios.post(`${serverUrl}/admin-enroll`, payload);

      if (response.status === 201) {
        alert(response.data.message);
        navigate('/add-student/courselist');
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Error enrolling student');
    }
  };

  if (loading) {
    return <div className="p-4">Loading course...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-600">Error: {error}</div>;
  }

  if (!course) {
    return <div className="p-4">Course not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
        <h2 className="text-2xl font-semibold">Add Student to {course.title}</h2>
        <button
          onClick={() => navigate('/add-student/courselist')}
          className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors duration-200"
        >
          Back to Course List
        </button>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <p className="mb-4">Course Price: {course.price} {course.currency || 'INR'}</p>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700">Student Email</label>
            <input
              type="email"
              name="userEmail"
              value={formData.userEmail}
              onChange={handleInputChange}
              className="mt-1 p-2 w-full border rounded-lg focus:ring-cyan-500 focus:border-cyan-500"
              required
            />
          </div>
          <div className="mb-4 flex items-center">
            <input
              type="checkbox"
              name="installmentPayment"
              checked={formData.installmentPayment}
              onChange={handleInputChange}
              className="mr-2"
            />
            <label className="text-sm font-medium text-gray-700">Installment Payment</label>
          </div>
          {formData.installmentPayment && (
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700">First Payment</label>
              <input
                type="number"
                name="firstPayment"
                value={formData.firstPayment}
                onChange={handleInputChange}
                className="mt-1 p-2 w-full border rounded-lg focus:ring-cyan-500 focus:border-cyan-500"
                min="1"
                max={course.price - 1}
                step="0.01"
                required
              />
            </div>
          )}
          {formError && <div className="text-red-500 mb-4">{formError}</div>}
          <button
            type="submit"
            className="bg-cyan-600 text-white px-4 py-2 rounded-lg hover:bg-cyan-700 transition-colors duration-200"
          >
            Enroll Student
          </button>
        </form>
      </div>
    </div>
  );
};

export default Addstudentform;