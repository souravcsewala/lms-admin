import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { serverUrl } from '../../global/server';
import axios from 'axios';
import { Editor } from '@tinymce/tinymce-react';

// Multi-row, all-dropdowns, full-feature config (unchanged)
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
    'Arial=arial,helvetica,sans-serif; Helvetica=helvetica; Courier New=courier new,courier,monospace; Times New Roman=times new roman,times;' +
    'Georgia=georgia,serif; Verdana=verdana,geneva,sans-serif; Trebuchet=trebuchet ms,geneva,sans-serif; Comic Sans MS=comic sans ms,sans-serif; Impact=impact,chicago;',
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

const Mockquestion = () => {
  const { courseId, mockId } = useParams();
  const navigate = useNavigate();

  const [questionsData, setQuestionsData] = useState([]);
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    numberOfOptions: 4,
    options: Array(4).fill({ id: '', text: '' }),
    correctAnswers: [],
    explanation: '',
    questionType: 'TYPE_A',
    mock_image: { public_id: '', url: '' },
    video: { url: '' }
  });
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const [editQuestion, setEditQuestion] = useState({
    text: '',
    numberOfOptions: 4,
    options: Array(4).fill({ id: '', text: '' }),
    correctAnswers: [],
    explanation: '',
    questionType: 'TYPE_A',
    mock_image: { public_id: '', url: '' },
    video: { url: '' }
  });
  const [imageFile, setImageFile] = useState(null); // For new question image upload
  const [editImageFile, setEditImageFile] = useState(null); // For edit question image upload

  const questionLimit = 5;
  const [questionPage, setQuestionPage] = useState(1);
  const paginatedQuestions = questionsData.slice((questionPage - 1) * questionLimit, questionPage * questionLimit);
  const hasMore = questionsData.length > questionPage * questionLimit;

  const fetchQuestions = async () => {
    try {
      const response = await axios.get(`${serverUrl}/admin-get-question/${courseId}/${mockId}`);
      console.log('response.data.questions',response.data.questions)
      setQuestionsData(response.data.questions || []);
    } catch (error) {
      console.error('Error fetching questions:', error);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, [mockId]);

  const handleNewQuestionChange = (e, index = null, field = null) => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'image') {
      setImageFile(files[0] || null);
    } else if (name === 'video') {
      setNewQuestion((prev) => ({ ...prev, video: { url: value } }));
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
    } else {
      setNewQuestion((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddQuestionSubmit = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('questionText', newQuestion.text);
      formData.append('options', JSON.stringify(newQuestion.options.map((opt, index) => ({
        id: String.fromCharCode(97 + index),
        text: opt.text
      }))));
      formData.append('correctAnswers', JSON.stringify(newQuestion.correctAnswers));
      formData.append('explanation', newQuestion.explanation);
      formData.append('questionType', newQuestion.questionType);
      formData.append('video', newQuestion.video.url);
      if (imageFile) {
        formData.append('mock_image', imageFile);
      }

      await axios.post(`${serverUrl}/create-question/${courseId}/${mockId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await fetchQuestions();
      setNewQuestion({
        text: '',
        numberOfOptions: 4,
        options: Array(4).fill({ id: '', text: '' }),
        correctAnswers: [],
        explanation: '',
        questionType: 'TYPE_A',
        mock_image: { public_id: '', url: '' },
        video: { url: '' }
      });
      setImageFile(null);
      setQuestionPage(1);
    } catch (error) {
      console.error('Error adding question:', error.response?.data || error.message);
    }
  };

  const startEditing = (q) => {
    setEditingQuestionId(q.id);
    const correctAnswers = q.questionType === 'TYPE_A' && q.correctAnswer
      ? [{ optionId: String.fromCharCode(97 + q.correctAnswer.index), isCorrect: true }]
      : q.correctAnswers || [];
    setEditQuestion({
      text: q.text,
      numberOfOptions: q.options.length,
      options: q.options.map((text, i) => ({ id: String.fromCharCode(97 + i), text })),
      correctAnswers,
      explanation: q.explanation,
      questionType: q.questionType || 'TYPE_A',
      mock_image: q.mock_image || { public_id: '', url: '' },
      video: q.video || { url: '' }
    });
  };

  const handleEditQuestionChange = (e, index = null, field = null) => {
    const { name, value, type, checked, files } = e.target;
    if (name === 'image') {
      setEditImageFile(files[0] || null);
    } else if (name === 'video') {
      setEditQuestion((prev) => ({ ...prev, video: { url: value } }));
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
    } else {
      setEditQuestion((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdateQuestion = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('questionText', editQuestion.text);
      formData.append('options', JSON.stringify(editQuestion.options.map((opt, index) => ({
        id: String.fromCharCode(97 + index),
        text: opt.text
      }))));
      formData.append('correctAnswers', JSON.stringify(editQuestion.correctAnswers));
      formData.append('explanation', editQuestion.explanation);
      formData.append('questionType', editQuestion.questionType);
      formData.append('video', editQuestion.video.url);
      if (editImageFile) {
        formData.append('mock_image', editImageFile);
      } else {
        formData.append('mock_image', JSON.stringify(editQuestion.mock_image));
      }

      await axios.put(`${serverUrl}/admin-update-question/${editingQuestionId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await fetchQuestions();
      setEditingQuestionId(null);
      setEditQuestion({
        text: '',
        numberOfOptions: 4,
        options: Array(4).fill({ id: '', text: '' }),
        correctAnswers: [],
        explanation: '',
        questionType: 'TYPE_A',
        mock_image: { public_id: '', url: '' },
        video: { url: '' }
      });
      setEditImageFile(null);
    } catch (error) {
      console.error('Error updating question:', error.response?.data || error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingQuestionId(null);
    setEditQuestion({
      text: '',
      numberOfOptions: 4,
      options: Array(4).fill({ id: '', text: '' }),
      correctAnswers: [],
      explanation: '',
      questionType: 'TYPE_A',
      mock_image: { public_id: '', url: '' },
      video: { url: '' }
    });
    setEditImageFile(null);
  };

  const handleDeleteQuestion = async (id) => {
    if (window.confirm('Are you sure you want to delete this question?')) {
      try {
        await axios.delete(`${serverUrl}/admin-delete-question/${id}`);
        await fetchQuestions();
      } catch (error) {
        console.error('Error deleting question:', error);
      }
    }
  };

  return (
    <div className="bg-blue-100 p-4 rounded-md shadow" style={{ maxWidth: 1200 }}>
      <h2 className="text-2xl font-bold text-center bg-white rounded-2xl p-4 text-blue-950 mb-4">
        Add Mock Questions
      </h2>
      {/* Add Question Form */}
      <form onSubmit={handleAddQuestionSubmit} className="bg-white p-4 mb-6 rounded shadow">
        <h3 className="text-xl font-semibold mb-2">Add New Question</h3>
        <div className="mb-4">
          <label className="font-bold block mb-2">Choose Question Type</label>
          <select
            name="questionType"
            value={newQuestion.questionType}
            onChange={handleNewQuestionChange}
            className="border rounded py-2 px-3"
          >
            <option value="TYPE_A">A type</option>
            <option value="TYPE_K">K type</option>
          </select>
        </div>
        <div className="mb-4">
          <label className="font-bold block mb-1">Question <span className="text-red-500">*</span>:</label>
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
          <label className="block mb-2 font-bold">Correct Answer{newQuestion.questionType === 'K' ? 's' : ''}</label>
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
          <label className="block mb-2 font-bold">Image (Optional)</label>
          <input
            type="file"
            name="image"
            accept="image/*"
            onChange={handleNewQuestionChange}
            className="border rounded w-full py-2 px-3"
          />
          {newQuestion.mock_image.url && (
            <img src={newQuestion.mock_image.url} alt="Preview" className="mt-2 max-w-xs" />
          )}
        </div>
        <div className="mb-4">
          <label className="block mb-2 font-bold">Video URL (Optional)</label>
          <input
            type="text"
            name="video"
            value={newQuestion.video.url}
            onChange={handleNewQuestionChange}
            placeholder="Enter video URL"
            className="border rounded w-full py-2 px-3"
          />
        </div>
        <button type="submit" className="cursor-pointer bg-blue-800 text-white px-4 py-2 rounded">
          Add Question
        </button>
      </form>

      {/* List Questions */}
      {paginatedQuestions.map((q) =>
        editingQuestionId === q.id ? (
          <form key={q.id} onSubmit={handleUpdateQuestion} className="bg-gray-100 p-4 mb-4 rounded">
            <div className="mb-4">
              <label className="font-bold block mb-2">Choose Question Type</label>
              <select
                name="questionType"
                value={editQuestion.questionType}
                onChange={handleEditQuestionChange}
                className="border rounded py-2 px-3"
              >
                <option value="TYPE_A">A type</option>
                <option value="TYPE_K">K type</option>
              </select>
            </div>
            <label className="font-bold block mb-1">Question <span className="text-red-500">*</span>:</label>
            <Editor
              apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
              value={editQuestion.text}
              onEditorChange={content =>
                setEditQuestion(prev => ({ ...prev, text: content }))
              }
              init={tinymceConfig(350)}
            />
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
              <label className="block mb-2 font-bold">Correct Answer{editQuestion.questionType === 'K' ? 's' : ''}</label>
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
            <label className="block mb-2 font-bold">Explanation</label>
            <Editor
              apiKey="5bmtvucg1cmq3nhmi9od4aecrt03jwrhg8y71puxkkfdrm9k"
              value={editQuestion.explanation}
              onEditorChange={content =>
                setEditQuestion(prev => ({ ...prev, explanation: content }))
              }
              init={tinymceConfig(350)}
            />
            <div className="mb-4">
              <label className="block mb-2 font-bold">Image (Optional)</label>
              <input
                type="file"
                name="image"
                accept="image/*"
                onChange={handleEditQuestionChange}
                className="border rounded w-full py-2 px-3"
              />
              {editQuestion.mock_image.url && (
                <img src={editQuestion.mock_image.url} alt="Preview" className="mt-2 max-w-xs" />
              )}
            </div>
            <div className="mb-4">
              <label className="block mb-2 font-bold">Video URL (Optional)</label>
              <input
                type="text"
                name="video"
                value={editQuestion.video.url}
                onChange={handleEditQuestionChange}
                placeholder="Enter video URL"
                className="border rounded w-full py-2 px-3"
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button type="submit" className="bg-blue-600 cursor-pointer text-white px-4 py-2 rounded">Update</button>
              <button onClick={handleCancelEdit} type="button" className="bg-gray-400 cursor-pointer text-white px-4 py-2 rounded">Cancel</button>
            </div>
          </form>
        ) : (
          <div key={q.id} className="bg-white p-4 mb-4 rounded shadow">
            <div className="mb-4">
              <div className="mb-2">
                <strong>Type:</strong> {q.questionType === "TYPE_K" ? "K type" : "A type"}
              </div>
              <p className="font-semibold text-lg">
                Q{(questionPage - 1) * questionLimit + paginatedQuestions.indexOf(q) + 1}.{' '}
                <span dangerouslySetInnerHTML={{ __html: q.text }} />
              </p>
            </div>
            <ul className="list-disc pl-6">
              {q.options.map((opt, i) => (
                <li key={i}>{String.fromCharCode(97 + i).toUpperCase()}: {opt}</li>
              ))}
            </ul>
            <p>
              <strong>Answer{q.questionType === 'TYPE_K' ? 's' : ''}:</strong>
              {q.correctAnswer && (Array.isArray(q.correctAnswer)
                ? q.correctAnswer.map(ca => `${ca.text} (${ca.isCorrect ? 'True' : 'False'})`).join(', ')
                : q.correctAnswer?.text || (q.options[q.correctAnswer?.index]?.text || 'N/A'))}
            </p>
            <p><strong>Explanation:</strong> <span dangerouslySetInnerHTML={{ __html: q.explanation }} /></p>
            {q.mock_image?.url && (
              <div className="mb-4">
                <strong>Image:</strong>
                <img src={q.mock_image.url} alt="Question" className="mt-2 max-w-xs" />
              </div>
            )}
            {q.video?.url && (
              <p><strong>Video URL:</strong> <a href={q.video.url} target="_blank" rel="noopener noreferrer">{q.video.url}</a></p>
            )}
            <div className="flex gap-2 mt-2">
              <button onClick={() => startEditing(q)} className="bg-yellow-500 text-white cursor-pointer px-4 py-1 rounded">
                Edit
              </button>
              <button onClick={() => handleDeleteQuestion(q.id)} className="bg-red-500 cursor-pointer text-white px-4 py-1 rounded">
                Delete
              </button>
            </div>
          </div>
        )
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
        Back to MockTests
      </button>
    </div>
  );
};

export default Mockquestion;