import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash, FaVideo, FaUpload } from 'react-icons/fa';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const AddRecordedClasses = () => {
  const { id: courseId } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [classes, setClasses] = useState([]);
  const [modules, setModules] = useState([]);
  const [formData, setFormData] = useState({
    courseId: courseId,
    classType: 'recorded',
    moduleTitle: '',
    lectureTitle: '',
    video: null,
    videoName: '',
    date: '',
    time: '',
    moduleId: '',
    lectureId: '',
  });
  const [editIndex, setEditIndex] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [visibleCount, setVisibleCount] = useState(4);
  const [isFetching, setIsFetching] = useState(false);
  const [error, setError] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');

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

  const fetchClasses = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-fetch-record-class/${courseId}`);
      const transformedClasses = response.data.classes.flatMap(cls =>
        cls.recordedTopics.flatMap(topic =>
          topic.lectures.map(lecture => ({
            _id: cls._id,
            courseId: cls.courseId,
            classType: 'recorded',
            moduleTitle: topic.moduleTitle || '',
            lectureTitle: lecture.lectureTitle || '',
            videoUrl: lecture.videoUrl || '',
            videoName: lecture.videoUrl ? lecture.videoUrl.split('/').pop() : '',
            date: new Date(cls.date).toISOString().split('T')[0],
            time: cls.time,
            moduleId: topic._id,
            lectureId: lecture._id,
          }))
        )
      );
      setClasses(transformedClasses);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch classes');
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchModules();
  }, [courseId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'video') {
      const file = files[0];
      setFormData((prev) => ({
        ...prev,
        video: file || null,
        videoName: file ? file.name : '',
      }));
    } else if (name === 'moduleTitle') {
      const selectedModule = modules.find(module => module.moduleTitle === value);
      setFormData((prev) => ({
        ...prev,
        moduleTitle: value,
        moduleId: selectedModule ? selectedModule._id : '',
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
    data.append('classType', formData.classType);
    data.append('moduleTitle', formData.moduleTitle);
    data.append('lectureTitle', formData.lectureTitle);
    if (formData.video) {
      data.append('video', formData.video);
    }
    data.append('date', formData.date);
    data.append('time', formData.time);
    if (editIndex !== null) {
      data.append('moduleId', formData.moduleId);
      data.append('lectureId', formData.lectureId);
    }

    try {
      let response;
      if (editIndex !== null) {
        response = await axios.put(
          `${serverUrl}/admin-update-class/${classes[editIndex]._id}`,
          data,
          {
            headers: { 'Content-Type': 'multipart/form-data' },
            onUploadProgress: (progressEvent) => {
              const percentCompleted = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setUploadProgress(percentCompleted);
              if (percentCompleted === 100) {
                setProcessingMessage('Upload complete, processing on server...');
              }
            },
          }
        );
      } else {
        response = await axios.post(`${serverUrl}/create-class/${courseId}`, data, {
          headers: { 'Content-Type': 'multipart/form-data' },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
            if (percentCompleted === 100) {
              setProcessingMessage('Upload complete, processing on server...');
            }
          },
        });
      }

      const recordedTopics = Array.isArray(response.data.class?.recordedTopics)
        ? response.data.class.recordedTopics
        : [];
      const firstTopic = recordedTopics.length > 0 ? recordedTopics[0] : {};
      const lectures = Array.isArray(firstTopic?.lectures) ? firstTopic.lectures : [];

      const updatedClass = {
        _id: response.data.class?._id || '',
        courseId: response.data.class?.courseId || formData.courseId,
        classType: 'recorded',
        moduleTitle: firstTopic?.moduleTitle || formData.moduleTitle,
        lectureTitle: lectures[0]?.lectureTitle || formData.lectureTitle,
        videoUrl: lectures[0]?.videoUrl || '',
        videoName: lectures[0]?.videoUrl
          ? lectures[0].videoUrl.split('/').pop()
          : formData.videoName,
        date: response.data.class?.date
          ? new Date(response.data.class.date).toISOString().split('T')[0]
          : formData.date,
        time: response.data.class?.time || formData.time,
        moduleId: firstTopic?._id || formData.moduleId,
        lectureId: lectures[0]?._id || '',
      };

      if (editIndex !== null) {
        setClasses((prev) =>
          prev.map((cls, idx) => (idx === editIndex ? updatedClass : cls))
        );
      } else {
        setClasses((prev) => [updatedClass, ...prev]);
      }

      setFormData({
        courseId: courseId,
        classType: 'recorded',
        moduleTitle: '',
        lectureTitle: '',
        video: null,
        videoName: '',
        date: '',
        time: '',
        moduleId: '',
        lectureId: '',
      });
      setEditIndex(null);
      setShowForm(false);
      setUploadProgress(100);
      setProcessingMessage('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to process class');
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
      classType: 'recorded',
      moduleTitle: classItem.moduleTitle,
      lectureTitle: classItem.lectureTitle,
      video: null,
      videoName: classItem.videoName || '',
      date: classItem.date,
      time: classItem.time,
      moduleId: classItem.moduleId,
      lectureId: classItem.lectureId,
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
      await axios.delete(`${serverUrl}/admin-delete-Recclass/${classItem._id}`, {
        data: { lectureId: classItem.lectureId },
      });
      setClasses((prev) => {
        const updated = [...prev];
        updated.splice(index, 1);
        return updated;
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lecture');
    }
  };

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
      if (
        window.innerHeight + window.scrollY >= document.body.offsetHeight - 100 &&
        !isFetching
      ) {
        loadMore();
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [classes.length, visibleCount, isFetching]);

  return (
    <div className="p-4">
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
            {showForm ? 'Close Form' : 'Add Recorded Class'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-100 text-red-700 rounded">{error}</div>
      )}

      {showForm && (
        <form ref={formRef} onSubmit={handleSubmit} className="mb-4 p-4 bg-white shadow rounded grid grid-cols-2 gap-4">
          <input name="courseId" value={formData.courseId} readOnly className="border p-2 rounded bg-gray-100" />
          <input value={formData.classType} disabled className="border p-2 rounded bg-gray-100" />
          <div className="col-span-2">
            <label className="block font-medium mb-1">Recorded Topic</label>
            <select
              name="moduleTitle"
              value={formData.moduleTitle}
              onChange={handleChange}
              className="border p-2 rounded w-full mb-2"
              required
            >
              <option value="" disabled>Select a Module</option>
              {modules.map((module) => (
                <option key={module._id} value={module.moduleTitle}>
                  {module.moduleTitle}
                </option>
              ))}
            </select>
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
            <h3 className="font-medium mb-1">Upload Video</h3>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-400 p-6 rounded-lg bg-cyan-50 hover:bg-cyan-100 transition-colors cursor-pointer">
              <FaUpload className="text-cyan-600 text-3xl mb-2" />
              <span className="text-cyan-700 font-semibold mb-1">
                Click to select or drag & drop a video file
              </span>
              <span className="text-xs text-gray-500 mb-2">MP4, MOV, AVI, etc. (max 100MB)</span>
              <input
                name="video"
                type="file"
                accept="video/*"
                onChange={handleChange}
                className="hidden"
                required={!editIndex}
              />
              {formData.videoName && (
                <span className="text-green-600 mt-2">Selected: {formData.videoName}</span>
              )}
            </label>
          </div>
          <input
            name="date"
            type="date"
            value={formData.date}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <input
            name="time"
            type="time"
            value={formData.time}
            onChange={handleChange}
            className="border p-2 rounded"
            required
          />
          <button
            type="submit"
            className="col-span-2 bg-cyan-500 text-white px-4 py-2 rounded hover:cursor-pointer"
            disabled={isUploading}
          >
            {editIndex !== null ? 'Update Class' : 'Submit Class'}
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
          <div key={item._id + item.lectureId} className="p-4 bg-blue-50 rounded shadow">
            <h3 className="font-bold text-2xl bg-white rounded text-center py-2 mb-4">{item.moduleTitle}</h3>
            <p><strong>Lecture Name:</strong> {item.lectureTitle}</p>
            <p><strong>Date:</strong> {item.date}</p>
            <p><strong>Time:</strong> {item.time}</p>
            <p><strong>Class Type:</strong> {item.classType}</p>
            {item.videoUrl && (
              <button
                onClick={() => window.open(item.videoUrl, '_blank')}
                className="mt-2 text-blue-600 flex items-center gap-1 hover:cursor-pointer"
              >
                <FaVideo /> Watch Video
              </button>
            )}
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => handleEdit(index)} className="text-green-600 hover:cursor-pointer"><FaEdit /></button>
              <button onClick={() => handleDelete(index)} className="text-red-600 hover:cursor-pointer"><FaTrash /></button>
            </div>
          </div>
        ))}
      </div>
      {visibleCount < classes.length && (
        <p className="text-center mt-4 text-gray-500 font-medium">Loading more classes...</p>
      )}
    </div>
  );
};

export default AddRecordedClasses;