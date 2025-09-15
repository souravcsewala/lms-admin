import React, { useState, useEffect } from "react";
import { FiFilter, FiChevronDown } from 'react-icons/fi';
import axios from 'axios';
import { serverUrl } from "../../global/server";

const Events = () => {
  // State management for events display and filtering
  const [events, setEvents] = useState([]);
  const [displayedEvents, setDisplayedEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [displayCount, setDisplayCount] = useState(8);
  const [searchQuery, setSearchQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingEventId, setEditingEventId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [newEvent, setNewEvent] = useState({
    _id: null,
    title: "",
    date: "",
    time: "",
    description: "",
    venue: "",
    image: ""
  });

 
  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${serverUrl}/get-event`);
     
      setEvents(Array.isArray(response.data.events) ? response.data.events : []);
    } catch (error) {
      console.error("Error fetching events:", error);
      setEvents([]); 
    } finally {
      setLoading(false);
    }
  };

  
  useEffect(() => {
    fetchEvents();
  }, []);


  useEffect(() => {
    // Ensure events is an array before filtering
    const filteredEvents = Array.isArray(events) && searchQuery.trim() === ""
      ? events
      : (Array.isArray(events) ? events : []).filter(event =>
          event.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          event.description?.toLowerCase().includes(searchQuery.toLowerCase())
        );

    // Sort events based on sortOrder
    const sortedEvents = [...filteredEvents].sort((a, b) => {
      const dateA = new Date(a.date);
      const dateB = new Date(b.date);
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    setDisplayedEvents(sortedEvents.slice(0, displayCount));
  }, [displayCount, searchQuery, events, sortOrder]);

 
  const handleScroll = () => {
    if (loading || displayCount >= events.length) return;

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

 
  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, displayCount]);

 
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent(prev => ({
      ...prev,
      [name]: value
    }));
  };


  const handleEditInputChange = (e, eventId) => {
    const { name, value } = e.target;
    setEvents(prev => prev.map(event =>
      event._id === eventId ? { ...event, [name]: value } : event
    ));
  };

 
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post(`${serverUrl}/create-event`, newEvent);
      setEvents(prev => [...prev, response.data]);
      handleFormClose();
    } catch (error) {
      console.error("Error adding event:", error);
    }
  };

 
  const handleEditSubmit = async (e, eventId) => {
    e.preventDefault();
    try {
      const eventToUpdate = events.find(event => event._id === eventId);
      await axios.put(`${serverUrl}/edit-event/${eventId}`, eventToUpdate);
      setEditingEventId(null);
    } catch (error) {
      console.error("Error updating event:", error);
    }
  };

  // Handle edit button click
  const handleEdit = (eventId) => {
    setEditingEventId(eventId);
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setEditingEventId(null);
  };

  // Handle delete button click
  const handleDeleteClick = (event) => {
    setEventToDelete(event);
    setShowDeleteModal(true);
  };

  // Handle actual deletion
  const handleDelete = async () => {
    try {
      await axios.delete(`${serverUrl}/delete-event/${eventToDelete._id}`);
      setEvents(prev => prev.filter(event => event._id !== eventToDelete._id));
      setShowDeleteModal(false);
      setEventToDelete(null);
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  // Handle form close
  const handleFormClose = () => {
    setShowForm(false);
    setEditingEventId(null);
    setNewEvent({
      _id: null,
      title: "",
      date: "",
      time: "",
      description: "",
      venue: "",
      image: ""
    });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Header section with title and search bar */}
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Events List</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search Events..."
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

      {/* Add Event Button and Form */}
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

        {/* Add Event Button */}
        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200 flex items-center hover:cursor-pointer"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
          </svg>
          Add Event
        </button>
      </div>

      {/* Add/Edit Event Form */}
      {showForm && (
        <div className="bg-white p-6 rounded-xl shadow-md mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                <input
                  type="text"
                  name="title"
                  value={newEvent.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  name="date"
                  value={newEvent.date}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <input
                  type="time"
                  name="time"
                  value={newEvent.time}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={newEvent.description}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                <input
                  type="text"
                  name="venue"
                  value={newEvent.venue}
                  onChange={handleInputChange}
                  required
                  placeholder="Enter event venue"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                <input
                  type="url"
                  name="image"
                  value={newEvent.image}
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
                Add Event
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
              Are you sure you want to delete the event "{eventToDelete?.title}"? This action cannot be undone.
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
        {/* No events found message */}
        {displayedEvents.length === 0 && !loading && (
          <div className="text-center text-gray-500">
            No events found.
          </div>
        )}

        {/* Grid layout for event cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {/* Individual event card */}
          {displayedEvents.map((event, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-blue-100 group transform hover:-translate-y-1"
            >
              {/* Event photo with overlay */}
              <div className="w-full h-52 overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              </div>

              {/* Card content */}
              <div className="p-6">
                {editingEventId === event._id ? (
                  // Edit Form
                  <form onSubmit={(e) => handleEditSubmit(e, event._id)} className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Event Title</label>
                      <input
                        type="text"
                        name="title"
                        value={event.title}
                        onChange={(e) => handleEditInputChange(e, event._id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                      <input
                        type="date"
                        name="date"
                        value={event.date.split('T')[0]}
                        onChange={(e) => handleEditInputChange(e, event._id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                      <input
                        type="time"
                        name="time"
                        value={event.time}
                        onChange={(e) => handleEditInputChange(e, event._id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                      <textarea
                        name="description"
                        value={event.description}
                        onChange={(e) => handleEditInputChange(e, event._id)}
                        required
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Venue</label>
                      <input
                        type="text"
                        name="venue"
                        value={event.venue}
                        onChange={(e) => handleEditInputChange(e, event._id)}
                        required
                        placeholder="Enter event venue"
                        className="w-full px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Image URL</label>
                      <input
                        type="url"
                        name="image"
                        value={event.image}
                        onChange={(e) => handleEditInputChange(e, event._id)}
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
                    {/* Event title */}
                    <h2 className="text-xl font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-200 mb-3 line-clamp-2">
                      {event.title}
                    </h2>

                    {/* Event date and time */}
                    <div className="flex items-center text-base text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <svg className="h-5 w-5 mr-3 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">
                          {new Date(event.date).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: '2-digit',
                            year: 'numeric'
                          })}
                        </div>
                        <div className="text-sm text-gray-500">{event.time}</div>
                      </div>
                    </div>

                    {/* Event description */}
                    <div className="text-base text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <div className="font-medium text-gray-800">Description</div>
                      <div className="text-sm text-gray-500 line-clamp-3">{event.description}</div>
                    </div>

                    {/* Event venue */}
                    <div className="flex items-center text-base text-gray-600 mb-3 bg-gray-50 p-2 rounded-lg">
                      <svg className="h-5 w-5 mr-3 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <div>
                        <div className="font-medium text-gray-800">Venue</div>
                        <div className="text-sm text-gray-500">{event.venue}</div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-gray-100">
                      <button
                        onClick={() => handleEdit(event._id)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors duration-200 hover:cursor-pointer group/edit"
                        title="Edit Event"
                      >
                        <svg className="w-5 h-5 group-hover/edit:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteClick(event)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors duration-200 hover:cursor-pointer group/delete"
                        title="Delete Event"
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

export default Events;