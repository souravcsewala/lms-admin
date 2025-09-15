import React, { useState, useEffect } from 'react';
import { Editor } from '@tinymce/tinymce-react';
import { FiEdit } from 'react-icons/fi';
import { RiDeleteBinLine } from 'react-icons/ri';
import axios from 'axios';
import { serverUrl } from '../../global/server';
import { TINYMCE_API_KEY, tinymceConfig } from '../../common/tinymceConfig';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [totalCourses, setTotalCourses] = useState(0);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  const coursesPerPage = 10;
  const [currentTab, setCurrentTab] = useState(0);
  const tabs = ['Basic Info', 'Overview'];
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedFilter, setSelectedFilter] = useState('all');

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        let allCourses = [];
        let page = 1;
        let totalPages = 1;

        while (page <= totalPages) {
          const response = await axios.get(`${serverUrl}/course-list`, {
            params: {
              page,
              limit: coursesPerPage,
              search: searchQuery || undefined,
              category: selectedCategory !== 'all' ? selectedCategory : undefined,
              filter: selectedFilter !== 'all' ? selectedFilter : undefined,
            },
          });

          const coursesData = response.data?.data?.courses && Array.isArray(response.data.data.courses)
            ? response.data.data.courses
            : [];
          allCourses = [...allCourses, ...coursesData];
          totalPages = response.data?.data?.pagination?.totalPages || 1;
          page += 1;
        }

        setCourses(allCourses);
        setTotalCourses(allCourses.length);
      } catch (err) {
        setError('Failed to fetch courses. Please try again later.');
        console.error('Error fetching courses:', err);
        setCourses([]);
        setTotalCourses(0);
      }
    };
    fetchCourses();
  }, [searchQuery, selectedCategory, selectedFilter]);

  const filteredCourses = courses;

  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const paginatedCourses = filteredCourses.slice((currentPage - 1) * coursesPerPage, currentPage * coursesPerPage);

  console.log('filteredCourses.length:', filteredCourses.length);
  console.log('totalPages:', totalPages);
  console.log('currentPage:', currentPage);

  const [formData, setFormData] = useState({
    title: '',
    subTitle: '',
    courseSlug: '',
    thubline: '',
    description: '',
    isFREE: 'false',
    category: '',
    preference: 'low',
    price: '',
    durationType: '',
    duration: '',
    RunningStatus: '',
    ActualPrice: '',
    rating: '',
    registrationOptions: [],
    overview: {
      courseOverview: '',
      requirements: '',
      whoIsFor: '',
      additionalSection: { title: '', content: '' },
    },
  });

  const [newRegistrationOption, setNewRegistrationOption] = useState({
    type: '',
    price: '',
    currency: 'INR',
    isActive: true,
  });

  const handleEdit = (course) => {
    setEditingCourse(course);
    setCurrentTab(0);
    setError(null);

    setFormData({
      title: course.title || '',
      subTitle: course.subTitle || '',
      courseSlug: course.courseSlug || '',
      thubline: course.thubline || '',
      description: course.description || '',
      isFREE: course.isFREE ? 'true' : 'false',
      category: course.category || '',
      preference: course.preference || 'low',
      price: course.price || '',
      durationType: course.durationType || '',
      duration: course.duration || '',
      RunningStatus: course.RunningStatus || 'paused',
      ActualPrice: course.ActualPrice || '',
      rating: course.rating || '',
      registrationOptions: Array.isArray(course.registrationOptions) ? course.registrationOptions : [],
      overview: {
        courseOverview: course.overview?.courseOverview || '',
        requirements: course.overview?.requirements || '',
        whoIsFor: course.overview?.whoIsFor || '',
        additionalSection: {
          title: course.overview?.additionalSection?.title || '',
          content: course.overview?.additionalSection?.content || '',
        },
      },
    });
    setOpenEditDialog(true);
  };

  const handleDelete = async (courseId) => {
    try {
      await axios.delete(`${serverUrl}/remove/course/${courseId}`);
      setCourses(courses.filter(course => course._id !== courseId));
    } catch (err) {
     const errorMessage = err.response?.data?.message || 'Failed to save course. Please try again.';
      setError(errorMessage);
      console.error('Error deleting course:', err);
    }
  };

  const handleClose = () => {
    setOpenEditDialog(false);
    setOpenCreateDialog(false);
    setEditingCourse(null);
    setCurrentTab(0);
    setError(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      title: '',
      subTitle: '',
      courseSlug: '',
      thubline: '',
      description: '',
      isFREE: 'false',
      category: '',
      preference: 'low',
      price: '',
      durationType: '',
      duration: '',
      RunningStatus: '',
      ActualPrice: '',
      rating: '',
      registrationOptions: [],
      overview: {
        courseOverview: '',
        requirements: '',
        whoIsFor: '',
        additionalSection: { title: '', content: '' },
      },
    });
  };

  const validateTabFields = (tabIndex) => {
    switch (tabIndex) {
      case 0: // Basic Info
        if (!formData.title || !formData.courseSlug || !formData.category || !formData.durationType || !formData.duration) {
          setError('Please fill all required fields in Basic Info section');
          return false;
        }
        if (formData.category !== 'mrcp-paces') {
          if (formData.isFREE === 'false' && !formData.price) {
            setError('Please enter the course price');
            return false;
          }
        } else {
          if (!Array.isArray(formData.registrationOptions) || formData.registrationOptions.length === 0) {
            setError('Please add at least one registration option for MRCP PACES');
            return false;
          }
          const invalidOption = formData.registrationOptions.some((opt) => !opt?.type || opt?.price === '' || opt?.price === null || isNaN(Number(opt?.price)) || Number(opt?.price) < 0);
          if (invalidOption) {
            setError('Each registration option must have a type and a non-negative price');
            return false;
          }
        }
        return true;

      case 1: // Overview
        if (!formData.overview.courseOverview || !formData.overview.requirements || 
            !formData.overview.whoIsFor ) {
          setError('Please fill all required fields in Overview section');
          return false;
        }
        return true;

      default:
        return true;
    }
  };

  const handleNavigation = (direction) => {
    setError(null);
    if (direction === 'next') {
      const isValid = validateTabFields(currentTab);
      if (isValid && currentTab < tabs.length - 1) {
        setCurrentTab(prevTab => prevTab + 1);
      }
    } else if (direction === 'prev' && currentTab > 0) {
      setCurrentTab(prevTab => prevTab - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    let isValid = true;
    for (let i = 0; i < tabs.length; i++) {
      if (!validateTabFields(i)) {
        setCurrentTab(i);
        isValid = false;
        break;
      }
    }

    if (!isValid) {
      return;
    }

    const generatedSlug = formData.title
      ? formData.title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      : `course-${Date.now()}`;

    try {
      const courseData = {
        title: formData.title,
        subTitle: formData.subTitle,
        courseSlug: formData.courseSlug?.trim() || generatedSlug,
        thubline: formData.thubline,
        description: formData.description,
        isFREE: formData.isFREE === 'true',
        category: formData.category,
        preference: formData.preference,
        price: formData.isFREE === 'true' ? 0 : parseFloat(formData.price) || 0,
        durationType: formData.durationType,
        duration: formData.duration,
        RunningStatus: formData.RunningStatus,
        ActualPrice: formData.ActualPrice,
        rating: formData.rating,
        overview: {
          courseOverview: formData.overview.courseOverview,
          requirements: formData.overview.requirements,
          whoIsFor: formData.overview.whoIsFor,
          additionalSection: {
            title: formData.overview.additionalSection.title,
            content: formData.overview.additionalSection.content,
          },
        },
      };

      const formDataPayload = new FormData();
      Object.keys(courseData).forEach(key => {
        if (key === 'overview') {
          formDataPayload.append('overview[courseOverview]', courseData.overview.courseOverview);
          formDataPayload.append('overview[requirements]', courseData.overview.requirements);
          formDataPayload.append('overview[whoIsFor]', courseData.overview.whoIsFor);
          formDataPayload.append('overview[additionalSection][title]', courseData.overview.additionalSection.title);
          formDataPayload.append('overview[additionalSection][content]', courseData.overview.additionalSection.content);
        } else {
          formDataPayload.append(key, courseData[key]);
        }
      });

      // Append registration options for MRCP PACES category
      if (formData.category === 'mrcp-paces' && Array.isArray(formData.registrationOptions)) {
        formData.registrationOptions.forEach((opt, index) => {
          formDataPayload.append(`registrationOptions[${index}][type]`, opt.type ?? '');
          formDataPayload.append(`registrationOptions[${index}][price]`, opt.price ?? '');
          formDataPayload.append(`registrationOptions[${index}][currency]`, opt.currency ?? 'INR');
          formDataPayload.append(`registrationOptions[${index}][isActive]`, String(opt.isActive ?? true));
        });
      }

      let response;
      if (editingCourse) {
        response = await axios.put(`${serverUrl}/update/course/${editingCourse._id}`, formDataPayload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setCourses(courses.map(course =>
          course._id === editingCourse._id ? { ...course, ...response.data.data } : course
        ));
      } else {
        response = await axios.post(`${serverUrl}/add/course`, formDataPayload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        setCourses([...courses, response.data.data]);
      }
      handleClose();
    } catch (err) {
      // Handle server-side error messages
      const errorMessage = err.response?.data?.message || 'Failed to save course. Please try again.';
      setError(errorMessage);
      console.error('Error saving course:', err.response?.data || err.message);
    }
  };

  const handleChange = (e, section, subField) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => {
      if (section === 'overview' && subField) {
        if (subField === 'additionalSection') {
          return {
            ...prev,
            overview: {
              ...prev.overview,
              additionalSection: {
                ...prev.overview.additionalSection,
                [name]: value,
              },
            },
          };
        }
        return {
          ...prev,
          overview: { ...prev.overview, [subField]: value },
        };
      }
      if (type === 'radio') {
        return { ...prev, [name]: value };
      }
      return { ...prev, [name]: value };
    });
  };

  const addRegistrationOption = () => {
    setError(null);
    const { type, price, currency, isActive } = newRegistrationOption;
    if (!type || price === '' || price === null || isNaN(Number(price)) || Number(price) < 0) {
      setError('Please provide a valid type and a non-negative price for the registration option');
      return;
    }
    setFormData((prev) => ({
      ...prev,
      registrationOptions: [
        ...prev.registrationOptions,
        { type, price: Number(price), currency: currency || 'INR', isActive: Boolean(isActive) },
      ],
    }));
    setNewRegistrationOption({ type: '', price: '', currency: 'INR', isActive: true });
  };

  const updateRegistrationOption = (index, key, value) => {
    setFormData((prev) => {
      const updated = [...prev.registrationOptions];
      if (key === 'price') {
        updated[index] = { ...updated[index], [key]: value };
      } else if (key === 'isActive') {
        updated[index] = { ...updated[index], [key]: value };
      } else {
        updated[index] = { ...updated[index], [key]: value };
      }
      return { ...prev, registrationOptions: updated };
    });
  };

  const removeRegistrationOption = (index) => {
    setFormData((prev) => {
      const updated = [...prev.registrationOptions];
      updated.splice(index, 1);
      return { ...prev, registrationOptions: updated };
    });
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handleTabChange = (index) => {
    const isValid = validateTabFields(currentTab);
    if (isValid) {
      setCurrentTab(index);
      setError(null);
    }
  };

  const renderFormContent = () => {
    switch (currentTab) {
      case 0:
        return (
          <div className="border border-gray-200 rounded-xl mb-6 p-6 bg-white hover:shadow-lg transition-all duration-300 hover:border-blue-500 hover:-translate-y-1">
            <h2 className="text-2xl font-bold mb-6 text-blue-900 flex items-center">
              <span className="w-1 h-6 bg-blue-600 mr-2 rounded"></span>
              Basic Info
            </h2>
            <div className="space-y-4">
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Title *"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <label htmlFor="subTitle" className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
              <input
                type="text"
                name="subTitle"
                value={formData.subTitle}
                onChange={handleChange}
                placeholder="Subtitle"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <label htmlFor="courseSlug" className="block text-sm font-medium text-gray-700 mb-1">Course Slug *</label>
              <input
                type="text"
                name="courseSlug"
                value={formData.courseSlug}
                onChange={handleChange}
                placeholder="Course Slug *"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <label htmlFor="thumbnail-text" className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
              <div className="flex items-center gap-4 px-4 py-2 border border-gray-300 rounded-lg">
                <input
                  type="text"
                  id="thumbnail-text"
                  name="thubline"
                  value={formData.thubline}
                  onChange={handleChange}
                  className="flex-1 px-3 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                  placeholder="Enter thumbnail URL"
                />
                {formData.thubline ? (
                  <span className="text-green-600 flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    Valid
                  </span>
                ) : (
                  <span className="text-gray-500 italic">No URL entered</span>
                )}
              </div>
              {formData.thubline && (
                <img
                  src={formData.thubline}
                  alt="Thumbnail Preview"
                  className="mt-2 rounded-lg border w-32 h-20 object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                  }}
                />
              )}
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <Editor
                apiKey={TINYMCE_API_KEY}
                value={formData.description}
                init={tinymceConfig(280)}
                onEditorChange={(content) => setFormData((prev) => ({ ...prev, description: content }))}
              />
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Category *</label>
                <div className="space-y-2">
                  {['mrcp', 'edic', 'mbbs', 'neetpg', 'mrcp-part-2', 'mrcp-part-1', 'mrcp-paces', 'critical-care'].map((category) => (
                    <label key={category} className="flex items-center">
                      <input
                        type="radio"
                        name="category"
                        value={category}
                        checked={formData.category === category}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 hover:cursor-pointer"
                        required
                      />
                      <span className="ml-2 text-gray-700">{category}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Preference</label>
                <select
                  name="preference"
                  value={formData.preference}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="low">Not Featured</option>
                  <option value="high">Featured</option>
                </select>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Is The Course Free? *</label>
                <div className="space-y-2">
                  {['true', 'false'].map((option) => (
                    <label key={option} className="flex items-center">
                      <input
                        type="radio"
                        name="isFREE"
                        value={option}
                        checked={formData.isFREE === option}
                        onChange={handleChange}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 hover:cursor-pointer"
                        required
                      />
                      <span className="ml-2 text-gray-700">{option === 'true' ? 'Yes' : 'No'}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Offered Price {formData.category !== 'mrcp-paces' && formData.isFREE === 'false' ? '*' : ''}</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="Price"
                  className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${(formData.isFREE === 'true' || formData.category === 'mrcp-paces') ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  disabled={formData.isFREE === 'true' || formData.category === 'mrcp-paces'}
                  required={formData.category !== 'mrcp-paces' && formData.isFREE === 'false'}
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Actual Price {formData.category !== 'mrcp-paces' && formData.isFREE === 'false' ? '*' : ''}</label>
                <input
                  type="number"
                  name="ActualPrice"
                  value={formData.ActualPrice}
                  onChange={handleChange}
                  placeholder="Price"
                  className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${(formData.isFREE === 'true' || formData.category === 'mrcp-paces') ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  disabled={formData.isFREE === 'true' || formData.category === 'mrcp-paces'}
                  required={formData.category !== 'mrcp-paces' && formData.isFREE === 'false'}
                />
              </div>
              {formData.category === 'mrcp-paces' && (
                <div className="mt-6 border rounded-lg p-4 bg-blue-50 border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-3">Registration Options</h3>
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Type *</label>
                      <input
                        type="text"
                        value={newRegistrationOption.type}
                        onChange={(e) => setNewRegistrationOption((prev) => ({ ...prev, type: e.target.value }))}
                        placeholder="e.g., PACES Exam Registration"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price *</label>
                      <input
                        type="number"
                        min="0"
                        value={newRegistrationOption.price}
                        onChange={(e) => setNewRegistrationOption((prev) => ({ ...prev, price: e.target.value }))}
                        placeholder="0"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                      <select
                        value={newRegistrationOption.currency}
                        onChange={(e) => setNewRegistrationOption((prev) => ({ ...prev, currency: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="INR">INR</option>
                        <option value="USD">USD</option>
                        <option value="GBP">GBP</option>
                        <option value="EUR">EUR</option>
                      </select>
                    </div>
                    <div className="flex items-center space-x-2">
                      <input
                        id="newRegIsActive"
                        type="checkbox"
                        checked={newRegistrationOption.isActive}
                        onChange={(e) => setNewRegistrationOption((prev) => ({ ...prev, isActive: e.target.checked }))}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="newRegIsActive" className="text-sm text-gray-700">Active</label>
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={addRegistrationOption}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all duration-200 font-semibold hover:cursor-pointer"
                      >
                        Add Option
                      </button>
                    </div>
                  </div>
                  <div className="mt-4">
                    {formData.registrationOptions.length === 0 ? (
                      <p className="text-sm text-gray-600">No registration options added yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {formData.registrationOptions.map((opt, idx) => (
                          <div key={idx} className="grid grid-cols-1 md:grid-cols-6 gap-3 items-center bg-white p-3 rounded-lg border">
                            <input
                              type="text"
                              value={opt.type}
                              onChange={(e) => updateRegistrationOption(idx, 'type', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <input
                              type="number"
                              min="0"
                              value={opt.price}
                              onChange={(e) => updateRegistrationOption(idx, 'price', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                            <select
                              value={opt.currency || 'INR'}
                              onChange={(e) => updateRegistrationOption(idx, 'currency', e.target.value)}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            >
                              <option value="INR">INR</option>
                              <option value="USD">USD</option>
                              <option value="GBP">GBP</option>
                              <option value="EUR">EUR</option>
                            </select>
                            <div className="flex items-center space-x-2">
                              <input
                                id={`regActive-${idx}`}
                                type="checkbox"
                                checked={!!opt.isActive}
                                onChange={(e) => updateRegistrationOption(idx, 'isActive', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
                              />
                              <label htmlFor={`regActive-${idx}`} className="text-sm text-gray-700">Active</label>
                            </div>
                            <div className="md:col-span-2 flex justify-end">
                              <button
                                type="button"
                                onClick={() => removeRegistrationOption(idx)}
                                className="px-4 py-2 text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors duration-200 hover:cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration Type *</label>
                <select
                  name="durationType"
                  value={formData.durationType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select Duration Type</option>
                  <option value="day">Day</option>
                  <option value="month">Month</option>
                  <option value="year">Year</option>
                  <option value="minute">Minute</option>
                </select>
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration *</label>
                <input
                  type="text"
                  name="duration"
                  value={formData.duration}
                  onChange={handleChange}
                  placeholder="Duration *"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <input
                  type="number"
                  name="rating"
                  value={formData.rating}
                  onChange={handleChange}
                  placeholder="Rating (e.g., 4.5)"
                  step="0.1"
                  min="0"
                  max="5"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Running Status</label>
                <select
                  name="RunningStatus"
                  value={formData.RunningStatus}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:cursor-pointer"
                >
                  <option value="paused">Paused</option>
                  <option value="running">Active</option>
                  <option value="expired">Expired</option>
                </select>
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="border border-gray-200 rounded-xl mb-6 p-6 bg-white hover:shadow-lg transition-all duration-300 hover:border-blue-500 hover:-translate-y-1">
            <h2 className="text-2xl font-bold mb-6 text-blue-900 flex items-center">
              <span className="w-1 h-6 bg-blue-600 mr-2 rounded"></span>
              Overview
            </h2>
            <div className="space-y-4">
              <label htmlFor="courseOverview" className="block text-sm font-medium text-gray-700 mb-1">Course Overview *</label>
              <Editor
                apiKey={TINYMCE_API_KEY}
                value={formData.overview.courseOverview}
                init={tinymceConfig(320)}
                onEditorChange={(content) => setFormData((prev) => ({
                  ...prev,
                  overview: { ...prev.overview, courseOverview: content },
                }))}
              />
              <label htmlFor="requirements" className="block text-sm font-medium text-gray-700 mb-1">Requirements *</label>
              <Editor
                apiKey={TINYMCE_API_KEY}
                value={formData.overview.requirements}
                init={tinymceConfig(280)}
                onEditorChange={(content) => setFormData((prev) => ({
                  ...prev,
                  overview: { ...prev.overview, requirements: content },
                }))}
              />
              <label htmlFor="whoIsFor" className="block text-sm font-medium text-gray-700 mb-1">Who Is This Course For? *</label>
              <textarea
                name="whoIsFor"
                value={formData.overview.whoIsFor}
                onChange={e => handleChange(e, 'overview', 'whoIsFor')}
                placeholder="Who Is This Course For? *"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                required
              />
              <label htmlFor="additionalSectionTitle" className="block text-sm font-medium text-gray-700 mb-1">Additional Section Title</label>
              <input
                type="text"
                name="title"
                value={formData.overview.additionalSection.title}
                onChange={e => handleChange(e, 'overview', 'additionalSection')}
                placeholder="Additional Section Title"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              <label htmlFor="additionalSectionContent" className="block text-sm font-medium text-gray-700 mb-1">Additional Section Content</label>
              <textarea
                name="content"
                value={formData.overview.additionalSection.content}
                onChange={e => handleChange(e, 'overview', 'additionalSection')}
                placeholder="Additional Section Content"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderCreateForm = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-600">
          {error}
        </div>
      )}
      <div className="mb-8">
        <div className="flex justify-between mb-2 bg-gray-100 rounded-xl p-4 shadow-sm border border-gray-200">
          {tabs.map((tab, index) => (
            <div
              key={index}
              className={`flex-1 flex flex-col items-center transition-all duration-200 relative z-10 ${
                index === currentTab ? 'text-blue-700 font-bold' : 'text-gray-500'
              }`}
            >
              <div className="flex items-center w-full">
                {index > 0 && (
                  <div className={`h-1 flex-1 ${index <= currentTab ? 'bg-blue-600' : 'bg-gray-300'} transition-all duration-200`}></div>
                )}
                <div className="flex flex-col items-center">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                      index === currentTab
                        ? 'bg-blue-600 border-blue-600 text-white shadow-lg'
                        : index < currentTab
                          ? 'bg-blue-100 border-blue-600 text-blue-700'
                          : 'bg-white border-gray-300 text-gray-400'
                    }`}
                  >
                    {index + 1}
                  </div>
                  <span className={`text-xs mt-2 block ${
                    index === currentTab ? 'text-blue-700' : 'text-gray-500'
                  }`}>
                    {tab}
                  </span>
                </div>
                {index < tabs.length - 1 && (
                  <div className={`h-1 flex-1 ${index < currentTab ? 'bg-blue-600' : 'bg-gray-300'} transition-all duration-200`}></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="min-h-[400px]">
        {renderFormContent()}
      </div>
      <div className="flex justify-between mt-8 pt-6 border-t-2 border-gray-100">
        <div>
          {currentTab > 0 && (
            <button
              type="button"
              onClick={() => handleNavigation('prev')}
              className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:cursor-pointer transition-all duration-200 font-semibold"
            >
              Previous
            </button>
          )}
        </div>
        <div className="flex gap-4">
          {currentTab < tabs.length - 1 ? (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:cursor-pointer transition-all duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleNavigation('next')}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 hover:cursor-pointer transition-all duration-200 font-semibold"
              >
                Next
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:cursor-pointer transition-all duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 hover:cursor-pointer transition-all duration-200 font-bold shadow-lg hover:shadow-xl"
              >
                Create Course
              </button>
            </>
          )}
        </div>
      </div>
    </form>
  );

  const renderEditForm = () => (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-600">
          {error}
        </div>
      )}
      <div className="mb-8">
        <div className="flex justify-between mb-2 bg-gray-100 rounded-xl p-4 shadow-sm border border-gray-200">
          {tabs.map((tab, index) => (
            <div
              key={index}
              onClick={() => handleTabChange(index)}
              className={`flex-1 flex flex-col items-center cursor-pointer transition-all duration-200 relative z-10 ${
                index === currentTab ? 'text-blue-700 font-bold' : 'text-gray-500'
              }`}
            >
              <div className="flex items-center w-full">
                {index > 0 && (
                  <div className={`h-1 flex-1 ${index <= currentTab ? 'bg-blue-600' : 'bg-gray-300'} transition-all duration-200`}></div>
                )}
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-all duration-200 ${
                    index === currentTab
                      ? 'bg-blue-600 border-blue-600 text-white shadow-lg'
                      : index < currentTab
                        ? 'bg-blue-100 border-blue-600 text-blue-700'
                        : 'bg-white border-gray-300 text-gray-400'
                  }`}
                >
                  {index + 1}
                </div>
                {index < tabs.length - 1 && (
                  <div className={`h-1 flex-1 ${index < currentTab ? 'bg-blue-600' : 'bg-gray-300'} transition-all duration-200`}></div>
                )}
              </div>
              <span className={`text-xs mt-2 block ${
                index === currentTab ? 'text-blue-700' : 'text-gray-500'
              }`}>
                {tab}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="min-h-[400px]">
        {renderFormContent()}
      </div>
      <div className="flex justify-end mt-8 pt-6 border-t-2 border-gray-100">
        <div className="flex gap-4">
          <button
            type="button"
            onClick={handleClose}
            className="px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 hover:cursor-pointer transition-all duration-200 font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-8 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 hover:cursor-pointer transition-all duration-200 font-bold shadow-lg hover:shadow-xl"
          >
            Save Changes
          </button>
        </div>
      </div>
    </form>
  );

  const renderEditDialog = () => (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto ${openEditDialog ? 'block' : 'hidden'}`}
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
          aria-hidden="true"
          onClick={handleClose}
        ></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div className="bg-gradient-to-b from-white to-blue-50 rounded-xl border border-gray-200 p-8 m-4 shadow-lg">
            <h2 className="text-center text-3xl font-extrabold mb-6 pb-4 border-b-2 border-gray-100 text-blue-900">
              Edit Course
            </h2>
            <div className="max-h-[80vh] overflow-y-auto">
              {renderEditForm()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderCreateDialog = () => (
    <div
      className={`fixed inset-0 z-50 overflow-y-auto ${openCreateDialog ? 'block' : 'hidden'}`}
      aria-labelledby="modal-title"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" 
          aria-hidden="true"
        ></div>
        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true"></span>
        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-4xl sm:w-full">
          <div className="bg-gradient-to-b from-white to-blue-50 rounded-xl border border-gray-200 p-8 m-4 shadow-lg">
            <h2 className="text-center text-3xl font-extrabold mb-6 pb-4 border-b-2 border-gray-100 text-blue-900">
              Create New Course
            </h2>
            <div className="max-h-[80vh] overflow-y-auto">
              {renderCreateForm()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {error && (
        <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-red-600">
          {error}
        </div>
      )}
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Courses List</h2>
        <div className="flex items-center gap-4">
          <div className="relative w-48">
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
            >
              <option value="all">All Categories</option>
              <option value="mrcp-part-1">MRCP Part-1</option>
              <option value="mrcp-part-2">MRCP Part-2</option>
              <option value="mrcp-paces">MRCP PACES</option>
              <option value="critical-care">Critical Care</option>
              <option value="mbbs">MBBS</option>
              <option value="neetpg">NEETPG</option>
            </select>
          </div>
          <div className="relative w-48">
            <select
              value={selectedFilter}
              onChange={(e) => {
                setSelectedFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
            >
              <option value="all">All Courses</option>
              <option value="featured">Featured</option>
              <option value="free_course">Free Courses</option>
            </select>
          </div>
          <div className="relative w-96">
            <input
              type="text"
              placeholder="Search courses by Name..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-10 pr-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>
      <div className="flex justify-end items-center mb-6">
        <button
          onClick={() => setOpenCreateDialog(true)}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center hover:cursor-pointer"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Create New Course
        </button>
      </div>
      <div className="bg-white rounded-lg shadow-md overflow-hidden mt-10">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-m font-bold text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-m font-bold text-gray-500 uppercase tracking-wider">Price (INR)</th>
              <th className="px-6 py-3 text-left text-m font-bold text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-m font-bold text-gray-500 uppercase tracking-wider">Duration</th>
              <th className="px-6 py-3 text-left text-m font-bold text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {paginatedCourses.map((course) => (
              <tr key={course._id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{course.title}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{course.price}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span
                    className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                      course.RunningStatus === 'running'
                        ? 'bg-green-200 text-green-800'
                        : course.RunningStatus === 'paused'
                        ? 'bg-yellow-200 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {course.RunningStatus === 'running'
                      ? 'Active'
                      : course.RunningStatus === 'paused'
                      ? 'Paused'
                      : 'Expired'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{course.duration} {course.durationType}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <button
                    onClick={() => handleEdit(course)}
                    title="Edit Course"
                    className="p-2 mr-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 hover:cursor-pointer hover:text-blue-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                  >
                    <FiEdit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(course._id)}
                    title="Delete Course"
                    className="p-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 hover:text-red-700 hover:cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
                  >
                    <RiDeleteBinLine className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="text-sm text-gray-700 mt-4 text-center">
        Showing {Math.min((currentPage - 1) * coursesPerPage + 1, filteredCourses.length)} to{' '}
        {Math.min(currentPage * coursesPerPage, filteredCourses.length)} of {filteredCourses.length} courses
      </div>
      <div className="flex justify-center items-center mt-6 gap-2">
        <button
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className={`px-3 py-1 rounded-lg border font-medium ${
            currentPage === 1
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'
          }`}
        >
          Previous
        </button>
        {Array.from({ length: totalPages }, (_, i) => (
          <button
            key={i + 1}
            onClick={() => handlePageChange(i + 1)}
            className={`px-3 py-1 rounded-lg border font-medium ${
              currentPage === i + 1
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'
            }`}
          >
            {i + 1}
          </button>
        ))}
        <button
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className={`px-3 py-1 rounded-lg border font-medium ${
            currentPage >= totalPages
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : 'bg-white text-gray-700 hover:bg-blue-50 hover:text-blue-700 hover:cursor-pointer'
          }`}
        >
          Next
        </button>
      </div>
      {renderEditDialog()}
      {renderCreateDialog()}
    </div>
  );
};

export default Courses;