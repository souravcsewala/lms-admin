import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { serverUrl } from '../../global/server';
import axios from 'axios';
import { Editor } from '@tinymce/tinymce-react';

// Full-feature, always-visible toolbar with all dropdowns up front
const tinymceConfig = (height = 350) => ({
  height,
  resize: true,
  menubar: 'file edit view insert format tools table help',
  toolbar_mode: 'wrap',
  plugins: [
    'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview',
    'anchor', 'searchreplace', 'visualblocks', 'code', 'fullscreen',
    'insertdatetime', 'media', 'table', 'help', 'wordcount', 'emoticons', 'print', 'export',
    'fontfamily', 'fontsize'
  ],
  toolbar: [
    'fontselect fontsizeselect | formatselect styleselect',
    'undo redo restoredraft | bold italic underline strikethrough | subscript superscript | forecolor backcolor',
    'alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | blockquote hr charmap emoticons',
    'removeformat | link unlink anchor image media table ltr rtl',
    'searchreplace code fullscreen preview print export wordcount'
  ].join(' | '),
  branding: false,
  font_formats:
    'Arial=arial,helvetica,sans-serif; Helvetica=helvetica; Courier New=courier new,courier,monospace; Times New Roman=times new roman,times; Georgia=georgia,serif; Verdana=verdana,geneva,sans-serif; Trebuchet=trebuchet ms,geneva,sans-serif; Comic Sans MS=comic sans ms,sans-serif; Impact=impact,chicago;',
  fontsize_formats:
    '8pt 9pt 10pt 11pt 12pt 13pt 14pt 16pt 18pt 20pt 22pt 24pt 26pt 28pt 36pt 48pt 72pt',
  style_formats: [
    {
      title: 'Headers',
      items: [
        { title: 'Header 1', format: 'h1' },
        { title: 'Header 2', format: 'h2' },
        { title: 'Header 3', format: 'h3' },
        { title: 'Header 4', format: 'h4' },
        { title: 'Header 5', format: 'h5' },
        { title: 'Header 6', format: 'h6' }
      ]
    },
    {
      title: 'Inline',
      items: [
        { title: 'Bold', icon: 'bold', format: 'bold' },
        { title: 'Italic', icon: 'italic', format: 'italic' },
        { title: 'Underline', icon: 'underline', format: 'underline' },
        { title: 'Strikethrough', icon: 'strikethrough', format: 'strikethrough' },
        { title: 'Superscript', icon: 'superscript', format: 'superscript' },
        { title: 'Subscript', icon: 'subscript', format: 'subscript' }
      ]
    }
  ]
});

const Practicequestion = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [questionsData, setQuestionsData] = useState([]);
  const [modules, setModules] = useState([]);
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    subjectId: '',
    numberOfOptions: 4,
    options: Array(4).fill({ id: '', text: '' }),
    correctAnswers: [],
    explanation: '',
    questionType: 'TYPE_A',
    practice_image: { public_id: '', url: '' },
    video: { url: '' }
  });
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [editQuestion, setEditQuestion] = useState({
    text: '',
    subjectId: '',
    numberOfOptions: 4,
    options: Array(4).fill({ id: '', text: '' }),
    correctAnswers: [],
    explanation: '',
    questionType: 'TYPE_A',
    practice_image: { public_id: '', url: '' },
    video: { url: '' }
  });
  const [uploading, setUploading] = useState(false);

  const questionLimit = 5;
  const [questionPage, setQuestionPage] = useState(1);
  const paginatedQuestions = questionsData.slice((questionPage - 1) * questionLimit, questionPage * questionLimit);
  const hasMore = questionsData.length > questionPage * questionLimit;
       console.log(hasMore)

  // Fetch modules
  const fetchModules = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-get/subject/${courseId}`);
      if (response.data.success) {
        setModules(response.data.data || []);
      } else {
        console.error('Failed to fetch modules');
      }
    } catch (err) {
      console.error(err.response?.data?.message || 'Failed to fetch modules');
    }
  };

  // Fetch questions
  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-get-question-bank/${courseId}`);

      console.log("response.data.data",response.data.data)
      setQuestionsData(response.data.data || []);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  useEffect(() => {
    fetchModules();
    fetchQuestions();
  }, [courseId]);

  const handleNewQuestionChange = (e, index = null, field = null) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file' && files[0]) {
      setNewQuestion((prev) => ({
        ...prev,
        practice_image_file: files[0] // Store file temporarily for preview
      }));
    } else if (index !== null && field) {
      setNewQuestion((prev) => {
        const updatedOptions = [...prev.options];
        updatedOptions[index] = { ...updatedOptions[index], [field]: value };
        return { ...prev, options: updatedOptions };
      });
    } else if (name === 'numberOfOptions') {
      const num = parseInt(value);
      setNewQuestion((prev) => ({
        ...prev,
        numberOfOptions: num,
        options: Array(num).fill().map((_, i) => ({
          id: String.fromCharCode(97 + i),
          text: prev.options[i]?.text || ''
        })),
        correctAnswers: prev.questionType === 'TYPE_A' && prev.correctAnswers.length === 0
          ? [{ optionId: 'a', isCorrect: true }]
          : prev.correctAnswers
      }));
    } else if (name === 'correctAnswer') {
      setNewQuestion((prev) => ({
        ...prev,
        correctAnswers: prev.questionType === 'TYPE_A' ? [{ optionId: value, isCorrect: true }] : prev.correctAnswers
      }));
    } else if (name.startsWith('correctAnswer-')) {
      const [optionIdx, status] = name.split('-').slice(1);
      const idx = parseInt(optionIdx);
      const optionId = String.fromCharCode(97 + idx);
      setNewQuestion((prev) => {
        let updatedCorrectAnswers = [...prev.correctAnswers];
        if (status === 'true' && checked) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
          updatedCorrectAnswers.push({ optionId, isCorrect: true });
        } else if (status === 'false' && checked) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
          updatedCorrectAnswers.push({ optionId, isCorrect: false });
        } else if (!checked && (status === 'true' || status === 'false')) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
        }
        return { ...prev, correctAnswers: updatedCorrectAnswers };
      });
    } else if (name === 'video.url') {
      setNewQuestion((prev) => ({
        ...prev,
        video: { url: value }
      }));
    } else {
      setNewQuestion((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleEditQuestionChange = (e, index = null, field = null) => {
    const { name, value, type, checked, files } = e.target;
    if (type === 'file' && files[0]) {
      setEditQuestion((prev) => ({
        ...prev,
        practice_image_file: files[0] // Store file temporarily for preview
      }));
    } else if (index !== null && field) {
      setEditQuestion((prev) => {
        const updatedOptions = [...prev.options];
        updatedOptions[index] = { ...updatedOptions[index], [field]: value };
        return { ...prev, options: updatedOptions };
      });
    } else if (name === 'numberOfOptions') {
      const num = parseInt(value);
      setEditQuestion((prev) => ({
        ...prev,
        numberOfOptions: num,
        options: Array(num).fill().map((_, i) => ({
          id: String.fromCharCode(97 + i),
          text: prev.options[i]?.text || ''
        })),
        correctAnswers: prev.questionType === 'TYPE_A' && prev.correctAnswers.length === 0
          ? [{ optionId: 'a', isCorrect: true }]
          : prev.correctAnswers
      }));
    } else if (name === 'correctAnswer') {
      setEditQuestion((prev) => ({
        ...prev,
        correctAnswers: prev.questionType === 'TYPE_A' ? [{ optionId: value, isCorrect: true }] : prev.correctAnswers
      }));
    } else if (name.startsWith('correctAnswer-')) {
      const [optionIdx, status] = name.split('-').slice(1);
      const idx = parseInt(optionIdx);
      const optionId = String.fromCharCode(97 + idx);
      setEditQuestion((prev) => {
        let updatedCorrectAnswers = [...prev.correctAnswers];
        if (status === 'true' && checked) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
          updatedCorrectAnswers.push({ optionId, isCorrect: true });
        } else if (status === 'false' && checked) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
          updatedCorrectAnswers.push({ optionId, isCorrect: false });
        } else if (!checked && (status === 'true' || status === 'false')) {
          updatedCorrectAnswers = updatedCorrectAnswers.filter(ca => ca.optionId !== optionId);
        }
        return { ...prev, correctAnswers: updatedCorrectAnswers };
      });
    } else if (name === 'video.url') {
      setEditQuestion((prev) => ({
        ...prev,
        video: { url: value }
      }));
    } else {
      setEditQuestion((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddQuestionSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('questionType', newQuestion.questionType);
      formData.append('questionText', newQuestion.text);
      formData.append('options', JSON.stringify(newQuestion.options.map((opt, index) => ({
        id: String.fromCharCode(97 + index),
        text: opt.text
      }))));
      formData.append('correctAnswers', JSON.stringify(newQuestion.correctAnswers));
      formData.append('courseId', courseId);
      formData.append('subjectId', newQuestion.subjectId);
      formData.append('explanation', newQuestion.explanation);
      formData.append('timedTest', newQuestion.timedTest || false);
      if (newQuestion.video.url) {
        formData.append('video', JSON.stringify({ url: newQuestion.video.url }));
      }
      if (newQuestion.practice_image_file) {
        formData.append('practice_image', newQuestion.practice_image_file);
      }

      await axios.post(`${serverUrl}/add-question-bank/${courseId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await fetchQuestions();
      setNewQuestion({
        text: '',
        subjectId: '',
        numberOfOptions: 4,
        options: Array(4).fill({ id: '', text: '' }),
        correctAnswers: [],
        explanation: '',
        questionType: 'TYPE_A',
        practice_image: { public_id: '', url: '' },
        video: { url: '' },
        practice_image_file: null
      });
      setQuestionPage(1);
    } catch (error) {
      console.error('Error adding question:', error);
      alert('Failed to add question');
    } finally {
      setUploading(false);
    }
  };

  const startEditing = (q) => {
    setEditingQuestionId(q._id);
    setEditQuestion({
      text: q.questionText,
      subjectId: q.subjectId || '',
      numberOfOptions: q.options.length,
      options: q.options.map(opt => ({ id: opt.id, text: opt.text })),
      correctAnswers: q.correctAnswers || (q.questionType === 'TYPE_A' ? [{ optionId: q.options[0].id, isCorrect: true }] : []),
      explanation: q.explanation || '',
      questionType: q.questionType || 'TYPE_A',
      practice_image: q.practice_image || { public_id: '', url: '' },
      video: q.video || { url: '' },
      practice_image_file: null
    });
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('questionType', editQuestion.questionType);
      formData.append('questionText', editQuestion.text);
      formData.append('options', JSON.stringify(editQuestion.options.map((opt, index) => ({
        id: String.fromCharCode(97 + index),
        text: opt.text
      }))));
      formData.append('correctAnswers', JSON.stringify(editQuestion.correctAnswers));
      formData.append('courseId', courseId);
      formData.append('subjectId', editQuestion.subjectId);
      formData.append('explanation', editQuestion.explanation);
      formData.append('timedTest', editQuestion.timedTest || false);
      if (editQuestion.video.url) {
        formData.append('video', JSON.stringify({ url: editQuestion.video.url }));
      }
      if (editQuestion.practice_image_file) {
        formData.append('practice_image', editQuestion.practice_image_file);
      }

      await axios.put(`${serverUrl}/update-question-bank/${editingQuestionId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await fetchQuestions();
      setEditingQuestionId(null);
      setEditQuestion({
        text: '',
        subjectId: '',
        numberOfOptions: 4,
        options: Array(4).fill({ id: '', text: '' }),
        correctAnswers: [],
        explanation: '',
        questionType: 'TYPE_A',
        practice_image: { public_id: '', url: '' },
        video: { url: '' },
        practice_image_file: null
      });
    } catch (error) {
      console.error('Error updating question:', error);
      alert('Failed to update question');
    } finally {
      setUploading(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setEditQuestion({
      text: '',
      subjectId: '',
      numberOfOptions: 4,
      options: Array(4).fill({ id: '', text: '' }),
      correctAnswers: [],
      explanation: '',
      questionType: 'TYPE_A',
      practice_image: { public_id: '', url: '' },
      video: { url: '' },
      practice_image_file: null
    });
  };

  const handleDeleteQuestion = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await axios.delete(`${serverUrl}/delete-question-bank/${id}`);
        await fetchQuestions();
      } catch (error) {
        console.error('Error deleting question:', error);
        alert('Failed to delete question');
      }
    }
  };

  return (
    <div className="bg-blue-100 p-4 rounded-md shadow" style={{ maxWidth: 1200 }}>
      <h2 className="text-2xl font-bold text-center bg-white rounded-2xl p-4 text-blue-950 mb-4">
        Add Practice Set Questions
      </h2>

      {/* Add Question Form */}
      <form onSubmit={handleAddQuestionSubmit} className="bg-white p-4 mb-6 rounded shadow">
        <h3 className="text-xl font-semibold mb-2">Add New Question</h3>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Select Module</label>
          <select
            name="subjectId"
            value={newQuestion.subjectId}
            onChange={handleNewQuestionChange}
            className="border rounded w-full py-2 px-3"
            required
          >
            <option value="">Select a module</option>
            {modules.map((module) => (
              <option key={module._id} value={module._id}>
                {module.moduleTitle}
              </option>
            ))}
          </select>
        </div>
        <div className="mb-4">
          <label className="font-bold block mb-2">Choose Question Type</label>
          <select
            name="questionType"
            value={newQuestion.questionType}
            onChange={handleNewQuestionChange}
            className="border rounded py-2 px-3"
          >
            <option value="TYPE_A">Single Correct (Type A)</option>
            <option value="TYPE_K">Multiple Correct (Type K)</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Question Text</label>
          <Editor
            apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
            value={newQuestion.text}
            onEditorChange={content =>
              setNewQuestion(prev => ({ ...prev, text: content }))
            }
            init={tinymceConfig(350)}
          />
        </div>
        <div className="mb-4">
          <div className="flex items-center justify-normal mb-2">
            <label className="font-bold mr-2">Enter Options</label>
            <select
              name="numberOfOptions"
              value={newQuestion.numberOfOptions}
              onChange={handleNewQuestionChange}
              className="border rounded py-2 px-3"
            >
              {[...Array(6)].map((_, i) => {
                const optionCount = i + 2;
                return (
                  <option key={optionCount} value={optionCount}>
                    {optionCount} Options
                  </option>
                );
              })}
            </select>
          </div>
          {newQuestion.options.map((option, index) => (
            <div key={index} className="flex items-center mb-2 gap-2">
              <span className="w-8 font-bold">
                {String.fromCharCode(97 + index).toUpperCase()}:
              </span>
              <input
                type="text"
                value={option.text}
                onChange={(e) => handleNewQuestionChange(e, index, 'text')}
                placeholder={`Option ${String.fromCharCode(97 + index).toUpperCase()}`}
                className="border rounded w-full py-2 px-3"
                required
              />
            </div>
          ))}
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Correct Answer{newQuestion.questionType === 'TYPE_K' ? 's' : ''}</label>
          {newQuestion.questionType === 'TYPE_A' ? (
            <select
              name="correctAnswer"
              value={newQuestion.correctAnswers[0]?.optionId || ''}
              onChange={handleNewQuestionChange}
              className="border rounded w-full py-2 px-3"
              required
            >
              <option value="">Select correct answer</option>
              {Array.from({ length: newQuestion.numberOfOptions }, (_, i) => (
                <option key={String.fromCharCode(97 + i)} value={String.fromCharCode(97 + i)}>
                  {String.fromCharCode(97 + i).toUpperCase()}
                </option>
              ))}
            </select>
          ) : (
            newQuestion.options.slice(0, newQuestion.numberOfOptions).map((option, index) => (
              <div key={index} className="flex items-center mb-2">
                <span className="mr-4">{String.fromCharCode(97 + index).toUpperCase()}: {option.text || `Option ${String.fromCharCode(97 + index).toUpperCase()}`}</span>
                <label className="mr-4">
                  <input
                    type="checkbox"
                    name={`correctAnswer-${index}-true`}
                    checked={newQuestion.correctAnswers.some(ca => ca.optionId === String.fromCharCode(97 + index) && ca.isCorrect === true)}
                    onChange={handleNewQuestionChange}
                    className="mr-1"
                  /> True
                </label>
                <label>
                  <input
                    type="checkbox"
                    name={`correctAnswer-${index}-false`}
                    checked={newQuestion.correctAnswers.some(ca => ca.optionId === String.fromCharCode(97 + index) && ca.isCorrect === false)}
                    onChange={handleNewQuestionChange}
                    className="mr-1"
                  /> False
                </label>
              </div>
            ))
          )}
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Explanation</label>
          <Editor
            apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
            value={newQuestion.explanation}
            onEditorChange={content =>
              setNewQuestion(prev => ({ ...prev, explanation: content }))
            }
            init={tinymceConfig(350)}
          />
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Practice Image</label>
          <input
            type="file"
            accept="image/*"
            name="practice_image"
            onChange={handleNewQuestionChange}
            className="border rounded w-full py-2 px-3"
            disabled={uploading}
          />
          {uploading && <p className="text-blue-600 mt-2">Uploading image...</p>}
          {newQuestion.practice_image_file && (
            <div className="mt-2">
              <img src={URL.createObjectURL(newQuestion.practice_image_file)} alt="Preview" className="max-w-xs rounded" />
            </div>
          )}
          {newQuestion.practice_image.url && !newQuestion.practice_image_file && (
            <div className="mt-2">
              <img src={newQuestion.practice_image.url} alt="Existing" className="max-w-xs rounded" />
            </div>
          )}
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Video URL</label>
          <input
            type="text"
            name="video.url"
            value={newQuestion.video.url}
            onChange={handleNewQuestionChange}
            placeholder="Enter video URL (e.g., YouTube link)"
            className="border rounded w-full py-2 px-3"
          />
        </div>
        <button type="submit" className="cursor-pointer bg-blue-800 text-white px-4 py-2 rounded" disabled={uploading}>
          Add Question
        </button>
      </form>

      {/* Edit Question Form */}
      {paginatedQuestions.length > 0 ? (
        paginatedQuestions.map((q) =>
          editingQuestionId === q._id ? (
            <form key={q._id} onSubmit={handleUpdateQuestion} className="bg-gray-100 p-4 mb-4 rounded">
              <div className="mb-4">
                <label className="block mb-2 font-bold">Select Module</label>
                <select
                  name="subjectId"
                  value={editQuestion.subjectId}
                  onChange={handleEditQuestionChange}
                  className="border rounded w-full py-2 px-3"
                  required
                >
                  <option value="">Select a module</option>
                  {modules.map((module) => (
                    <option key={module._id} value={module._id}>
                      {module.moduleTitle}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="font-bold block mb-2">Choose Question Type</label>
                <select
                  name="questionType"
                  value={editQuestion.questionType}
                  onChange={handleEditQuestionChange}
                  className="border rounded py-2 px-3"
                >
                  <option value="TYPE_A">Single Correct (Type A)</option>
                  <option value="TYPE_K">Multiple Correct (Type K)</option>
                </select>
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-bold">Question Text</label>
                <Editor
                  apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
                  value={editQuestion.text}
                  onEditorChange={content =>
                    setEditQuestion(prev => ({ ...prev, text: content }))
                  }
                  init={tinymceConfig(350)}
                />
              </div>
              <div className="mb-4">
                <div className="flex items-center justify-normal mb-2">
                  <label className="font-bold mr-2">Enter Options</label>
                  <select
                    name="numberOfOptions"
                    value={editQuestion.numberOfOptions}
                    onChange={handleEditQuestionChange}
                    className="border rounded py-2 px-3"
                  >
                    {[...Array(6)].map((_, i) => {
                      const optionCount = i + 2;
                      return (
                        <option key={optionCount} value={optionCount}>
                          {optionCount} Options
                        </option>
                      );
                    })}
                  </select>
                </div>
                {editQuestion.options.map((opt, i) => (
                  <div key={i} className="flex items-center mb-2 gap-2">
                    <span className="w-8 font-bold">
                      {String.fromCharCode(97 + i).toUpperCase()}:
                    </span>
                    <input
                      value={opt.text}
                      onChange={(e) => handleEditQuestionChange(e, i, 'text')}
                      className="border rounded w-full py-2 px-3"
                      required
                    />
                  </div>
                ))}
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-bold">Correct Answer{editQuestion.questionType === 'TYPE_K' ? 's' : ''}</label>
                {editQuestion.questionType === 'TYPE_A' ? (
                  <select
                    name="correctAnswer"
                    value={editQuestion.correctAnswers[0]?.optionId || ''}
                    onChange={handleEditQuestionChange}
                    className="border rounded w-full py-2 px-3"
                    required
                  >
                    <option value="">Select correct answer</option>
                    {Array.from({ length: editQuestion.numberOfOptions }, (_, i) => (
                      <option key={String.fromCharCode(97 + i)} value={String.fromCharCode(97 + i)}>
                        {String.fromCharCode(97 + i).toUpperCase()}
                      </option>
                    ))}
                  </select>
                ) : (
                  editQuestion.options.slice(0, editQuestion.numberOfOptions).map((option, index) => (
                    <div key={index} className="flex items-center mb-2">
                      <span className="mr-4">{String.fromCharCode(97 + index).toUpperCase()}: {option.text || `Option ${String.fromCharCode(97 + index).toUpperCase()}`}</span>
                      <label className="mr-4">
                        <input
                          type="checkbox"
                          name={`correctAnswer-${index}-true`}
                          checked={editQuestion.correctAnswers.some(ca => ca.optionId === String.fromCharCode(97 + index) && ca.isCorrect === true)}
                          onChange={handleEditQuestionChange}
                          className="mr-1"
                        /> True
                      </label>
                      <label>
                        <input
                          type="checkbox"
                          name={`correctAnswer-${index}-false`}
                          checked={editQuestion.correctAnswers.some(ca => ca.optionId === String.fromCharCode(97 + index) && ca.isCorrect === false)}
                          onChange={handleEditQuestionChange}
                          className="mr-1"
                        /> False
                      </label>
                    </div>
                  ))
                )}
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-bold">Explanation</label>
                <Editor
                  apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
                  value={editQuestion.explanation}
                  onEditorChange={content =>
                    setEditQuestion(prev => ({ ...prev, explanation: content }))
                  }
                  init={tinymceConfig(350)}
                />
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-bold">Practice Image</label>
                <input
                  type="file"
                  accept="image/*"
                  name="practice_image"
                  onChange={handleEditQuestionChange}
                  className="border rounded w-full py-2 px-3"
                  disabled={uploading}
                />
                {uploading && <p className="text-blue-600 mt-2">Uploading image...</p>}
                {editQuestion.practice_image_file && (
                  <div className="mt-2">
                    <img src={URL.createObjectURL(editQuestion.practice_image_file)} alt="Preview" className="max-w-xs rounded" />
                  </div>
                )}
                {editQuestion.practice_image.url && !editQuestion.practice_image_file && (
                  <div className="mt-2">
                    <img src={editQuestion.practice_image.url} alt="Existing" className="max-w-xs rounded" />
                  </div>
                )}
              </div>
              <div className="mb-4">
                <label className="block mb-2 font-bold">Video URL</label>
                <input
                  type="text"
                  name="video.url"
                  value={editQuestion.video.url}
                  onChange={handleEditQuestionChange}
                  placeholder="Enter video URL (e.g., YouTube link)"
                  className="border rounded w-full py-2 px-3"
                />
              </div>
              <div className="flex gap-2 mt-4">
                <button type="submit" className="bg-blue-600 cursor-pointer text-white px-4 py-2 rounded" disabled={uploading}>Update</button>
                <button onClick={handleCancelEdit} type="button" className="bg-gray-400 cursor-pointer text-white px-4 py-2 rounded">Cancel</button>
              </div>
            </form>
          ) : (
            <div key={q._id} className="bg-white p-4 mb-4 rounded shadow">
              <p><strong>Module:</strong> {modules.find(m => m._id === q.subjectId)?.moduleTitle || 'N/A'}</p>
              <p><strong>Type:</strong> {q.questionType === 'TYPE_K' ? 'Multiple Correct (Type K)' : 'Single Correct (Type A)'}</p>
              <p><strong>Q:</strong> <span dangerouslySetInnerHTML={{ __html: q.questionText }} /></p>
              <ul className="list-disc pl-6">
                {q.options.map((opt, i) => (
                  <li key={i}>
                    {String.fromCharCode(97 + i).toUpperCase()}:
                    <span dangerouslySetInnerHTML={{ __html: opt.text }} />
                  </li>
                ))}
              </ul>
              <p>
                <strong>Answer{q.questionType === 'TYPE_K' ? 's' : ''}:</strong>
                {q.correctAnswers.length > 0
                  ? q.correctAnswers.map(ca => {
                      const optionText = q.options.find(opt => opt.id === ca.optionId)?.text || ca.optionId;
                      return `${optionText} (${ca.isCorrect ? 'True' : 'False'})`;
                    }).join(', ')
                  : 'None'}
              </p>
              <p><strong>Explanation:</strong> <span dangerouslySetInnerHTML={{ __html: q.explanation || 'N/A' }} /></p>
              {q.practice_image?.url && (
                <div className="mt-2">
                  <img src={q.practice_image.url} alt="Question" className="max-w-xs rounded" />
                </div>
              )}
              {q.video?.url && (
                <div className="mt-2">
                  <a
                    href={q.video.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                  >
                    Watch Video
                  </a>
                </div>
              )}
              <div className="flex gap-2 mt-2">
                <button onClick={() => startEditing(q)} className="bg-yellow-500 text-white cursor-pointer px-4 py-1 rounded">
                  Edit
                </button>
                <button onClick={() => handleDeleteQuestion(q._id)} className="bg-red-500 cursor-pointer text-white px-4 py-1 rounded">
                  Delete
                </button>
              </div>
            </div>
          )
        )
      ) : (
        <p>No questions available.</p>
      )}

      {/* Pagination */}
      <div className="flex justify-between mb-2">
        <button
          onClick={() => setQuestionPage((p) => Math.max(p - 1, 1))}
          disabled={questionPage === 1}
          className="bg-gray-500 cursor-pointer text-gray-300 px-4 py-2 rounded disabled:bg-gray-50"
        >
          Prev
        </button>
        <span className="font-bold text-red-600 px-4 py-2 rounded">Page {questionPage}</span>
        <button
          onClick={() => setQuestionPage((p) => (hasMore ? p + 1 : p))}
          disabled={!hasMore}
          className="bg-blue-500 text-white px-4 cursor-pointer py-2 rounded disabled:bg-blue-200"
        >
          Next
        </button>
      </div>

      <button
        className="mt-6 bg-gray-700 text-white cursor-pointer px-4 py-2 rounded"
        onClick={() => navigate(-1)}
      >
        Back
      </button>
    </div>
  );
};

export default Practicequestion;