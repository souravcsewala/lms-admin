import React, { useState, useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../../global/server";

// Orders component to display dynamic order list with pagination, filtering, and search
const Orders = () => {
  // State management for orders, pagination, filtering, and search
  const [displayedOrders, setDisplayedOrders] = useState([]); // Stores currently displayed orders
  const [loading, setLoading] = useState(false); // Tracks loading state
  const [page, setPage] = useState(1); // Current page for pagination
  const [limit] = useState(8); // Number of orders per page
  const [totalPages, setTotalPages] = useState(1); // Total pages from API
  const [hasMore, setHasMore] = useState(false); // Indicates if more orders are available
  const [paymentFilter, setPaymentFilter] = useState("All"); // Payment status filter
  const [search, setSearch] = useState(""); // Search query for user email
  const [error, setError] = useState(null); // Tracks API errors

  // Function to format dates consistently (e.g., DD/MM/YYYY)
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }); // Outputs DD/MM/YYYY
  };

  // Fetch orders from API
  const fetchOrders = async (pageNum, reset = false) => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${serverUrl}/order-list`, {
        params: {
          page: pageNum,
          limit,
          search: search.trim(), 
          paymentStatus: paymentFilter === "All" ? undefined : paymentFilter,
        },
      });

      const { success, data, meta } = response.data;
      if (success) {
        setDisplayedOrders((prev) => (reset ? data : [...prev, ...data]));
        setTotalPages(meta.totalPages);
        setHasMore(meta.hasMore);
      } else {
        setError("Failed to fetch orders");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Error fetching orders");
    } finally {
      setLoading(false);
    }
  };

  // Debounce search input to avoid excessive API calls
  useEffect(() => {
    const handler = setTimeout(() => {
      fetchOrders(1, true); // Reset orders on search or filter change
    }, 500);

    return () => clearTimeout(handler); // Cleanup timeout on unmount or change
  }, [search, paymentFilter]);

  // Scroll handler for infinite loading
  const handleScroll = () => {
    if (loading || !hasMore) return;

    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;

    if (scrollPosition >= documentHeight - 100) {
      setLoading(true);
      setPage((prev) => prev + 1);
    }
  };

  // Effect hook for scroll event listener
  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, hasMore]);

  // Fetch more orders when page changes
  useEffect(() => {
    if (page > 1) {
      fetchOrders(page);
    }
  }, [page]);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Header section with title, search bar, and payment filter */}
      <div className="flex flex-col sm:flex-row justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4 sm:mb-0">Order List</h2>
        <div className="flex flex-col sm:flex-row items-center space-y-3 sm:space-y-0 sm:space-x-3">
          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search by email"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1); // Reset to first page on search
              }}
              className="w-full pl-4 pr-10 py-2.5 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
          {/* Payment filter */}
          <div className="flex items-center space-x-3">
            <label htmlFor="paymentFilter" className="text-sm font-medium text-gray-700">
              Filter by:
            </label>
            <div className="relative">
              <select
                id="paymentFilter"
                value={paymentFilter}
                onChange={(e) => {
                  setPaymentFilter(e.target.value);
                  setPage(1); 
                }}
                className="appearance-none block w-48 pl-4 pr-10 py-2.5 text-base border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200 hover:cursor-pointer"
              >
                <option value="All">All Orders</option>
                <option value="paid">Paid</option>
                <option value="pending">Unpaid</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="text-center text-red-500 mb-4">
          {error}
        </div>
      )}

      {/* No orders found message */}
      {!error && displayedOrders.length === 0 && !loading && (
        <div className="text-center text-gray-500">
          No orders found.
        </div>
      )}

      {/* Grid layout for order cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {displayedOrders.map((order, index) => (
          <div
            key={index}
            className="bg-white rounded-xl p-6 flex flex-col items-start hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-100 group hover:cursor-pointer"
          >
            {/* Card header with user name and payment status */}
            <div className="w-full flex justify-between items-start mb-4">
              <h2 className="text-xl font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                {order.userName}
              </h2>
              <span
                className={`px-4 py-1.5 rounded-full text-sm font-semibold ${
                  order.paymentStatus === "paid"
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
              </span>
            </div>

            {/* Card content with order details */}
            <div className="w-full space-y-3">
              {/* User email */}
              <div className="flex items-center text-base text-gray-600">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                {order.userEmail}
              </div>

              {/* User phone */}
              <div className="flex items-center text-base text-gray-600">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                {order.userPhone}
              </div>

              {/* Course name */}
              <div className="flex items-center text-base text-gray-600">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                {order.Course}
              </div>

              {/* Payment amount */}
              <div className="flex items-center text-base font-semibold text-gray-700 mt-4">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                {(order.amount / 100).toFixed(2)} {order.currency}
              </div>

              {/* Order date */}
              <div className="flex items-center text-sm text-gray-500 mt-3">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {formatDate(order.orderdate)}
              </div>

              {/* Transaction ID */}
              <div className="flex items-center text-sm text-gray-500 mt-2">
                <svg className="h-5 w-5 mr-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2"
                  />
                </svg>
                {order.transactionId}
              </div>

              {/* Payment date with text label */}
              <div className="flex items-center text-sm text-gray-500 mt-2">
                <span className="mr-3">Payment Date:</span>
                {formatDate(order.paymentDate)}
              </div>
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
  );
};

export default Orders;