import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash, FaLink } from 'react-icons/fa';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const AddLiveClasses = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const submitFormRef = useRef(null);
  const editFormRef = useRef(null);

  
  const [classes, setClasses] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [noClassesMessage, setNoClassesMessage] = useState(null);

  const [submitFormData, setSubmitFormData] = useState({
    courseId: courseId,
    classType: 'upcoming', 
    joinLink: '',
    date: '',
    time: '',
    status: 'upcoming', 
  });
  // State for the edit form data
  const [editFormData, setEditFormData] = useState({
    courseId: courseId,
    classType: 'Upcoming', // Fixed to Upcoming
    joinLink: '',
    date: '',
    time: '',
    status: 'upcoming',
  });
  
  const [editIndex, setEditIndex] = useState(null);
  // State to show/hide the submit/edit forms
  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  // State for which tab is active (Upcoming/Completed)
  const [activeTab, setActiveTab] = useState('Upcoming');
  // State for how many classes to show (for infinite scroll)
  const [visibleCount, setVisibleCount] = useState(4);
  // State for loading more classes (infinite scroll)
  const [isFetching, setIsFetching] = useState(false);

  // Fetch live classes from the API
  useEffect(() => {
    const fetchLiveClasses = async () => {
      try {
        const response = await axios.get(`${serverUrl}/admin-fetch-live-class/${courseId}`);
        if (response.data.message === 'Live classes retrieved successfully' && response.data.classes) {
       
          const mappedClasses = response.data.classes.map(cls => ({
            _id: cls._id,
            courseId: cls.courseId,
            classType: cls.classType,
            joinLink: cls.classJoinLink,
            date: new Date(cls.date).toISOString().split('T')[0], // Format to YYYY-MM-DD
            time: cls.time,
            status: cls.status,
          }));
          setClasses(mappedClasses);
          setNoClassesMessage(null);
        } else if (response.data.message === 'No live classes found for this course') {
          setClasses([]);
          setNoClassesMessage(response.data.message);
        } else {
          throw new Error('Invalid response structure');
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchLiveClasses();
  }, [courseId]);

  // Handle changes in the submit form fields
  const handleSubmitChange = (e) => {
    const { name, value } = e.target;
    setSubmitFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle changes in the edit form fields
  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Handle submit form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Add new class via API
      const payload = {
        courseId: submitFormData.courseId,
        classType: submitFormData.classType, // Already lowercase 'upcoming'
        classJoinLink: submitFormData.joinLink,
        date: submitFormData.date,
        time: submitFormData.time,
        status: submitFormData.status, // Already 'upcoming'
      };

      const response = await axios.post(`${serverUrl}/create-class/${courseId}`, payload);

      if (response.data.message === 'Class created successfully' && response.data.class) {
        const newClass = {
          _id: response.data.class._id,
          courseId: response.data.class.courseId,
          classType: response.data.class.classType, 
          joinLink: response.data.class.classJoinLink,
          date: new Date(response.data.class.date).toISOString().split('T')[0], // Format to YYYY-MM-DD
          time: response.data.class.time,
          status: response.data.class.status,
        };
        setClasses([newClass, ...classes]);
        setNoClassesMessage(null); 
      } else {
        throw new Error('Invalid response from server');
      }

    
      setSubmitFormData({
        courseId: courseId,
        classType: 'upcoming',
        joinLink: '',
        date: '',
        time: '',
        status: 'upcoming',
      });
      setShowSubmitForm(false);
    } catch (err) {
      setError(err.message || 'Failed to create class');
      console.log(err);
    }
  };


  const handleEditSubmit = async (e) => {
  e.preventDefault();
  try {
    // Update class via API
    const payload = {
      courseId: editFormData.courseId,
      classType: editFormData.classType.toLowerCase(), // Convert to lowercase
      classJoinLink: editFormData.joinLink,
      date: editFormData.date,
      time: editFormData.time,
      status: editFormData.status.toLowerCase(), // Ensure status is lowercase
    };

    const response = await axios.put(`${serverUrl}/admin-update-class/${classes[editIndex]._id}`, payload);

    if (response.data.message === 'Class updated successfully' && response.data.class) {
      const updatedClass = {
        _id: response.data.class._id,
        courseId: response.data.class.courseId,
        classType: response.data.class.classType,
        joinLink: response.data.class.classJoinLink,
        date: new Date(response.data.class.date).toISOString().split('T')[0],
        time: response.data.class.time,
        status: response.data.class.status,
      };
      const updatedClasses = [...classes];
      updatedClasses[editIndex] = updatedClass;
      setClasses(updatedClasses);
    } else {
      throw new Error('Invalid response from server');
    }

    setEditIndex(null);
    setShowEditForm(false);
    setEditFormData({
      courseId: courseId,
      classType: 'upcoming',
      joinLink: '',
      date: '',
      time: '',
      status: 'upcoming',
    });
  } catch (err) {
    setError(err.message || 'Failed to update class');
    console.log(err);
  }
};

  // Handle editing a class (populate edit form with class data)
  const handleEdit = (index) => {
    setEditFormData({
      ...classes[index],
      classType: 'Upcoming', // Fixed to Upcoming for edit form
    });
    setEditIndex(index);
    setShowEditForm(true);
    // Scroll to edit form for better UX
    setTimeout(() => {
      editFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Handle deleting a class
 const handleDelete = async (classId) => {
  try {
    const response = await axios.delete(`${serverUrl}/admin-delete-class/${classId}`);
    
    if (response.data.message === 'Class deleted successfully') {
      const updated = classes.filter((cls) => cls._id !== classId);
      setClasses(updated);
      if (updated.length === 0) {
        setNoClassesMessage('No recorded classes found for this course');
      }
      setError(null); // Clear any previous errors
    } else {
      throw new Error('Failed to delete class');
    }
  } catch (err) {
    setError(err.message || 'Failed to delete class');
    console.log(err);
  }
};

  // Filter classes by active tab (Upcoming/Completed)
  const filteredClasses = classes.filter((cls) => cls.status.toLowerCase() === activeTab.toLowerCase());

  // Infinite scroll: load more classes when user scrolls near bottom
  const loadMore = () => {
    if (visibleCount < filteredClasses.length && !isFetching) {
      setIsFetching(true);
      setTimeout(() => {
        setVisibleCount((prev) => Math.min(prev + 2, filteredClasses.length));
        setIsFetching(false);
      }, 500);
    }
  };

  // Attach scroll event for infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
        !isFetching
      ) {
        loadMore();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [filteredClasses.length, visibleCount, isFetching]);

  // Handle loading state
  if (loading) {
    return <div className="p-4">Loading live classes...</div>;
  }

  // Main UI
  return (
    <div className="p-4">
      {/* Header with only Back and Add Live Class buttons in the right section */}
      <div className="flex justify-end mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="mr-2 bg-gray-400 text-white px-3 py-1 rounded hover:cursor-pointer"
          >
            Back
          </button>
          {/* Add Live Class button (opens submit form) */}
          <button
            onClick={() => setShowSubmitForm(!showSubmitForm)}
            className="bg-cyan-600 text-white px-3 py-1 rounded hover:cursor-pointer"
          >
            {showSubmitForm ? 'Close Submit Form' : 'Add Live Class'}
          </button>
        </div>
      </div>

      {/* Submit Live Class Form */}
      {showSubmitForm && (
        <form
          ref={submitFormRef}
          onSubmit={handleSubmit}
          className="mb-4 p-4 bg-white shadow rounded grid grid-cols-2 gap-4"
        >
          {/* Class Type (Display only, fixed to upcoming) */}
          <div className="border p-2 rounded bg-gray-100">
            <strong>Class Type:</strong> upcoming
          </div>
          {/* Status (Display only, fixed to upcoming) */}
          <div className="border p-2 rounded bg-gray-100">
            <strong>Status:</strong> upcoming
          </div>
          {/* Join Link */}
          <input
            name="joinLink"
            value={submitFormData.joinLink}
            onChange={handleSubmitChange}
            placeholder="Class Join Link"
            className="border p-2 rounded col-span-2"
            required
          />
          {/* Date and Time */}
          <input
            name="date"
            type="date"
            value={submitFormData.date}
            onChange={handleSubmitChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="time"
            type="time"
            value={submitFormData.time}
            onChange={handleSubmitChange}
            className="border p-2 rounded"
            required
          />
          {/* Submit Button */}
          <button
            type="submit"
            className="col-span-2 bg-cyan-500 text-white px-4 py-2 rounded hover:cursor-pointer"
          >
            Submit Class
          </button>
          {/* Error Display */}
          {error && (
            <div className="col-span-2 text-red-500 text-center">{error}</div>
          )}
        </form>
      )}

      {/* Edit Live Class Form */}
      {showEditForm && (
        <form
          ref={editFormRef}
          onSubmit={handleEditSubmit}
          className="mb-4 p-4 bg-white shadow rounded grid grid-cols-2 gap-4"
        >
          {/* Class Type (Display only, fixed to Upcoming) */}
          <div className="border p-2 rounded bg-gray-100">
            <strong>Class Type:</strong> Upcoming
          </div>
          {/* Status (Editable) */}
          <select
            name="status"
            value={editFormData.status.charAt(0).toUpperCase() + editFormData.status.slice(1)} // Capitalize for UI
            onChange={handleEditChange}
            className="border p-2 rounded"
          >
            <option value="Upcoming">Upcoming</option>
            <option value="Completed">Completed</option>
          </select>
          {/* Join Link */}
          <input
            name="joinLink"
            value={editFormData.joinLink}
            onChange={handleEditChange}
            placeholder="Class Join Link"
            className="border p-2 rounded col-span-2"
            required
          />
          {/* Date and Time */}
          <input
            name="date"
            type="date"
            value={editFormData.date}
            onChange={handleEditChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="time"
            type="time"
            value={editFormData.time}
            onChange={handleEditChange}
            className="border p-2 rounded"
            required
          />
          {/* Submit Button */}
          <button
            type="submit"
            className="bg-cyan-500 text-white px-4 py-2 rounded hover:cursor-pointer"
          >
            Update Class
          </button>
          {/* Close Form Button */}
          <button
            type="button"
            onClick={() => setShowEditForm(false)}
            className="bg-gray-400 text-white px-4 py-2 rounded hover:cursor-pointer"
          >
            Close Form
          </button>
          {/* Error Display */}
          {error && (
            <div className="col-span-2 text-red-500 text-center">{error}</div>
          )}
        </form>
      )}

      {/* Tabs for Upcoming/Completed classes */}
      <div className="bg-white p-4">
        <div className="flex justify-between gap-4 bg-blue-50 p-2 pt-4 pb-0 rounded mb-4">
          <h3 className="text-2xl font-bold">Live Classes schedule ➔</h3>
          <div className="gap-4 rounded-4xl bg-gray-200 items-center mb-4">
            <button
              onClick={() => {
                setActiveTab('Upcoming');
                setVisibleCount(4);
              }}
              className={`px-6 py-2 rounded-4xl ${
                activeTab === 'Upcoming' ? 'bg-cyan-600 text-white' : 'bg-gray-200'
              } hover:cursor-pointer`}
            >
              Upcoming
            </button>
            <button
              onClick={() => {
                setActiveTab('Completed');
                setVisibleCount(4);
              }}
              className={`px-6 py-2 rounded-4xl ${
                activeTab === 'Completed' ? 'bg-cyan-600 text-white' : 'bg-gray-200'
              } hover:cursor-pointer`}
            >
              Completed
            </button>
          </div>
        </div>

        {/* No Classes Message */}
        {noClassesMessage && filteredClasses.length === 0 && (
          <div className="p-4 text-gray-600 text-center">{noClassesMessage}</div>
        )}

        {/* List of Live Classes */}
        {filteredClasses.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
            {filteredClasses.slice(0, visibleCount).map((item, index) => (
              <div key={item._id} className="p-4 bg-blue-50 rounded shadow">
                {/* Class Type */}
                <h3 className="font-bold text-2xl bg-white rounded text-center py-2 mb-4">
                  {item.classType} Class
                </h3>
                {/* Class Details */}
                <p>
                  <strong>Date:</strong> {item.date}
                </p>
                <p>
                  <strong>Time:</strong> {item.time}
                </p>
                <p>
                  <strong>Class Type:</strong> {item.classType}
                </p>
                <p>
                  <strong>Status:</strong> {item.status}
                </p>
                {/* Join Link */}
                {item.joinLink && (
                  <a
                    href={item.joinLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-blue-600 flex items-center gap-1 hover:cursor-pointer"
                  >
                    <FaLink /> Join Class
                  </a>
                )}
                {/* Edit/Delete Actions */}
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    onClick={() => handleEdit(index)}
                    className="text-green-600 hover:cursor-pointer"
                  >
                    <FaEdit />
                  </button>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-red-600 hover:cursor-pointer"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Loading More Indicator */}
        {isFetching && (
          <div className="text-center text-gray-500 mt-4">Loading more...</div>
        )}
      </div>
    </div>
  );
};

export default AddLiveClasses;