import React, { useState, useEffect } from "react";
import axios from "axios";
import { serverUrl } from "../../global/server";
import profile from "../../assets/profile.png";
import { useNavigate } from "react-router-dom";

const Student = () => {
  const [students, setStudents] = useState([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const studentsPerPage = 50;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${serverUrl}/fetch-students`);
        console.log("students",response.data.data)
        if (response.data.success) {
          setStudents(response.data.data);
          setTotalStudents(response.data.meta.totalStudents || 0);
        } else {
          setError("Failed to fetch students");
        }
      } catch (err) {
        setError(err.message || "Error fetching students");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const handlePaymentStatusChange = (e) => {
    setPaymentStatusFilter(e.target.value);
  };

  const toggleAccess = async (studentId, currentStatus) => {
    try {
      const response = await axios.patch(`${serverUrl}/admin/students/${studentId}/DashboardAccess`, {
        isVerified: !currentStatus,
      });
      if (response.data.success) {
        setStudents((prev) =>
          prev.map((student) =>
            student.id === studentId ? { ...student, isVerified: !currentStatus } : student
          )
        );
        alert(response.data.message);
      } else {
        setError(response.data.message);
        alert(response.data.message);
      }
    } catch (err) {
      const errorMessage = err.response?.data?.message || "Error updating dashboard access";
      setError(errorMessage);
      alert(errorMessage);
    }
  };

  const handleViewDetails = (studentId) => {
    navigate(`/student-enroll-course-list/${studentId}`);
  };

  const handleAddStudent = () => {
    navigate("/add-student/courselist");
  };

  const filteredStudents = students.filter((student) => {
    const matchesEmail = student.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (!paymentStatusFilter) return matchesEmail;
    // Check if any payment matches the selected status
    if (Array.isArray(student.payments)) {
      return (
        matchesEmail && student.payments.some(
          (payment) => payment.paymentStatus === paymentStatusFilter
        )
      );
    }
    return false;
  });

  // Pagination logic
  const startIdx = (currentPage - 1) * studentsPerPage;
  const endIdx = startIdx + studentsPerPage;
  const paginatedStudents = filteredStudents.slice(startIdx, endIdx);
  const totalPages = Math.ceil(filteredStudents.length / studentsPerPage);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Student List</h2>
        <div className="flex items-center space-x-4">
          <div className="text-lg font-medium text-gray-600">
            Total Students: {totalStudents}
          </div>
          <button
            onClick={handleAddStudent}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition-colors duration-200"
          >
            Add Student Manually
          </button>
        </div>
        <div className="flex items-center space-x-4">
          <div className="relative w-60"> {/* Reduced width from w-96 to w-60 */}
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search students by email..."
              className="w-full pl-10 pr-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm hover:border-gray-400 transition-colors duration-200"
            />
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          <div className="ml-6"> {/* Increased margin between search and filter */}
            <select
              value={paymentStatusFilter}
              onChange={handlePaymentStatusChange}
              className="px-3 py-2 border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            >
              <option value="">All Payment Status</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="partial-paid">Partial Paid</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="text-center text-red-500 mb-4">{error}</div>
      )}

      {filteredStudents.length === 0 && !loading && !error && (
        <div className="text-center text-gray-500">No students found.</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {paginatedStudents.map((student) => (
          <div
            key={student.id}
            className="bg-white shadow-lg rounded-lg p-4 flex flex-col items-center"
          >
            <img
              src={student.profileimage?.url || profile}
              alt={student.name}
              className="w-24 h-24 rounded-full mb-4"
            />
            <h2 className="text-lg font-semibold">{student.name}</h2>
            <p className="text-sm font-bold text-gray-600">{student.email}</p>
            <p className="text-sm font-bold text-gray-600">{student.phone}</p>
            {/* Show payment status for each course */}
            {Array.isArray(student.payments) && student.payments.length > 0 && (
              <div className="mt-2 w-full">
                <div className="font-semibold text-xs text-gray-500 mb-1">Payments:</div>
                <ul className="text-xs w-full">
                  {student.payments.map((payment, idx) => (
                    <li key={idx} className="flex justify-between border-b border-gray-100 py-1">
                      <span>{payment.courseTitle || payment.courseId}</span>
                      <span className="ml-2 font-bold capitalize">{payment.paymentStatus}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <button
              onClick={() => handleViewDetails(student.id)}
              className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors duration-200"
            >
              View Details
            </button>
          </div>
        ))}
      </div>
      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-8 space-x-2">
          <button
            onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded ${currentPage === 1 ? 'bg-gray-300 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            Previous
          </button>
          {[...Array(totalPages)].map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentPage(idx + 1)}
              className={`px-3 py-1 rounded ${currentPage === idx + 1 ? 'bg-blue-700 text-white' : 'bg-blue-100 text-blue-700 hover:bg-blue-300'}`}
            >
              {idx + 1}
            </button>
          ))}
          <button
            onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded ${currentPage === totalPages ? 'bg-gray-300 text-gray-500' : 'bg-blue-500 text-white hover:bg-blue-600'}`}
          >
            Next
          </button>
        </div>
      )}

      {loading && (
        <div className="text-center my-4">
          <div className="text-gray-500">Loading...</div>
        </div>
      )}
    </div>
  );
};

export default Student;