import React, { useState, useEffect, useRef } from 'react'
import { FiFilter, FiChevronDown, FiTrash2 } from 'react-icons/fi'
import axios from 'axios'
import { serverUrl } from '../../global/server'

const Messages = () => {
  const [sortOrder, setSortOrder] = useState('newest')
  const [displayedMessages, setDisplayedMessages] = useState([])
  const [messages, setMessages] = useState([])
  const [page, setPage] = useState(1)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const messagesPerPage = 6
  const observer = useRef()
  const lastMessageRef = useRef()
  const dropdownRef = useRef()

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch messages from API
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get-messages`)
        console.log('API Response Data:', response.data) // Log the API response
        // Extract the data array, handle single object or array
        const messagesArray = Array.isArray(response.data.data)
          ? response.data.data
          : [response.data.data]
        setMessages(messagesArray)
      } catch (error) {
        console.error('Error fetching messages:', error)
      }
    }

    fetchMessages()
  }, [])

  // Delete message
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${serverUrl}/delete-messages/${id}`)
      setMessages(messages.filter(message => message._id !== id))
    } catch (error) {
      console.error('Error deleting message:', error)
    }
  }

  const sortedMessages = [...messages]
    .filter(message => message.createdAt) // Skip messages with undefined or null createdAt
    .sort((a, b) => {
      // Parse ISO date (createdAt)
      const parseDate = (dateStr) => {
        if (!dateStr || typeof dateStr !== 'string') return new Date(0) // Fallback to epoch for invalid dates
        try {
          return new Date(dateStr) // Parse ISO date
        } catch {
          return new Date(0) // Fallback for invalid date strings
        }
      }
      const dateA = parseDate(a.createdAt)
      const dateB = parseDate(b.createdAt)
      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB
    })

  useEffect(() => {
    setDisplayedMessages(sortedMessages.slice(0, page * messagesPerPage))
  }, [page, sortOrder, messages])

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '20px',
      threshold: 1.0
    }

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && displayedMessages.length < sortedMessages.length) {
        setPage(prevPage => prevPage + 1)
      }
    }, options)

    if (lastMessageRef.current) {
      observer.current.observe(lastMessageRef.current)
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect()
      }
    }
  }, [displayedMessages])

  const handleSortChange = (value) => {
    setSortOrder(value)
    setPage(1)
    setIsDropdownOpen(false)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h1 className="text-2xl font-semibold text-gray-800">Messages From Contact Form</h1>
        <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-lg border border-gray-200 hover:border-blue-300 transition-colors duration-200">
          <FiFilter className="text-blue-500 text-lg" />
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 bg-transparent text-sm font-medium text-gray-700 focus:outline-none cursor-pointer pr-8"
            >
              {sortOrder === 'newest' ? 'Newest First' : 'Oldest First'}
              <FiChevronDown className={`text-gray-500 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                <button
                  onClick={() => handleSortChange('newest')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition-colors duration-200 ${
                    sortOrder === 'newest' ? 'text-blue-600 font-medium bg-blue-50' : 'text-gray-700'
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => handleSortChange('oldest')}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 transition-colors duration-200 ${
                    sortOrder === 'oldest' ? 'text-blue-600 font-medium bg-blue-50' : 'text-gray-700'
                  }`}
                >
                  Oldest First
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayedMessages.map((message, index) => (
          <div 
            key={message._id} 
            ref={index === displayedMessages.length - 1 ? lastMessageRef : null}
            className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800">{message.name}</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    {new Date(message.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </span>
                  <button
                    onClick={() => handleDelete(message._id)}
                    className="text-red-500 hover:text-red-700 transition-colors duration-200"
                    title="Delete Message"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{message.phone}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>{message.email}</span>
              </div>
              <div className="pt-2">
                <p className="font-medium text-gray-700 mb-2">Subject:</p>
                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100 mb-4">{message.subject}</p>
                <p className="font-medium text-gray-700 mb-2">Message:</p>
                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">{message.message}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Messages