import React, { useState, useEffect, useRef } from 'react';
import { FaUpload, FaEdit, FaTrash } from 'react-icons/fa';
import axios from 'axios';
import { serverUrl } from '../../global/server';
import profilePic from '../../assets/profile.png';

const Faculty = () => {
  const formRef = useRef(null);
  const [faculties, setFaculties] = useState([]);
  const [emailOptions, setEmailOptions] = useState([]);
  const [formData, setFormData] = useState({
    email: '',
    category: 'mrcp',
    country: '',
    designation: '',
    organization: '',
    qualifications: '',
    specialty: '',
    experienceYears: '',
    bio: '',
    image: '',
    imageName: '',
  });
  const [showForm, setShowForm] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // Fetch faculty data and emails on component mount
  useEffect(() => {
    const fetchFaculties = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get-faculty`);
        console.log("faculty response", response.data)
        setFaculties(response.data.data || []);
      } catch (error) {
        console.error('Error fetching faculties:', error);
      }
    };

    const fetchFacultyEmails = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get-faculty-mails`);
        console.log('Faculty emails response:', response.data); // Debug API response
        // Extract the email array from response.data.data
        const emails = Array.isArray(response.data.data) ? response.data.data : [];
        setEmailOptions(emails);
      } catch (error) {
        console.error('Error fetching faculty emails:', error);
        setEmailOptions([]); // Fallback to empty array on error
      }
    };

    fetchFaculties();
    fetchFacultyEmails();
  }, []);

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
        visibleCount < faculties.length
      ) {
        setIsLoading(true);
        setTimeout(() => {
          setVisibleCount(prev => prev + 2);
          setIsLoading(false);
        }, 800);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [visibleCount, faculties.length]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'image') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        image: file ? URL.createObjectURL(file) : '',
        imageName: file ? file.name : '',
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    data.append('email', formData.email);
    data.append('category', formData.category);
    data.append('country', formData.country);
    data.append('designation', formData.designation);
    data.append('organization', formData.organization);
    data.append('qualifications', formData.qualifications);
    data.append('specialty', formData.specialty);
    data.append('experienceYears', formData.experienceYears);
    data.append('bio', formData.bio);
    if (formData.image && !formData.image.startsWith('http')) {
      const fileInput = document.querySelector('input[name="image"]');
      if (fileInput && fileInput.files[0]) {
        data.append('profileimage', fileInput.files[0]);
      }
    }

    try {
      if (editingId) {
        await axios.put(`${serverUrl}/update-faculty/${editingId}`, data);
      } else {
        await axios.post(`${serverUrl}/create-faculty`, data);
      }
      const response = await axios.get(`${serverUrl}/get-faculty`);
      setFaculties(response.data.data || []);
      // Refresh email options after create/update
      const emailResponse = await axios.get(`${serverUrl}/get-faculty-mails`);
      console.log('Faculty emails response after submit:', emailResponse.data); // Debug API response
      const emails = Array.isArray(emailResponse.data.data) ? emailResponse.data.data : [];
      setEmailOptions(emails);
      setFormData({
        email: '',
        category: 'mrcp',
        country: '',
        designation: '',
        organization: '',
        qualifications: '',
        specialty: '',
        experienceYears: '',
        bio: '',
        image: '',
        imageName: '',
      });
      setShowForm(false);
      setEditingId(null);
    } catch (error) {
      console.error('Error saving faculty:', error);
    }
  };

  const handleEdit = (id) => {
    const faculty = faculties.find(f => f._id === id);
    setFormData({
      email: faculty.userId.email || '',
      category: faculty.category || 'mrcp',
      country: faculty.country || '',
      designation: faculty.designation || '',
      organization: faculty.organization || '',
      qualifications: faculty.qualifications.join(', ') || '',
      specialty: faculty.specialty || '',
      experienceYears: faculty.experienceYears || '',
      bio: faculty.bio || '',
      image: faculty.profileimage?.url || '',
      imageName: faculty.profileimage?.url ? 'Previously uploaded' : '',
    });
    setEditingId(id);
    setShowForm(true);
    setTimeout(() => {
      if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`${serverUrl}/delete-faculty/${id}`);
      const response = await axios.get(`${serverUrl}/get-faculty`);
      setFaculties(response.data.data || []);
      // Refresh email options after deletion
      const emailResponse = await axios.get(`${serverUrl}/get-faculty-mails`);
      console.log('Faculty emails response after delete:', emailResponse.data); // Debug API response
      const emails = Array.isArray(emailResponse.data.data) ? emailResponse.data.data : [];
      setEmailOptions(emails);
    } catch (error) {
      console.error('Error deleting faculty:', error);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
        <h1 className="text-2xl font-semibold">Faculty Management</h1>
        <button
          onClick={() => {
            setShowForm(!showForm);
            setFormData({
              email: '',
              category: 'mrcp',
              country: '',
              designation: '',
              organization: '',
              qualifications: '',
              specialty: '',
              experienceYears: '',
              bio: '',
              image: '',
              imageName: '',
            });
            setEditingId(null);
          }}
          className="bg-cyan-600 text-white px-4 py-2 rounded"
        >
          {showForm ? 'Close Form' : 'Add Faculty'}
        </button>
      </div>

      {showForm && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="grid grid-cols-2 gap-4 bg-white p-4 shadow shadow-blue-500 rounded mb-6"
        >
          <div>
            <label className="block mb-1 font-medium">Faculty Email ID</label>
            <select
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            >
              <option value="">Select Email</option>
              {Array.isArray(emailOptions) && emailOptions.length > 0 ? (
                emailOptions.map((email, index) => (
                  <option key={index} value={email}>{email}</option>
                ))
              ) : (
                <option value="" disabled>No emails available</option>
              )}
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            >
              <option value="mrcp">MRCP</option>
              <option value="edic">EDIC</option>
              <option value="mbbs">MBBS</option>
              <option value="neetpg">NEETPG</option>
              <option value="others">Others</option>
            </select>
          </div>
          <div>
            <label className="block mb-1 font-medium">Country</label>
            <input
              name="country"
              value={formData.country}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Designation</label>
            <input
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Organization</label>
            <input
              name="organization"
              value={formData.organization}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Qualifications</label>
            <input
              name="qualifications"
              value={formData.qualifications}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              placeholder="Enter qualifications separated by commas"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Specialty</label>
            <input
              name="specialty"
              value={formData.specialty}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Experience Years</label>
            <input
              name="experienceYears"
              type="number"
              min="0"
              value={formData.experienceYears}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              required
            />
          </div>
          <div>
            <label className="block mb-1 font-medium">Upload Image</label>
            <div className="flex items-center gap-2 border p-2 rounded">
              <FaUpload className="text-gray-600" />
              <input
                name="image"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="w-full"
                required={!formData.image}
              />
            </div>
            {formData.imageName && (
              <p className="text-green-600 mt-1 text-sm">{formData.imageName}</p>
            )}
          </div>
          <div className="col-span-2">
            <label className="block mb-1 font-medium">Bio</label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              className="border p-2 rounded w-full"
              rows="2"
              required
            ></textarea>
          </div>
          <button type="submit" className="col-span-2 bg-cyan-600 text-white py-2 rounded">
            {editingId ? 'Update Faculty' : 'Submit Faculty'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {faculties.slice(0, visibleCount).map((faculty) => (
          <div
            key={faculty._id}
            className="bg-gradient-to-br from-cyan-50 via-white to-blue-100 p-4 rounded-xl shadow-lg border border-cyan-100 relative transition-transform hover:-translate-y-1 hover:shadow-2xl"
          >
            <div className="flex flex-col items-center">
              <img
                src={faculty.profileimage?.url || profilePic}
                alt={faculty.userId}
                className="w-24 h-24 object-cover rounded-full border-4 border-cyan-400 shadow mb-3"
              />
              <h2 className="text-lg font-bold text-cyan-800 break-all">{faculty.userId.email}</h2>
              <span className="inline-block mt-1 px-2 py-0.5 rounded bg-cyan-100 text-cyan-700 text-xs font-semibold tracking-wide">
                {faculty.category?.toUpperCase()}
              </span>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Name:</span>
                <span className="text-gray-700">{faculty.userId.fullname}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Designation:</span>
                <span className="text-gray-700">{faculty.designation}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Country:</span>
                <span className="text-gray-700">{faculty.country}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Organization:</span>
                <span className="text-gray-700">{faculty.organization}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Qualifications:</span>
                <span className="text-gray-700">{faculty.qualifications.join(', ')}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Specialty:</span>
                <span className="text-gray-700">{faculty.specialty}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-blue-700">Experience:</span>
                <span className="text-gray-700">{faculty.experienceYears} years</span>
              </div>
            </div>
            <div className="mt-3 bg-cyan-50 border-l-4 border-cyan-400 px-3 py-2 rounded text-gray-800 text-sm italic">
              {faculty.bio}
            </div>
            <div className="flex justify-end mt-4 space-x-2">
              <button
                onClick={() => handleEdit(faculty._id)}
                className="text-cyan-700 hover:text-cyan-900 bg-cyan-100 hover:bg-cyan-200 p-2 rounded transition"
                title="Edit"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => handleDelete(faculty._id)}
                className="text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 p-2 rounded transition"
                title="Delete"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isLoading && <p className="text-center mt-4 text-cyan-600 font-semibold">Loading...</p>}
    </div>
  );
};

export default Faculty;