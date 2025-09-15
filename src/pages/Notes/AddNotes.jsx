import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { FaEdit, FaTrash, FaUpload } from 'react-icons/fa';
import axios from 'axios';
import { serverUrl } from '../../global/server';

const AddNotes = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [notes, setNotes] = useState([]);
  const [formData, setFormData] = useState({
    courseId,
    title: '',
    description: '',
    file: null,
    fileName: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [editIndex, setEditIndex] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [processingMessage, setProcessingMessage] = useState('');

  // Fetch notes on component mount
  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const response = await axios.get(`${serverUrl}/admin-get-note/${courseId}`);
        setNotes(response.data.notes || []);
      } catch (error) {
        console.error('Error fetching notes:', error);
      }
    };
    fetchNotes();
  }, [courseId]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'file') {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        file,
        fileName: file ? file.name : ''
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsUploading(true);
    setUploadProgress(0);
    setProcessingMessage('');

    const data = new FormData();
    data.append('title', formData.title);
    data.append('description', formData.description);
    data.append('courseId', formData.courseId);
    if (formData.file) {
      data.append('pdfFile', formData.file);
    }

    try {
      if (editIndex !== null) {
        // Update existing note
        const noteId = notes[editIndex]._id;
        const response = await axios.put(`${serverUrl}/update-note/${noteId}`, data, {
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
        const updatedNotes = [...notes];
        updatedNotes[editIndex] = response.data.updatedNote;
        setNotes(updatedNotes);
        setEditIndex(null);
      } else {
        // Create new note
        const response = await axios.post(`${serverUrl}/create-note/${courseId}`, data, {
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
        setNotes([response.data.note, ...notes]);
      }
      setFormData({ courseId, title: '', description: '', file: null, fileName: '' });
      setShowForm(false);
      setUploadProgress(100);
      setProcessingMessage('');
    } catch (error) {
      console.error('Error processing note:', error);
      setUploadProgress(0);
      setProcessingMessage('');
    } finally {
      setIsUploading(false);
    }
  };

  const handleEdit = (index) => {
    setFormData({
      ...notes[index],
      file: null, // Reset file input for editing
      fileName: notes[index].pdfFile?.url ? notes[index].fileName : ''
    });
    setEditIndex(index);
    setShowForm(true);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const handleDelete = async (index) => {
    try {
      const noteId = notes[index]._id;
      await axios.delete(`${serverUrl}/delete-note/${noteId}`);
      const updated = [...notes];
      updated.splice(index, 1);
      setNotes(updated);
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4">
      <div className="flex flex-wrap justify-between items-center mb-6 bg-white p-6 rounded-xl shadow-md border-l-4 border-cyan-500 gap-2">
        <h2 className="text-xl font-bold">Notes</h2>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            placeholder="Search notes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border p-2 rounded"
          />
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-cyan-600 text-white font-bold px-4 py-2 rounded"
          >
            {showForm ? 'Close Form' : 'Add Notes'}
          </button>
          <button
            onClick={() => navigate(-1)}
            className="bg-gray-400 text-white px-4 py-2 rounded"
          >
            Back to Courses
          </button>
        </div>
      </div>

      {showForm && (
        <form ref={formRef} onSubmit={handleSubmit} className="mb-4 p-4 bg-white shadow rounded grid grid-cols-2 gap-4">
          <input
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Note Title"
            className="border p-2 rounded"
            required
          />
          <input
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Short Description"
            className="border p-2 rounded"
            required
          />
          <div className="col-span-2">
            <label className="block font-medium mb-1">Upload Note</label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-cyan-400 p-6 rounded-lg bg-cyan-50 hover:bg-cyan-100 transition-colors cursor-pointer">
              <FaUpload className="text-cyan-600 text-3xl mb-2" />
              <span className="text-cyan-700 font-semibold mb-1">
                Click to select or drag & drop a PDF file
              </span>
              <span className="text-xs text-gray-500 mb-2">PDF only (max 100MB)</span>
              <input
                name="file"
                type="file"
                onChange={handleChange}
                className="hidden"
                accept="application/pdf"
                required={!editIndex}
              />
              {formData.fileName && (
                <span className="text-green-600 mt-2">Selected: {formData.fileName}</span>
              )}
            </label>
          </div>
          <button
            type="submit"
            className="col-span-2 bg-cyan-500 text-white px-4 py-2 rounded"
            disabled={isUploading}
          >
            {editIndex !== null ? 'Update Note' : 'Submit Note'}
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
        {filteredNotes.map((note, index) => (
          <div key={index} className="p-4 bg-blue-50 rounded-lg border-t-6 border-cyan-500 shadow">
            <h3 className="font-bold text-2xl bg-white shadow rounded text-center py-2 mb-2">{note.title}</h3>
            <p><strong>Description:</strong> {note.description}</p>
            {note.pdfFile?.url && (
              <a
                href={note.pdfFile.url}
                target="_blank"
                className="mt-2 text-blue-600 flex items-center gap-1"
              >
                📄 View Note
              </a>
            )}
            <div className="mt-2 flex justify-end gap-2">
              <button onClick={() => handleEdit(index)} className="text-green-600"><FaEdit /></button>
              <button onClick={() => handleDelete(index)} className="text-red-600"><FaTrash /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AddNotes;