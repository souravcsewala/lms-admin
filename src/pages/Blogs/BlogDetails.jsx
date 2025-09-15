import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../../global/server";

const BlogDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`${serverUrl}/get-blog-details/${slug}`);
        if (response.data.success) {
          setBlog(response.data.blog);
        } else {
          setError(response.data.message || "Failed to fetch blog");
        }
      } catch (err) {
        console.error("Fetch Blog Error:", err);
        setError(err.message || "Network Error");
      } finally {
        setLoading(false);
      }
    };
    fetchBlog();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex justify-center items-center my-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-20 text-lg text-red-500">
        {error}
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="text-center mt-20 text-lg text-gray-500">
        Blog not found.
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto my-12 bg-white rounded-xl shadow p-8">
      <button
        className="mb-6 text-blue-600 hover:underline"
        onClick={() => navigate(-1)}
      >
        ← Back to Blogs
      </button>
      <img
        src={blog.thumbnail}
        alt={blog.title}
        className="mb-5 w-full rounded-xl max-h-96 object-cover"
      />
      <h1 className="text-3xl font-bold mb-2 text-gray-900">{blog.title}</h1>
      <div className="flex flex-wrap gap-4 mb-6 text-sm text-gray-600">
        <div>
          <strong>Category:</strong> {blog.category}
        </div>
        <div>
          <strong>Slug:</strong> {blog.blogSlug}
        </div>
        <div>
          <strong>Read Time:</strong> {blog.readTime}
        </div>
      </div>
      <div
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: blog.content }}
      />
    </div>
  );
};

export default BlogDetails;