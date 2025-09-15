import React, { useState, useEffect, useRef } from 'react'
import { FiFilter, FiChevronDown, FiTrash2 } from 'react-icons/fi'
import axios from 'axios'
import { serverUrl } from '../../global/server'

const HomeLeadPage1 = () => {
  const [sortOrder, setSortOrder] = useState('newest')
  const [displayedLeads, setDisplayedLeads] = useState([])
  const [leads, setLeads] = useState([])
  const [page, setPage] = useState(1)
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const leadsPerPage = 6
  const observer = useRef()
  const lastLeadRef = useRef()
  const dropdownRef = useRef()

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Fetch leads from API
  useEffect(() => {
    const fetchLeads = async () => {
      try {
        const response = await axios.get(`${serverUrl}/get-lead-form-mock`)
        console.log('API Response Data:', response.data) // Log the API response
        // Extract the leads array, handle single object or array
        const leadsArray = Array.isArray(response.data.leads)
          ? response.data.leads
          : [response.data.leads]
        setLeads(leadsArray)
      } catch (error) {
        console.error('Error fetching leads:', error)
      }
    }

    fetchLeads()
  }, [])

  // Delete lead
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${serverUrl}/delete-lead-form-mock/${id}`)
      setLeads(leads.filter(lead => lead._id !== id))
    } catch (error) {
      console.error('Error deleting lead:', error)
    }
  }

  const sortedLeads = [...leads]
    .filter(lead => lead.createdAt) // Skip leads with undefined or null createdAt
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
    setDisplayedLeads(sortedLeads.slice(0, page * leadsPerPage))
  }, [page, sortOrder, leads])

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '20px',
      threshold: 1.0
    }

    observer.current = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && displayedLeads.length < sortedLeads.length) {
        setPage(prevPage => prevPage + 1)
      }
    }, options)

    if (lastLeadRef.current) {
      observer.current.observe(lastLeadRef.current)
    }

    return () => {
      if (observer.current) {
        observer.current.disconnect()
      }
    }
  }, [displayedLeads])

  const handleSortChange = (value) => {
    setSortOrder(value)
    setPage(1)
    setIsDropdownOpen(false)
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h1 className="text-2xl font-semibold text-gray-800">Leads From Home Page (Mock-Test Form)</h1>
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
        {displayedLeads.map((lead, index) => (
          <div 
            key={lead._id} 
            ref={index === displayedLeads.length - 1 ? lastLeadRef : null}
            className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-6 py-4 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-semibold text-gray-800">{lead.fullName}</h3>
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                    {new Date(lead.createdAt).toLocaleDateString('en-GB', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric'
                    })}
                  </span>
                  <button
                    onClick={() => handleDelete(lead._id)}
                    className="text-red-500 hover:text-red-700 transition-colors duration-200"
                    title="Delete Lead"
                  >
                    <FiTrash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center space-x-2 text-gray-600">
                <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                <span>{lead.WpNumber}</span>
              </div>
              <div className="flex items-center space-x-2 text-gray-600">
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <span>{lead.email}</span>
              </div>
              <div className="pt-2">
                <p className="font-medium text-gray-700 mb-2">Interested Test:</p>
                <p className="text-gray-600 leading-relaxed bg-gray-50 p-4 rounded-lg border border-gray-100">
                  {lead.interest_mock_test}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default HomeLeadPage1