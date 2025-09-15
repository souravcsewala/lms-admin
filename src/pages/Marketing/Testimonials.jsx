import React, { useState, useEffect, useRef } from 'react';
import { FiFilter, FiChevronDown, FiTrash2, FiEdit } from 'react-icons/fi';
import { AiFillStar } from 'react-icons/ai';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const Testimonials = () => {
  const [sortOrder, setSortOrder] = useState('newest');
  const [displayedTests, setDisplayedTests] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [page, setPage] = useState(1);
  const [isDropdownOpen, setIsDropdown] = useState(false);
  const [isCreateModal, setCreateModal] = useState(false);
  const [isEditModal, setEditModal] = useState(false);
  const [editTestimonial, setEditTestimonial] = useState(null);
  const [error, setError] = useState(null);
  const testimonialsPerPage = 6;
  const observer = useRef();
  const lastTestimonialRef = useRef();
  const dropdownRef = useRef();

  // Form fields
  const [formData, setFormData] = useState({
    fullName: '',
    profileimage: '',
    profession: '',
    ratings: '1',
    comment: '',
  });

  // Log component mount/unmount
  useEffect(() => {
    console.log('Testimonials component mounted');
    return () => console.log('Testimonials component unmounted');
  }, []);

  // Catch uncaught errors
  useEffect(() => {
    const handleError = (event) => {
      console.error('Uncaught error:', event.error);
    };
    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch testimonials
  useEffect(() => {
    const fetchTestimonials = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get/testinominal`);
        console.log('Fetched testimonials:', response.data.testimonials);
        setTestimonials(response.data.testimonials || []);
        setError(null);
      } catch (error) {
        console.error('Error fetching testimonials:', error);
        setError('Failed to fetch testimonials. Please try again.');
      }
    };
    fetchTestimonials();
  }, []);

  // Delete testimonial
  const handleDelete = async (id) => {
    console.log('handleDelete called with ID:', id);
    if (!id) {
      console.error('Invalid testimonial ID:', id);
      setError('Invalid testimonial ID. Cannot delete.');
      return;
    }
    try {
      console.log('Sending DELETE request to:', `${serverUrl}/delete-testinominal/${id}`); // Updated endpoint
      const response = await axios.delete(`${serverUrl}/delete-testinominal/${id}`);
      console.log('Delete API Response:', response.data);
      setTestimonials(testimonials.filter((test) => test._id !== id));
      setError(null);
    } catch (error) {
      console.error('Error deleting testimonial:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        fullError: JSON.stringify(error, null, 2), // Stringify full error for clarity
      });
      let errorMessage = 'Failed to delete testimonial. Please try again.';
      if (error.response) {
        switch (error.response.status) {
          case 404:
            errorMessage = 'Testimonial not found. It may have been deleted already.';
            break;
          case 401:
            errorMessage = 'Unauthorized. Please check your authentication.';
            break;
          case 500:
            errorMessage = 'Server error. Please contact the administrator.';
            break;
          default:
            errorMessage = error.response.data?.message || errorMessage;
        }
      } else if (error.request) {
        errorMessage = 'No response from server. Please check your network or server status.';
      }
      setError(errorMessage);
    }
  };

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Handle file input
  const handleFileChange = (e) => {
    setFormData({ ...formData, profileimage: e.target.files[0] });
  };

  // Create testimonial
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append('fullName', formData.fullName);
    formDataToSend.append('profileimage', formData.profileimage);
    formDataToSend.append('profession', formData.profession);
    formDataToSend.append('ratings', formData.ratings);
    formDataToSend.append('comment', formData.comment);

    try {
      const response = await axios.post(`${serverUrl}/create-testinominal`, formDataToSend, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setTestimonials([...testimonials, response.data.testimonial]);
      setCreateModal(false);
      setFormData({ fullName: '', profileimage: '', profession: '', ratings: '1', comment: '' });
      setError(null);
    } catch (error) {
      console.error('Error creating testimonial:', error);
      setError('Failed to create testimonial. Please try again.');
    }
  };

  // Open edit modal
  const openEditModal = (testimonial) => {
    console.log('Opening edit modal for testimonial:', testimonial);
    setEditTestimonial(testimonial);
    setFormData({
      fullName: testimonial.fullName,
      profileimage: '',
      profession: testimonial.profession,
      ratings: testimonial.ratings.toString(),
      comment: testimonial.comment,
    });
    setEditModal(true);
  };

  // Edit testimonial
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    const formDataToSend = new FormData();
    formDataToSend.append('fullName', formData.fullName);
    if (formData.profileimage) formDataToSend.append('profileimage', formData.profileimage);
    formDataToSend.append('profession', formData.profession);
    formDataToSend.append('ratings', formData.ratings);
    formDataToSend.append('comment', formData.comment);

    try {
      const response = await axios.put(
        `${serverUrl}/edit-testimonial/${editTestimonial._id}`,
        formDataToSend,
        {
          headers: { 'Content-Type': 'multipart/form-data' },
        }
      );
      setTestimonials(
        testimonials.map((test) =>
          test._id === editTestimonial._id ? response.data.testimonial : test
        )
      );
      setEditModal(false);
      setFormData({ fullName: '', profileimage: '', profession: '', ratings: '1', comment: '' });
      setEditTestimonial(null);
      setError(null);
    } catch (error) {
      console.error('Error editing testimonial:', error);
      setError('Failed to edit testimonial. Please try again.');
    }
  };

  // Sort testimonials
  const sortedTestimonials = [...testimonials]
    .filter((test) => test && test.createdAt && test.ratings !== undefined)
    .sort((a, b) => {
      if (sortOrder === 'highest') return b.ratings - a.ratings;
      if (sortOrder === 'lowest') return a.ratings - b.ratings;

      const parseDate = (dateStr) => {
        if (!dateStr || typeof dateStr !== 'string') return new Date(0);
        try {
          return new Date(dateStr);
        } catch {
          return new Date(0);
        }
      };

      const dateA = parseDate(a.createdAt);
      const dateB = parseDate(b.createdAt);
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  // Update displayed testimonials
  useEffect(() => {
    console.log('Rendering testimonials:', sortedTestimonials.slice(0, page * testimonialsPerPage));
    setDisplayedTests(sortedTestimonials.slice(0, page * testimonialsPerPage));
  }, [page, sortOrder, testimonials]);

  // Infinite scrolling
  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '20px',
      threshold: 1.0,
    };
    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && displayedTests.length < sortedTestimonials.length) {
        setPage((prev) => prev + 1);
      }
    }, options);
    if (lastTestimonialRef.current) {
      observer.current.observe(lastTestimonialRef.current);
    }
    return () => {
      if (observer.current) observer.current.disconnect();
    };
  }, [displayedTests]);

  const handleSortChange = (value) => {
    setSortOrder(value);
    setPage(1);
    setIsDropdown(false);
  };

  const sortOptions = [
    { label: 'Newest First', value: 'newest' },
    { label: 'Oldest First', value: 'oldest' },
    { label: 'Highest Rated', value: 'highest' },
    { label: 'Lowest Rated', value: 'lowest' },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h1 className="text-2xl font-semibold text-gray-800">User Testimonials</h1>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setCreateModal(true)}
            className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Create Testimonial
          </button>
          <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors">
            <FiFilter className="text-blue-500 text-lg" />
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsDropdown(!isDropdownOpen)}
                className="flex items-center gap-2 bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer pr-8"
              >
                {sortOptions.find((opt) => opt.value === sortOrder)?.label}
                <FiChevronDown
                  className={`text-gray-500 transition-transform duration-200 ${
                    isDropdownOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                  {sortOptions.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleSortChange(opt.value)}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition-colors duration-200 ${
                        sortOrder === opt.value ? 'text-blue-600 font-medium bg-blue-50' : 'text-gray-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>
      )}

      {/* Create Modal */}
      {isCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Create Testimonial</h2>
            <form onSubmit={handleCreateSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Profile Image</label>
                <input
                  type="file"
                  name="profileimage"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg px-3 py-2"
                  accept="image/*"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Profession</label>
                <input
                  type="text"
                  name="profession"
                  value={formData.profession}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Rating</label>
                <select
                  name="ratings"
                  value={formData.ratings}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Comment</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  rows="4"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreateModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Submit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Edit Testimonial</h2>
            <form onSubmit={handleEditSubmit}>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Profile Image (optional)</label>
                <input
                  type="file"
                  name="profileimage"
                  onChange={handleFileChange}
                  className="w-full border rounded-lg px-3 py-2"
                  accept="image/*"
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Profession</label>
                <input
                  type="text"
                  name="profession"
                  value={formData.profession}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Rating</label>
                <select
                  name="ratings"
                  value={formData.ratings}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  required
                >
                  {[1, 2, 3, 4, 5].map((num) => (
                    <option key={num} value={num}>{num}</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="block text-gray-700 mb-1">Comment</label>
                <textarea
                  name="comment"
                  value={formData.comment}
                  onChange={handleInputChange}
                  className="w-full border rounded-lg px-3 py-2"
                  rows="4"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  className="px-4 py-2 border rounded-lg text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 mt-10 gap-6">
        {displayedTests.length === 0 ? (
          <p className="text-gray-500 text-center col-span-full">No testimonials available.</p>
        ) : (
          displayedTests.map((testimonial, index) => (
            <div
              key={testimonial._id}
              ref={index === displayedTests.length - 1 ? lastTestimonialRef : null}
              className="group relative bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-blue-300" />
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <AiFillStar
                        key={i}
                        className={`text-lg ${
                          i < testimonial.ratings ? 'text-yellow-400' : 'text-gray-200'
                        }`}
                      />
                    ))}
                    <span className="ml-2 text-sm font-medium text-gray-500">
                      {testimonial.ratings}.0
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Edit button clicked for testimonial ID:', testimonial._id);
                        openEditModal(testimonial);
                      }}
                      className="text-blue-500 hover:text-blue-700 focus:outline-none relative z-10"
                      title="Edit Testimonial"
                    >
                      <FiEdit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        console.log('Delete button clicked for testimonial:', testimonial);
                        handleDelete(testimonial._id);
                      }}
                      className="text-red-500 hover:text-red-700 focus:outline-none relative z-10"
                      title="Delete Testimonial"
                    >
                      <FiTrash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                <p className="text-gray-600 mb-6 leading-relaxed italic">
                  "{testimonial.comment}"
                </p>
                <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                  <div className="flex items-center gap-3">
                    <img
                      src={testimonial.profileimage?.url || 'https://via.placeholder.com/40'}
                      alt={testimonial.fullName}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                    <div>
                      <h3 className="font-semibold text-gray-800 group-hover:text-blue-600 transition-colors">
                        {testimonial.fullName}
                      </h3>
                      <p className="text-sm text-gray-500">{testimonial.profession}</p>
                    </div>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(testimonial.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </span>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-br from-blue-50/0 to-blue-50/0 group-hover:from-blue-50/10 group-hover:to-blue-50/20 transition-all duration-300" />
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Testimonials;