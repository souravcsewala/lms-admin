import React, { useState, useEffect, useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { TINYMCE_API_KEY, tinymceConfig } from "../../common/tinymceConfig";
import { FiFilter, FiChevronDown, FiEdit2, FiTrash2 } from "react-icons/fi";

// Using shared TinyMCE config

const registrationPrices = {
  "Full Course": 60000,
  "Only Practice(Day-03)": 40000,
  "Only Mock Exam(Final Day)": 30000,
  "Observer(Day-03 & Final Day)": 10000
};

const defaultCourse = {
  courseTitle: "",
  subtitle: "",
  slug: "",
  description: "",
  thumbnail: "",
  category: "MRCP PACES",
  durationType: "Day",
  duration: "",
  rating: "",
  runningStatus: "Paused",
  overview: "",
  registrationType: "Full Course",
  price: registrationPrices["Full Course"]
};

const PacesCourse = () => {
  const mockCourse = {
    _id: "1",
    courseTitle: "MRCP PACES 2025",
    subtitle: "Comprehensive PACES Exam Preparation",
    slug: "mrcp-paces-2025",
    description:
      "This course prepares you for the MRCP PACES 2025 exam with full practice and mocks.",
    thumbnail:
      "https://via.placeholder.com/300x200.png?text=MRCP+PACES+2025",
    category: "MRCP PACES",
    durationType: "Month",
    duration: "3",
    rating: "4.8",
    runningStatus: "Active",
    overview: "<p>Full detailed overview of MRCP PACES 2025 course.</p>",
    registrationType: "Full Course",
    price: 60000,
    createdAt: Date.now()
  };

  const [courses, setCourses] = useState([mockCourse]);
  const [displayedCourses, setDisplayedCourses] = useState([mockCourse]);
  const [searchQuery, setSearchQuery] = useState("");
  const [displayCount, setDisplayCount] = useState(8);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCourseId, setEditingCourseId] = useState(null);
  const [formCourse, setFormCourse] = useState(defaultCourse);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const formRef = useRef(null);

  useEffect(() => {
    let filtered =
      searchQuery.trim() === ""
        ? courses
        : courses.filter((c) =>
            c.courseTitle?.toLowerCase().includes(searchQuery.toLowerCase())
          );
    let sorted = filtered
      .slice()
      .sort((a, b) =>
        sortOrder === "newest"
          ? b.createdAt - a.createdAt
          : a.createdAt - b.createdAt
      );
    setDisplayedCourses(sorted.slice(0, displayCount));
  }, [searchQuery, courses, displayCount, sortOrder]);

  const handleScroll = () => {
    if (loading || displayCount >= courses.length) return;
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    if (scrollPosition >= documentHeight - 100) {
      setLoading(true);
      setTimeout(() => {
        setDisplayCount((prev) => prev + 8);
        setLoading(false);
      }, 300);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, displayCount, courses.length]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "registrationType") {
      setFormCourse((prev) => ({
        ...prev,
        registrationType: value,
        price: registrationPrices[value] || 0
      }));
      return;
    }
    setFormCourse((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleOverviewChange = (content) => {
    setFormCourse((prev) => ({ ...prev, overview: content }));
  };

  const openAddForm = () => {
    setFormCourse(defaultCourse);
    setEditingCourseId(null);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const openEditForm = (course) => {
    setFormCourse(course);
    setEditingCourseId(course._id);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (editingCourseId) {
      setCourses((prev) =>
        prev.map((c) => (c._id === editingCourseId ? { ...formCourse } : c))
      );
      setSuccessMessage("Course updated successfully!");
    } else {
      setCourses((prev) => [
        { ...formCourse, _id: Date.now().toString(), createdAt: Date.now() },
        ...prev
      ]);
      setSuccessMessage("Course created successfully!");
    }
    setShowForm(false);
    setEditingCourseId(null);
    setFormCourse(defaultCourse);
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleDelete = () => {
    setCourses((prev) => prev.filter((c) => c._id !== courseToDelete._id));
    setShowDeleteModal(false);
    setCourseToDelete(null);
  };

  const getExcerpt = (html, n = 120) => {
    const tempEl = document.createElement("div");
    tempEl.innerHTML = html;
    const plain = tempEl.textContent || tempEl.innerText || "";
    return plain.length > n ? plain.slice(0, n) + "..." : plain;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded">
          {successMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">PACES Course</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search Courses..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayCount(8);
            }}
            className="w-full pl-10 pr-4 py-2.5 text-base border border-blue-300 rounded-lg"
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end items-center mb-6 space-x-4">
        <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-lg border">
          <FiFilter className="text-blue-500 text-lg" />
          <span className="text-sm">Sort by:</span>
          <div className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 text-sm pr-8"
            >
              {sortOrder === "newest" ? "Newest First" : "Oldest First"}
              <FiChevronDown
                className={`transition-transform duration-200 ${
                  showSortDropdown ? "rotate-180" : ""
                }`}
              />
            </button>
            {showSortDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10">
                <button
                  onClick={() => {
                    setSortOrder("newest");
                    setShowSortDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm"
                >
                  Newest First
                </button>
                <button
                  onClick={() => {
                    setSortOrder("oldest");
                    setShowSortDropdown(false);
                  }}
                  className="w-full text-left px-4 py-2 text-sm"
                >
                  Oldest First
                </button>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={openAddForm}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 flex items-center"
        >
          + Add Course
        </button>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <div ref={formRef} className="bg-white p-6 rounded-xl shadow-md mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            {editingCourseId ? "Edit Course" : "Add New Course"}
          </h3>
          <form onSubmit={handleFormSubmit} className="space-y-5">

            {/* Course Title & Subtitle */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Title</label>
                <input name="courseTitle" value={formCourse.courseTitle} onChange={handleInputChange} required className="w-full px-4 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subtitle</label>
                <input name="subtitle" value={formCourse.subtitle} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
              <input name="slug" value={formCourse.slug} onChange={handleInputChange} required className="w-full px-4 py-2 border rounded-lg" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Short Description</label>
              <textarea name="description" value={formCourse.description} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" rows="3" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Thumbnail URL</label>
              <input type="url" name="thumbnail" value={formCourse.thumbnail} onChange={handleInputChange} required className="w-full px-4 py-2 border rounded-lg" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select name="category" value={formCourse.category} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg">
                <option>MRCP PACES</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration Type</label>
                <select name="durationType" value={formCourse.durationType} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg">
                  <option>Day</option><option>Month</option><option>Year</option><option>Minute</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                <input name="duration" value={formCourse.duration} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Rating</label>
                <input type="number" name="rating" step="0.1" value={formCourse.rating} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Running Status</label>
              <select name="runningStatus" value={formCourse.runningStatus} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg">
                <option>Paused</option><option>Active</option><option>Expired</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Overview</label>
              <Editor apiKey={TINYMCE_API_KEY} value={formCourse.overview} onEditorChange={handleOverviewChange} init={tinymceConfig(320)} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Registration Type</label>
              <select name="registrationType" value={formCourse.registrationType} onChange={handleInputChange} className="w-full px-4 py-2 border rounded-lg">
                {Object.keys(registrationPrices).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
              <input name="price" value={formCourse.price} readOnly className="w-full px-4 py-2 border rounded-lg bg-gray-100" />
            </div>

            <div className="flex justify-end space-x-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 border rounded-lg">Cancel</button>
              <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg">{editingCourseId ? "Update" : "Add"}</button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl">
            <p>Delete course "{courseToDelete?.courseTitle}"?</p>
            <div className="flex justify-end space-x-3 mt-4">
              <button onClick={() => setShowDeleteModal(false)} className="border px-4 py-2 rounded-lg">Cancel</button>
              <button onClick={handleDelete} className="bg-red-500 text-white px-4 py-2 rounded-lg">Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Course Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
        {displayedCourses.map(course => (
          <div key={course._id} className="bg-white rounded-xl shadow-md overflow-hidden">
            <img src={course.thumbnail} alt={course.courseTitle} className="w-full h-48 object-cover"/>
            <div className="p-4 space-y-1 text-sm">
              <p><strong>Title:</strong> {course.courseTitle}</p>
              <p><strong>Subtitle:</strong> {course.subtitle}</p>
              <p><strong>Slug:</strong> {course.slug}</p>
              <p><strong>Description:</strong> {course.description}</p>
              <p><strong>Category:</strong> {course.category}</p>
              <p><strong>Duration:</strong> {course.duration} {course.durationType}</p>
              <p><strong>Rating:</strong> {course.rating}</p>
              <p><strong>Status:</strong> {course.runningStatus}</p>
              <p><strong>Registration Type:</strong> {course.registrationType}</p>
              <p><strong>Price:</strong> ₹{course.price}</p>
              <p><strong>Overview:</strong></p>
              <div dangerouslySetInnerHTML={{ __html: course.overview }} />
              <div className="flex justify-end space-x-2 mt-4 pt-4 border-t">
                <button onClick={() => openEditForm(course)} className="text-blue-500 hover:bg-blue-50 p-2 rounded"><FiEdit2 /></button>
                <button onClick={() => { setCourseToDelete(course); setShowDeleteModal(true); }} className="text-red-500 hover:bg-red-50 p-2 rounded"><FiTrash2 /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PacesCourse;
