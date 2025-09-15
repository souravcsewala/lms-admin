import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const AvaliableCoursecurriculum = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');

  const placeholderImg = "farz-logo.png";

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const response = await axios.get(`${serverUrl}/course-list`, {
          params: { search }
        });
        console.log(response)
        if (response.data.success && response.data.data && response.data.data.courses) {
          setCourses(response.data.data.courses);
        } else {
          throw new Error('Invalid response structure');
        }
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchCourses();
  }, [search]);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
  };

  if (loading) {
    return <div className="p-4">Loading courses...</div>;
  }

  if (error) {
    return <div className="p-4 text-red-600">Error: {error}</div>;
  }

  return (
    <div className="p-4">
      <div>
        <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
          <h2 className="text-2xl font-semibold">Available Courses</h2>
          <input
            type="text"
            placeholder="Search by course title..."
            value={search}
            onChange={handleSearchChange}
            className="border border-gray-300 rounded px-3 py-2 w-64 focus:outline-none focus:ring-2 focus:ring-cyan-500"
          />
        </div>
      
        <div className="grid grid-cols-2 gap-4">
          {courses.map((course) => (
            <div key={course._id} className="border border-cyan-600 p-4 bg-white rounded shadow-md">
              <img
                src={course.thubline || placeholderImg}
                alt={course.title}
                className="w-full h-40 object-cover rounded"
              />
              <h2 className="text-xl font-semibold mt-2">{course.title}</h2>
              <button
                onClick={() => navigate(`/courses-add-curriculum/${course._id}`)}
                className="mt-3 bg-cyan-600 text-white px-4 py-2 rounded hover:cursor-pointer"
              >
                Add curriculum to the course
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AvaliableCoursecurriculum;