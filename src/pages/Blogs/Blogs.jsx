
import React, { useState, useEffect, useRef } from "react";
import { Editor } from "@tinymce/tinymce-react";
import { FiFilter, FiChevronDown } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from '../../global/server';

const TINYMCE_API_KEY = "5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k";

const tinymceConfig = (height = 350) => ({
  height,
  resize: true,
  menubar: "file edit view insert format tools table help",
  toolbar_mode: "wrap",
  plugins: [
    "advlist", "autolink", "lists", "link", "image", "charmap", "preview",
    "anchor", "searchreplace", "visualblocks", "code", "fullscreen",
    "insertdatetime", "media", "table", "help", "wordcount", "emoticons", "print", "export",
    "fontfamily", "fontsize"
  ],
  toolbar: [
    "fontselect fontsizeselect | formatselect styleselect",
    "undo redo restoredraft | bold italic underline strikethrough | subscript superscript | forecolor backcolor",
    "alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | blockquote hr charmap emoticons",
    "removeformat | link unlink anchor image media table ltr rtl",
    "searchreplace code fullscreen preview print export wordcount"
  ].join(" | "),
  branding: false
});

const defaultBlog = {
  title: "",
  excerpt: "", // Changed to excerpt to match backend schema
  author: "",
  hide: false,
  category: "",
  blogSlug: "",
  readTime: "",
  thumbnail: "",
  content: ""
};

const Blogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [displayedBlogs, setDisplayedBlogs] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [displayCount, setDisplayCount] = useState(8);
  const [loading, setLoading] = useState(false);
  const [sortOrder, setSortOrder] = useState("newest");
  const [showSortDropdown, setShowSortDropdown] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingBlogId, setEditingBlogId] = useState(null);
  const [formBlog, setFormBlog] = useState(defaultBlog);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [blogToDelete, setBlogToDelete] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const navigate = useNavigate();
  const formRef = useRef(null);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${serverUrl}/get-all-blogs`, {
        params: { search: searchQuery }
      });
      if (response.data.success) {
        setBlogs(response.data.blogs);
      } else {
        setError(response.data.message || "Failed to fetch blogs");
      }
    } catch (err) {
      console.error("Fetch Blogs Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, [searchQuery]);

  useEffect(() => {
    const filtered = searchQuery.trim() === ""
      ? blogs
      : blogs.filter(blog =>
          blog.title.toLowerCase().includes(searchQuery.toLowerCase())
        );

    const sorted = filtered.slice().sort((a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
    });

    setDisplayedBlogs(sorted.slice(0, displayCount));
  }, [searchQuery, blogs, displayCount, sortOrder]);

  const handleScroll = () => {
    if (loading || displayCount >= blogs.length) return;
    const scrollPosition = window.innerHeight + window.scrollY;
    const documentHeight = document.documentElement.scrollHeight;
    if (scrollPosition >= documentHeight - 100) {
      setLoading(true);
      setTimeout(() => {
        setDisplayCount((prev) => prev + 8);
        setLoading(false);
      }, 500);
    }
  };

  useEffect(() => {
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [loading, displayCount, blogs.length]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormBlog((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleContentChange = (content) => {
    setFormBlog((prev) => ({ ...prev, content }));
  };

  const openAddForm = () => {
    setFormBlog(defaultBlog);
    setEditingBlogId(null);
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const openEditForm = (blog) => {
    console.log("Editing blog:", blog);
    setFormBlog({
      title: blog.title,
      excerpt: blog.excerpt || "", // Use excerpt to match backend schema
      author: blog.author,
      hide: blog.hide,
      category: blog.category,
      blogSlug: blog.blogSlug,
      readTime: blog.readTime,
      thumbnail: blog.thumbnail,
      content: blog.content
    });
    setEditingBlogId(blog._id);
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    console.log("Submitting form with payload:", formBlog);
    try {
      setLoading(true);
      let response;
      if (editingBlogId) {
        response = await axios.put(`${serverUrl}/update-blog/${editingBlogId}`, formBlog);
      } else {
        response = await axios.post(`${serverUrl}/create-blog`, formBlog);
      }
      if (response.data.success) {
        console.log("Update response:", response.data);
        setSuccessMessage(editingBlogId ? "Blog updated successfully!" : "Blog created successfully!");
        await fetchBlogs();
        setShowForm(false);
        setEditingBlogId(null);
        setFormBlog(defaultBlog);
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError(response.data.message || "Failed to save blog");
      }
    } catch (err) {
      console.error("Form Submit Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingBlogId(null);
    setFormBlog(defaultBlog);
  };

  const handleDeleteClick = (blog) => {
    setBlogToDelete(blog);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      setLoading(true);
      const response = await axios.delete(`${serverUrl}/delete-blog/${blogToDelete._id}`);
      if (response.data.success) {
        await fetchBlogs();
        setShowDeleteModal(false);
        setBlogToDelete(null);
      } else {
        setError(response.data.message || "Failed to delete blog");
      }
    } catch (err) {
      console.error("Delete Blog Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleHide = async (blog) => {
    try {
      setLoading(true);
      const response = await axios.put(`${serverUrl}/hide-blog/${blog._id}`);
      if (response.data.success) {
        await fetchBlogs();
      } else {
        setError(response.data.message || "Failed to toggle hide status");
      }
    } catch (err) {
      console.error("Toggle Hide Error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getExcerpt = (html, n = 120) => {
    const tempEl = document.createElement("div");
    tempEl.innerHTML = html;
    const plain = tempEl.textContent || tempEl.innerText || "";
    return plain.length > n ? plain.slice(0, n) + "..." : plain;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Success Message */}
      {successMessage && (
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-6 rounded">
          {successMessage}
        </div>
      )}
      {/* Error Message */}
      {error && (
        <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded">
          {error}
        </div>
      )}

      {/* Header */}
      <div className="flex justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-blue-500">
        <h2 className="text-2xl font-semibold text-gray-800">Blogs List</h2>
        <div className="relative w-96">
          <input
            type="text"
            placeholder="Search Blogs..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayCount(8);
            }}
            className="w-full pl-10 pr-4 py-2.5 text-base border border-blue-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg
              className="h-5 w-5 text-blue-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex justify-end items-center mb-6 space-x-4">
        <div className="flex items-center gap-3 bg-gray-50 px-5 py-2.5 rounded-lg border border-gray-200">
          <FiFilter className="text-blue-500 text-lg" />
          <span className="text-sm font-medium text-gray-700">Sort by:</span>
          <div className="relative">
            <button
              onClick={() => setShowSortDropdown(!showSortDropdown)}
              className="flex items-center gap-2 bg-transparent text-sm font-medium text-gray-700 focus:outline-none pr-8"
            >
              {sortOrder === "newest" ? "Newest First" : "Oldest First"}
              <FiChevronDown
                className={`text-gray-500 transition-transform duration-200 ${
                  showSortDropdown ? "rotate-180" : ""
                }`}
              />
            </button>
            {showSortDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10">
                <button
                  onClick={() => {
                    setSortOrder("newest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 ${
                    sortOrder === "newest"
                      ? "text-blue-600 font-medium bg-blue-50"
                      : "text-gray-700"
                  }`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => {
                    setSortOrder("oldest");
                    setShowSortDropdown(false);
                  }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-blue-50 ${
                    sortOrder === "oldest"
                      ? "text-blue-600 font-medium bg-blue-50"
                      : "text-gray-700"
                  }`}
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
          <svg
            className="w-5 h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Add Blog
        </button>
      </div>

      {/* Add/Edit Blog Form */}
      {showForm && (
        <div ref={formRef} className="bg-white p-6 rounded-xl shadow-md mb-6">
          <form onSubmit={handleFormSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {editingBlogId ? "Edit Title" : "Add Title"}
                </label>
                <input
                  type="text"
                  name="title"
                  value={formBlog.title}
                  onChange={handleInputChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {editingBlogId ? "Edit Category" : "Add Category"}
                </label>
                <input
                  type="text"
                  name="category"
                  value={formBlog.category}
                  onChange={handleInputChange}
                  placeholder=""
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {editingBlogId ? "Edit Slug" : "Add Slug"}
                </label>
                <input
                  type="text"
                  name="blogSlug"
                  value={formBlog.blogSlug}
                  onChange={handleInputChange}
                  required
                  placeholder="10-tips-react-skills"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {editingBlogId ? "Edit Read Time" : "Add Read Time"}
                </label>
                <input
                  type="text"
                  name="readTime"
                  value={formBlog.readTime}
                  onChange={handleInputChange}
                  required
                  placeholder="5 min"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {editingBlogId ? "Edit Author" : "Add Author"}
                </label>
                <input
                  type="text"
                  name="author"
                  value={formBlog.author}
                  onChange={handleInputChange}
                  placeholder="Author Name"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hide Blog
                </label>
                <input
                  type="checkbox"
                  name="hide"
                  checked={formBlog.hide}
                  onChange={handleInputChange}
                  className="h-5 w-5 text-blue-500 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-600">
                  {formBlog.hide ? "Hidden" : "Visible"}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {editingBlogId ? "Edit Meta Description" : "Add Meta Description"}
              </label>
              <textarea
                name="excerpt" // Changed to excerpt to match backend schema
                value={formBlog.excerpt}
                onChange={handleInputChange}
                required
                placeholder="Enter meta description for SEO"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows="4"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {editingBlogId ? "Edit Thumbnail (URL)" : "Add Thumbnail (URL)"}
              </label>
              <input
                type="url"
                name="thumbnail"
                value={formBlog.thumbnail}
                onChange={handleInputChange}
                required
                placeholder="https://"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {editingBlogId ? "Edit Content" : "Add Content"}
              </label>
              <Editor
                apiKey={TINYMCE_API_KEY}
                value={formBlog.content}
                onEditorChange={handleContentChange}
                init={tinymceConfig(320)}
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleFormCancel}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
              >
                {editingBlogId ? "Update Blog" : "Add Blog"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg max-w-md w-full">
            <h3 className="text-xl font-semibold text-gray-800 mb-4">
              Confirm Delete
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the blog "{blogToDelete?.title}"?
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Blog Cards */}
      <div>
        {displayedBlogs.length === 0 && !loading && (
          <div className="text-center text-gray-500">No blogs right now.</div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {displayedBlogs.map((blog) => {
            if (blog.hide) return null;
            const excerpt = getExcerpt(blog.content);

            return (
              <div
                key={blog._id}
                className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 group hover:border-blue-100 hover:shadow-2xl transition-all duration-300"
              >
                <div className="w-full h-52 overflow-hidden relative">
                  <img
                    src={blog.thumbnail}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h2
                    className="text-xl font-bold text-blue-700 group-hover:underline mb-2 cursor-pointer"
                    onClick={() => navigate(`/blogs/${blog.blogSlug}`)}
                  >
                    {blog.title}
                  </h2>
                  <div className="text-sm text-gray-500 mb-1">
                    {blog.category} | {blog.readTime} | By {blog.author || "Unknown"}
                  </div>
                  <div className="text-sm text-gray-400 mb-1">
                    Slug: {blog.blogSlug}
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{excerpt}</p>
                  <div className="flex justify-end space-x-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                      onClick={() => openEditForm(blog)}
                      className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg"
                      title="Edit Blog"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                        />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDeleteClick(blog)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                      title="Delete Blog"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        {loading && (
          <div className="flex justify-center items-center my-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
          </div>
        )}
      </div>
    </div>
  );
};

export default Blogs;
