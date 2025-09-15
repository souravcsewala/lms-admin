import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash, FaVideo, FaUpload } from 'react-icons/fa';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const AddCurriculum = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [classes, setClasses] = useState([]);
  const [modules, setModules] = useState([]);
  const [processingMessage, setProcessingMessage] = useState('');
  const [formData, setFormData] = useState({
    courseId: courseId,
    moduleTitle: '',
    lectureTitle: '',
    isPreviewFree: false,
    video: null,
    videoName: '',
    lectureId: '',
  });
  const [editIndex, setEditIndex] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const fetchModules = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-get/subject/${courseId}`);
      if (response.data.success) {
        setModules(response.data.data || []);
      } else {
        setError('Failed to fetch modules');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch modules');
    }
  };

  const fetchCurriculum = async () => {
    try {
      const response = await axios.get(`${serverUrl}/get/pre-lecture/${courseId}`);
      const transformedClasses = response.data.data?.flatMap(module =>
        module.prelectures.map(lecture => ({
          _id: lecture._id,
          courseId: module.courseId,
          moduleTitle: module.moduleTitle || '',
          lectureTitle: lecture.lectureTitle || '',
          videoUrl: lecture.videoUrl || '',
          videoName: lecture.videoUrl ? lecture.videoUrl.split('/').pop().split('?')[0] : '',
          isPreviewFree: lecture.isPreviewFree || false,
        }))
      ) || [];
      setClasses(transformedClasses);
      setVisibleCount(4);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch curriculum');
    }
  };

  useEffect(() => {
    fetchModules();
    fetchCurriculum();
  }, [courseId]);

  const loadMore = () => {
    if (visibleCount < classes.length && !isFetching) {
      setIsFetching(true);
      setTimeout(() => {
        setVisibleCount((prev) => Math.min(prev + 2, classes.length));
        setIsFetching(false);
      }, 500);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.innerHeight + window.scrollY;
      const documentHeight = document.documentElement.scrollHeight;
      if (
        scrollPosition >= documentHeight - 100 &&
        visibleCount < classes.length &&
        !isFetching
      ) {
        loadMore();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [classes.length, visibleCount, isFetching]);

  const handleChange = (e) => {
    const { name, value, files, type, checked } = e.target;
    if (name === 'video') {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        video: file || null,
        videoName: file ? file.name : '',
      }));
    } else if (name === 'isPreviewFree') {
      setFormData((prev) => ({
        ...prev,
        isPreviewFree: checked,
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setIsUploading(true);
    setUploadProgress(0);
    setProcessingMessage('');

    const data = new FormData();
    data.append('courseId', formData.courseId);
    data.append('moduleTitle', formData.moduleTitle);
    data.append('lectureTitle', formData.lectureTitle);
    data.append('isPreviewFree', formData.isPreviewFree);
    if (formData.video) {
      data.append('video', formData.video);
    }

    try {
      let response;
      if (editIndex !== null) {
        response = await axios.put(
          `${serverUrl}/edit/lecture/${formData.lectureId}`,
          data,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              const percentCompleted = Math.min(
                Math.round((progressEvent.loaded * 100) / progressEvent.total),
                100
              );
              setUploadProgress(percentCompleted);
              if (percentCompleted === 100) {
                setProcessingMessage('Upload complete, processing on server...');
              }
            },
          }
        );
      } else {
        response = await axios.post(`${serverUrl}/add/lecture`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.min(
              Math.round((progressEvent.loaded * 100) / progressEvent.total),
              100
            );
            setUploadProgress(percentCompleted);
            if (percentCompleted === 100) {
              setProcessingMessage('Upload complete, processing on server...');
            }
          },
        });
      }

      const updatedLecture = {
        _id: response.data.lecture?._id || '',
        courseId: formData.courseId,
        moduleTitle: formData.moduleTitle,
        lectureTitle: response.data.lecture?.lectureTitle || formData.lectureTitle,
        videoUrl: response.data.lecture?.s3Key ? response.data.lecture.s3Key : '',
        videoName: response.data.lecture?.s3Key ? response.data.lecture.s3Key.split('/').pop() : formData.videoName,
        isPreviewFree: response.data.lecture?.isPreviewFree || formData.isPreviewFree,
      };

      if (editIndex !== null) {
        setClasses((prev) =>
          prev.map((cls, idx) => (idx === editIndex ? updatedLecture : cls))
        );
      } else {
        setClasses((prev) => [updatedLecture, ...prev]);
        setVisibleCount((prev) => Math.min(prev + 1, classes.length + 1));
      }

      setFormData({
        courseId: courseId,
        moduleTitle: '',
        lectureTitle: '',
        isPreviewFree: false,
        video: null,
        videoName: '',
        lectureId: '',
      });
      setEditIndex(null);
      setShowForm(false);
      setUploadProgress(100);
      setProcessingMessage('');
      await fetchCurriculum();
      await fetchModules();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process lecture');
      setUploadProgress(0);
      setProcessingMessage('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleEdit = (index) => {
    const classItem = classes[index];
    setFormData({
      courseId: classItem.courseId,
      moduleTitle: classItem.moduleTitle,
      lectureTitle: classItem.lectureTitle,
      isPreviewFree: classItem.isPreviewFree,
      video: null,
      videoName: classItem.videoName || '',
      lectureId: classItem._id,
    });
    setEditIndex(index);
    setShowForm(true);
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const handleDelete = async (index) => {
    const classItem = classes[index];
    setError(null);

    try {
      await axios.delete(`${serverUrl}/remove/lecture/${classItem._id}`);
      setClasses((prev) => {
        const updated = [...prev];
        updated.splice(index, 1);
        return updated;
      });
      setVisibleCount((prev) => Math.min(prev, classes.length - 1));
      await fetchCurriculum();
      await fetchModules();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lecture');
    }
  };

  return (
    <div className="p-4" style={{ minHeight: '100vh' }}>
      <div className="flex justify-between mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500">
        <div>
          <button
            onClick={() => navigate(-1)}
            className="mr-2 bg-gray-400 text-white px-3 py-1 rounded hover:cursor-pointer"
          >
            Back
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-cyan-600 text-white px-3 py-1 rounded hover:cursor-pointer"
          >
            {showForm ? 'Close Form' : 'Add Topic Lecture'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      {showForm && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className={`mb-4 p-4 bg-white shadow rounded grid grid-cols-2 gap-4 ${isUploading ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input
            name="courseId"
            value={formData.courseId}
            readOnly
            className="border p-2 rounded bg-gray-100"
          />
          <div>
            <label className="block font-medium mb-1">Module Title</label>
            <select
              name="moduleTitle"
              value={formData.moduleTitle}
              onChange={handleChange}
              className="border p-2 rounded w-full mb-2"
              required
            >
              <option value="" disabled>
                Select a Module
              </option>
              {modules.map((module) => (
                <option key={module._id} value={module.moduleTitle}>
                  {module.moduleTitle}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2">
            <label className="block font-medium mb-1">Lecture Title</label>
            <input
              name="lectureTitle"
              value={formData.lectureTitle}
              onChange={handleChange}
              placeholder="Lecture Title"
              className="border p-2 rounded w-full mb-2"
              required
            />
          </div>
          <div className="col-span-2">
            <label className="flex items-center gap-2 mb-2">
              <input
                type="checkbox"
                name="isPreviewFree"
                checked={formData.isPreviewFree}
                onChange={handleChange}
                className="h-5 w-5 text-cyan-600"
              />
              <span>Is Preview Free?</span>
            </label>
          </div>
          <div className="col-span-2">
            <h3 className="font-medium mb-1">Upload Video</h3>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-400 p-6 rounded-lg bg-cyan-50 hover:bg-cyan-100 transition-colors cursor-pointer">
              <FaUpload className="text-cyan-600 text-3xl mb-2" />
              <span className="text-cyan-700 font-semibold mb-1">
                Click to select or drag & drop a video file
              </span>
              <span className="text-xs text-gray-500 mb-2">
                MP4, MOV, AVI, etc. (max 5gb)
              </span>
              <input
                name="video"
                type="file"
                accept="video/*"
                onChange={handleChange}
                className="hidden"
                required={!editIndex}
              />
              {formData.videoName && (
                <span className="text-green-600 mt-2">
                  Selected: {formData.videoName}
                </span>
              )}
            </label>
          </div>
          <button
            type="submit"
            className="col-span-2 bg-cyan-500 text-white px-4 py-2 rounded hover:cursor-pointer"
            disabled={isUploading}
          >
            {editIndex !== null ? 'Update Lecture' : 'Add Lecture'}
          </button>
          {isUploading && (
            <div className="col-span-2">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div
                  className="bg-cyan-600 h-2.5 rounded-full"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
              <p className="text-center text-sm text-gray-600 mt-2">
                Upload Progress: {uploadProgress}%
              </p>
              {processingMessage && (
                <div className="flex justify-center items-center gap-2 text-sm text-cyan-600 mt-2">
                  <svg
                    className="animate-spin h-5 w-5 text-cyan-600"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  {processingMessage}
                </div>
              )}
            </div>
          )}
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
        {classes.slice(0, visibleCount).map((item, index) => (
          <div
            key={item._id}
            className="p-4 bg-blue-50 rounded shadow"
          >
            <h3 className="font-bold text-2xl bg-white rounded text-center py-2 mb-4">
              {item.moduleTitle}
            </h3>
            <p>
              <strong>Lecture Title:</strong> {item.lectureTitle}
            </p>
            <p>
              <strong>Preview Free:</strong> {item.isPreviewFree ? 'Yes' : 'No'}
            </p>
            {item.videoUrl && (
              <button
                onClick={() => window.open(item.videoUrl, '_blank')}
                className="mt-2 text-blue-600 flex items-center gap-1 hover:cursor-pointer"
              >
                <FaVideo /> Watch Video
              </button>
            )}
            <div className="mt-2 flex justify-end gap-2">
              <button
                onClick={() => handleEdit(index)}
                className="text-green-600 hover:cursor-pointer"
              >
                <FaEdit />
              </button>
              <button
                onClick={() => handleDelete(index)}
                className="text-red-600 hover:cursor-pointer"
              >
                <FaTrash />
              </button>
            </div>
          </div>
        ))}
      </div>
      {visibleCount < classes.length && isFetching && (
        <p className="text-center mt-4 text-gray-500 font-medium">
          Loading more lectures...
        </p>
      )}
    </div>
  );
};

export default AddCurriculum;







