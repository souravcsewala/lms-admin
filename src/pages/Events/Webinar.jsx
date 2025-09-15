import React, { useState, useEffect } from "react";
import { FiFilter, FiChevronDown } from 'react-icons/fi';

// Mock data array containing sample webinar information
const mockWebinars = [
  {
    id: 1,
    webinarName: "Introduction to React Hooks",
    webinarDate: "2024-04-15",
    webinarTime: "10:00 AM",
    mode: "Online",
    meetingLink: "https://zoom.us/j/123456789",
    photo: "farz-logo.png"
  },
  {
    id: 2,
    webinarName: "Advanced JavaScript Patterns",
    webinarDate: "2024-04-20",
    webinarTime: "02:00 PM",
    mode: "Online",
    meetingLink: "https://teams.microsoft.com/l/meetup-join/123456",
    photo: "farz-logo.png"
  },
  {
    id: 3,
    webinarName: "Building REST APIs with Node.js",
    webinarDate: "2024-05-01",
    webinarTime: "11:00 AM",
    mode: "Online",
    meetingLink: "https://meet.google.com/abc-defg-hij",
    photo: "farz-logo.png"
  },
  {
    id: 4,
    webinarName: "UI/UX Design Principles",
    webinarDate: "2024-04-25",
    webinarTime: "03:00 PM",
    mode: "Online",
    meetingLink: "https://zoom.us/j/987654321",
    photo: "farz-logo.png"
  },
  {
    id: 5,
    webinarName: "Cloud Computing Basics",
    webinarDate: "2024-05-10",
    webinarTime: "01:00 PM",
    mode: "Online",
    meetingLink: "https://teams.microsoft.com/l/meetup-join/789012",
    photo: "farz-logo.png"
  },
  {
    id: 6,
    webinarName: "Data Structures and Algorithms",
    webinarDate: "2024-04-18",
    webinarTime: "04:00 PM",
    mode: "Online",
    meetingLink: "https://meet.google.com/klm-nopq-rst",
    photo: "farz-logo.png"
  },
  {
    id: 7,
    webinarName: "DevOps Best Practices",
    webinarDate: "2024-05-15",
    webinarTime: "10:30 AM",
    mode: "Online",
    meetingLink: "https://zoom.us/j/456789123",
    photo: "farz-logo.png"
  },
  {
    id: 8,
    webinarName: "Mobile App Development",
    webinarDate: "2024-04-22",
    webinarTime: "02:30 PM",
    mode: "Online",
    meetingLink: "https://teams.microsoft.com/l/meetup-join/345678",
    photo: "farz-logo.png"
  }
];

const Webinar = () => {
  // State management for webinars display and filtering
  const [webinars, setWebinars] = useState(mockWebinars);
  const [displayedWebinars, setDisplayedWebinars] = useState([]);
  const [loading, setLoading] = useState(false);
  const [displayCount, setDisplayCount] = useState(8);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingWebinarId, setEditingWebinarId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [webinarToDelete, setWebinarToDelete] = useState(null);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [newWebinar, setNewWebinar] = useState({
    id: null,
    webinarName: "",
    webinarDate: "",
    webinarTime: "",
    mode: "Online",
    meetingLink: "",
    photo: "farz-logo.png"
  });

  // Effect hook to filter and display webinars based on search query, display count, and sort order
  useEffect(() => {
    const filteredWebinars = searchQuery.trim() === "" 
      ? webinars 
      : webinars.filter(webinar => 
          webinar.webinarName.toLowerCase().includes(searchQuery.toLowerCase())
        );

    // Sort webinars based on sortOrder
    const sortedWebinars = [...filteredWebinars].sort((a, b) => {
      const dateA = new Date(a.webinarDate);
      const dateB = new Date(b.webinarDate);
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    setDisplayedWebinars(sortedWebinars.slice(0, displayCount));
  }, [displayCount, searchQuery, webinars, sortOrder]);

  // Scroll handler for infinite loading
  const handleScroll = () => {
    if (loading || displayCount >= webinars.length) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollPosition >= documentHeight - 100) {
      setLoading(true);
      setTimeout(() => {
        setDisplayCount(prev => prev + 8);
        setLoading(false);
      }, 500);
    }
  };

  // Effect hook to add and remove scroll event listener
  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, displayCount]);

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewWebinar(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle edit form input changes
  const handleEditInputChange = (e, webinarId) => {
    const { name, value } = e.target;
    setWebinars(prev => prev.map(webinar => 
      webinar.id === webinarId ? { ...webinar, [name]: value } : webinar
    ));
  };

  // Handle form submission
  const handleSubmit = (e) => {
    e.preventDefault();
    setWebinars(prev => [...prev, { ...newWebinar, id: Date.now() }]);
    handleFormClose();
  };

  // Handle edit form submission
  const handleEditSubmit = (e, webinarId) => {
    e.preventDefault();
    setEditingWebinarId(null);
  };

  // Handle edit button click
  const handleEdit = (webinarId) => {
    setEditingWebinarId(webinarId);
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingWebinarId(null);
  };

  // Handle delete button click
  const handleDeleteClick = (webinar) => {
    setWebinarToDelete(webinar);
    setShowDeleteModal(true);
  };

  // Handle actual deletion
  const handleDelete = () => {
    setWebinars(prev => prev.filter(webinar => webinar.id !== webinarToDelete.id));
    setShowDeleteModal(false);
    setWebinarToDelete(null);
  };

  // Handle form close
  const handleFormClose = () => {
    setShowForm(false);
    setEditingWebinarId(null);
    setNewWebinar({
      id: null,
      webinarName: "",
      webinarDate: "",
      webinarTime: "",
      mode: "Online",
      meetingLink: "",
      photo: "farz-logo.png"
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Header section with title and search bar */}
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Webinars List</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search Webinars..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayCount(8);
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

      {/* Add Webinar Button and Form */}
      <div className="flex justify-end items-center mb-6 space-x-4">
        {/* Filter Button */}
        <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors duration-200">
          <FiFilter className="text-blue-500 text-lg" />
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <div className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer pr-8"
            >
              {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
              <FiChevronDown className={`text-gray-500 transition-transform duration-200 ${showSortDropdown ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showSortDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                <button
                  onClick={() => {
                    setSortOrder("newest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition-colors duration-200 ${
                    sortOrder === "newest" ? "text-blue-600 font-medium bg-blue-50" : "text-gray-700"
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => {
                    setSortOrder("oldest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition-colors duration-200 ${
                    sortOrder === "oldest" ? "text-blue-600 font-medium bg-blue-50" : "text-gray-700"
                  }`}
                >
                  Oldest First
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Add Webinar Button */}
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center hover:cursor-pointer"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Webinar
        </button>
      </div>

      {/* Add/Edit Webinar Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Webinar Name</label>
                <input
                  type="text"
                  name="webinarName"
                  value={newWebinar.webinarName}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  name="webinarDate"
                  value={newWebinar.webinarDate}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  name="webinarTime"
                  value={newWebinar.webinarTime}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
                <select
                  name="mode"
                  value={newWebinar.mode}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Online">Online</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link</label>
                <input
                  type="url"
                  name="meetingLink"
                  value={newWebinar.meetingLink}
                  onChange={handleInputChange}
                  required
                  placeholder="https://"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleFormClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 hover:cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 hover:cursor-pointer"
              >
                Add Webinar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Confirm Delete</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the webinar "{webinarToDelete?.webinarName}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 hover:cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors duration-200 hover:cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main content section */}
      <div>
        {/* No webinars found message */}
        {displayedWebinars.length === 0 && !loading && (
          <div className="text-center text-gray-500">
            No webinars found.
          </div>
        )}

        {/* Grid layout for webinar cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {/* Individual webinar card */}
          {displayedWebinars.map((webinar, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-100 group transform hover:-translate-y-1"
            >
              {/* Webinar photo with overlay */}
              <div className="w-full h-52 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                <img 
                  src={webinar.photo} 
                  alt={webinar.webinarName}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {/* Card content */}
              <div className="p-6">
                {editingWebinarId === webinar.id ? (
                  // Edit Form
                  <form onSubmit={(e) => handleEditSubmit(e, webinar.id)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Webinar Name</label>
                      <input
                        type="text"
                        name="webinarName"
                        value={webinar.webinarName}
                        onChange={(e) => handleEditInputChange(e, webinar.id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        name="webinarDate"
                        value={webinar.webinarDate}
                        onChange={(e) => handleEditInputChange(e, webinar.id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                      <input
                        type="time"
                        name="webinarTime"
                        value={webinar.webinarTime}
                        onChange={(e) => handleEditInputChange(e, webinar.id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Meeting Link</label>
                      <input
                        type="url"
                        name="meetingLink"
                        value={webinar.meetingLink}
                        onChange={(e) => handleEditInputChange(e, webinar.id)}
                        required
                        placeholder="https://"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="flex justify-end space-x-2">
                      <button
                        type="button"
                        onClick={handleCancelEdit}
                        className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200 hover:cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1.5 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors duration-200 hover:cursor-pointer"
                      >
                        Save
                      </button>
                    </div>
                  </form>
                ) : (
                  // Display Mode
                  <>
                    {/* Webinar name */}
                    <h2 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-200 mb-3 line-clamp-2">
                      {webinar.webinarName}
                    </h2>

                    {/* Webinar date and time */}
                    <div className="flex items-center text-base text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <svg className="h-5 w-5 mr-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">
                          {new Date(webinar.webinarDate).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-sm text-gray-500">{webinar.webinarTime}</div>
                      </div>
                    </div>

                    {/* Meeting Link */}
                    <div className="flex items-center text-base text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <svg className="h-5 w-5 mr-3 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">Online Event</div>
                        <a 
                          href={webinar.meetingLink} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm text-blue-500 hover:text-blue-600 hover:underline"
                        >
                          Meeting Link
                        </a>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleEdit(webinar.id)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors duration-200 hover:cursor-pointer group/edit"
                        title="Edit Webinar"
                      >
                        <svg className="w-5 h-5 group-hover/edit:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(webinar)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200 hover:cursor-pointer group/delete"
                        title="Delete Webinar"
                      >
                        <svg className="w-5 h-5 group-hover/delete:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Loading spinner */}
        {loading && (
          <div className="flex justify-center items-center my-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Webinar;
