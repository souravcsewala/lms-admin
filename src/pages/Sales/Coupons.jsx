import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { useParams } from 'react-router-dom'; 
import { serverUrl } from '../../global/server';

const Coupons = () => {
  const { courseId } = useParams(); 

  const [coupons, setCoupons] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    startDate: '',
    endDate: '',
    maxUsage: '',
    courseId: courseId || '',
    status: 'Active',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const couponsPerPage = 10;
  const indexOfLastCoupon = currentPage * couponsPerPage;
  const indexOfFirstCoupon = indexOfLastCoupon - couponsPerPage;
  const currentCoupons = coupons.slice(indexOfFirstCoupon, indexOfLastCoupon);
  const totalPages = Math.ceil(coupons.length / couponsPerPage);

  useEffect(() => {
    fetchCoupons();
  }, [courseId]);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${serverUrl}/get-coupon/${courseId}`);
      if (response.data.success) {
        const formattedCoupons = response.data.data.map(coupon => ({
          id: coupon._id,
          code: coupon.code,
          type: coupon.discountType,
          discount: coupon.discountValue,
          status: coupon.isActive ? 'Active' : 'Inactive', 
          startDate: coupon.startDate,
          endDate: coupon.endDate,
          maxUsage: coupon.maxUsage,
          courseId: coupon.courseId,
          usedCount: coupon.usedCount || 0, // Added usedCount from schema
        }));
        setCoupons(formattedCoupons);
      } else {
        setError(response.data.message);
      }
    } catch (err) {
      setError('Failed to fetch coupons.');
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

  const handleAddCoupon = () => {
    if (showForm) {
      setShowForm(false);
      setFormData({
        code: '',
        discountType: 'percentage',
        discountValue: '',
        startDate: '',
        endDate: '',
        maxUsage: '',
        courseId: courseId || '',
        status: 'Active',
      });
      setEditingCoupon(null);
      setError('');
    } else {
      setFormData({
        code: '',
        discountType: 'percentage',
        discountValue: '',
        startDate: '',
        endDate: '',
        maxUsage: '',
        courseId: courseId || '',
        status: 'Active',
      });
      setEditingCoupon(null);
      setShowForm(true);
      setError('');
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
    }
  };

  const handleEdit = (coupon) => {
    setFormData({
      code: coupon.code,
      discountType: coupon.type,
      discountValue: coupon.discount,
      startDate: coupon.startDate ? coupon.startDate.split('T')[0] : '', 
      endDate: coupon.endDate ? coupon.endDate.split('T')[0] : '', 
      maxUsage: coupon.maxUsage || '',
      courseId: coupon.courseId,
      status: coupon.status,
    });
    setEditingCoupon(coupon);
    setShowForm(true);
    setError('');
    setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 100);
  };

  const handleDelete = async (couponId) => {
    if (window.confirm('Are you sure you want to delete this coupon?')) {
      setLoading(true);
      try {
        const response = await axios.delete(`${serverUrl}/delete-coupon/${couponId}/${courseId}`);
        if (response.data.success) {
          setCoupons(coupons.filter((coupon) => coupon.id !== couponId));
        } else {
          setError(response.data.message);
        }
      } catch (err) {
        setError('Failed to delete coupon.');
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
      code: formData.code.toUpperCase(),
      discountType: formData.discountType,
      discountValue: parseFloat(formData.discountValue),
      startDate: formData.startDate,
      endDate: formData.endDate,
      maxUsage: formData.maxUsage ? parseInt(formData.maxUsage) : undefined,
      courseId: formData.courseId,
      isActive: formData.status === 'Active',
    };

    try {
      let response;

      if (editingCoupon) {
        response = await axios.put(
          `${serverUrl}/edit-coupon/${editingCoupon.id}/${courseId}`,
          payload
        );
      } else {
        response = await axios.post(`${serverUrl}/add/coupon`, payload);
      }

      if (response.data.success) {
        const updatedData = {
          id: response.data.data._id || editingCoupon?.id,
          code: response.data.data.code,
          type: response.data.data.discountType,
          discount: response.data.data.discountValue,
          status: response.data.data.isActive ? 'Active' : 'Inactive',
          startDate: response.data.data.startDate,
          endDate: response.data.data.endDate,
          maxUsage: response.data.data.maxUsage,
          courseId: response.data.data.courseId,
          usedCount: response.data.data.usedCount || 0, // Added usedCount
        };

        if (editingCoupon) {
          setCoupons(
            coupons.map((coupon) =>
              coupon.id === editingCoupon.id ? updatedData : coupon
            )
          );
        } else {
          setCoupons([...coupons, updatedData]);
        }

        setShowForm(false);
        setFormData({
          code: '',
          discountType: 'percentage',
          discountValue: '',
          startDate: '',
          endDate: '',
          maxUsage: '',
          courseId: courseId || '',
          status: 'Active',
        });
        setEditingCoupon(null);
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
        <h2 className="text-2xl font-semibold mb-4">Coupon Management</h2>
        <button
          className="mb-4 bg-cyan-600 hover:bg-cyan-700 cursor-pointer text-white px-4 py-2 rounded"
          onClick={handleAddCoupon}
          disabled={loading}
        >
          {showForm ? 'Close Form' : 'Add Coupon'}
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 font-semibold">Coupon Code</label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">Discount Type</label>
              <select
                name="discountType"
                value={formData.discountType}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                disabled={loading}
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>

            <div>
              <label className="block mb-1 font-semibold">Discount Value</label>
              <input
                type="number"
                name="discountValue"
                value={formData.discountValue}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                min="0"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">Start Date</label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">End Date</label>
              <input
                type="date"
                name="endDate"
                value={formData.endDate}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">Max Usage</label>
              <input
                type="number"
                name="maxUsage"
                value={formData.maxUsage}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                min="1"
                disabled={loading}
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                disabled={loading}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="mt-4 bg-cyan-600 hover:bg-cyan-700 cursor-pointer text-white px-4 py-2 rounded"
            disabled={loading}
          >
            {editingCoupon ? 'Update Coupon' : 'Add Coupon'}
          </button>
        </form>
      )}

      <div className="overflow-x-auto rounded-md shadow">
        <table className="min-w-full bg-white shadow-black">
          <thead>
            <tr className="bg-gray-100 text-left">
              <th className="px-4 py-2">Coupon Code</th>
              <th className="px-4 py-2">Discount Type</th>
              <th className="px-4 py-2">Discount</th>
              <th className="px-4 py-2">Start Date</th>
              <th className="px-4 py-2">End Date</th>
              <th className="px-4 py-2">Max Usage</th>
              <th className="px-4 py-2">Used Count</th> {/* Added Used Count column */}
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {currentCoupons.map((coupon) => (
              <tr key={coupon.id} className="border-t">
                <td className="px-4 py-2">{coupon.code}</td>
                <td className="px-4 py-2">{coupon.type}</td>
                <td className="px-4 py-2">{coupon.discount}</td>
                <td className="px-4 py-2">
                  {coupon.startDate ? new Date(coupon.startDate).toLocaleDateString() : '-'}
                </td>
                <td className="px-4 py-2">
                  {coupon.endDate ? new Date(coupon.endDate).toLocaleDateString() : '-'}
                </td>
                <td className="px-4 py-2">{coupon.maxUsage || 'Unlimited'}</td>
                <td className="px-4 py-2">{coupon.usedCount}</td> {/* Added Used Count display */}
                <td className="px-4 py-2">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium 
                      ${coupon.status === 'Active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                  >
                    {coupon.status}
                  </span>
                </td>
                <td className="px-4 py-2 flex space-x-2">
                  <button
                    onClick={() => handleEdit(coupon)}
                    className="text-blue-500 hover:text-blue-700"
                    disabled={loading}
                  >
                    <FaEdit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(coupon.id)}
                    className="text-red-500 hover:text-red-700"
                    disabled={loading}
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

export default Coupons;