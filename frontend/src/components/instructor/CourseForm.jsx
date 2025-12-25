import { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { FiUpload, FiPlus, FiTrash2, FiMove, FiVideo, FiFile } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const CourseForm = ({ initialData = null, initialLectures = [], quizzes = [], onSubmit, loading }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        price: '',
        level: 'beginner',
        category: '',
        thumbnail: null,
        requirements: [''],
        objectives: ['']
    });
    const [lectures, setLectures] = useState([]);
    const [categories, setCategories] = useState([]);
    const [thumbnailPreview, setThumbnailPreview] = useState(null);

    useEffect(() => {
        fetchCategories();
        if (initialData) {
            setFormData({
                title: initialData.title || '',
                description: initialData.description || '',
                price: initialData.price || '',
                level: initialData.level || 'beginner',
                category: initialData.category?._id || initialData.category || '',
                thumbnail: initialData.thumbnail || null,
                requirements: initialData.requirements?.length ? initialData.requirements : [''],
                objectives: initialData.objectives?.length ? initialData.objectives : ['']
            });
            setThumbnailPreview(initialData.thumbnail);
        }
        if (initialLectures.length > 0) {
            setLectures(initialLectures.map(l => ({
                ...l,
                tempId: l._id, // Use real ID as tempId for existing lectures
                file: null // Reset file input as we can't pre-fill it
            })));
        }
    }, [initialData, initialLectures]);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/courses/categories');
            setCategories(response.data.data);
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to load categories');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleArrayChange = (index, value, field) => {
        const newArray = [...formData[field]];
        newArray[index] = value;
        setFormData(prev => ({ ...prev, [field]: newArray }));
    };

    const addArrayItem = (field) => {
        setFormData(prev => ({ ...prev, [field]: [...prev[field], ''] }));
    };

    const removeArrayItem = (index, field) => {
        const newArray = formData[field].filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, [field]: newArray }));
    };

    const onDropThumbnail = (acceptedFiles) => {
        const file = acceptedFiles[0];
        setFormData(prev => ({ ...prev, thumbnail: file }));
        setThumbnailPreview(URL.createObjectURL(file));
    };

    const { getRootProps: getThumbnailRootProps, getInputProps: getThumbnailInputProps } = useDropzone({
        onDrop: onDropThumbnail,
        accept: { 'image/*': [] },
        multiple: false
    });

    const handleSubmit = (e) => {
        e.preventDefault();

        // Basic validation
        if (!formData.title || !formData.description || !formData.category) {
            toast.error('Please fill in all required fields');
            return;
        }

        // Validate lectures
        for (let i = 0; i < lectures.length; i++) {
            if (!lectures[i].title) {
                toast.error(`Please enter a title for Lecture ${i + 1}`);
                return;
            }
            // Only require file for new lectures (those with tempId)
            // For existing lectures (editing), file might be null if not changing
            if (lectures[i].type === 'quiz' && !lectures[i].quiz) {
                toast.error(`Please select a quiz for Lecture ${i + 1}`);
                return;
            }
            // Only require file for new non-quiz lectures
            if (lectures[i].type !== 'quiz' && lectures[i].tempId && !lectures[i].file && !initialData) {
                toast.error(`Please upload a file for Lecture ${i + 1}`);
                return;
            }
        }

        const data = new FormData();
        Object.keys(formData).forEach(key => {
            if (key === 'requirements') {
                formData[key].forEach(item => data.append('requirements[]', item));
            } else if (key === 'objectives') {
                // Map objectives to learningOutcomes
                formData[key].forEach(item => data.append('learningOutcomes[]', item));
            } else if (key === 'thumbnail' && formData[key] instanceof File) {
                data.append('thumbnail', formData[key]);
            } else if (key !== 'thumbnail') {
                data.append(key, formData[key]);
            }
        });

        onSubmit(data, lectures);
    };

    // Lecture Management
    const addLecture = () => {
        setLectures([...lectures, {
            title: '',
            type: 'video',
            file: null,
            quiz: '',
            isPreview: false,
            tempId: Date.now()
        }]);
    };

    const updateLecture = (index, field, value) => {
        const newLectures = [...lectures];
        newLectures[index][field] = value;
        setLectures(newLectures);
    };

    const removeLecture = (index) => {
        setLectures(lectures.filter((_, i) => i !== index));
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-8">
            {/* Basic Info */}
            <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Course Information</h3>

                <div className="grid grid-cols-1 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Title</label>
                        <input
                            type="text"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            className="input-field"
                            placeholder="e.g. Complete Web Development Bootcamp"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows="4"
                            className="input-field"
                            placeholder="Detailed description of your course..."
                        />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Price (৳ BDT)</label>
                            <input
                                type="number"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                className="input-field"
                                min="0"
                                step="0.01"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Level</label>
                            <select
                                name="level"
                                value={formData.level}
                                onChange={handleChange}
                                className="input-field"
                            >
                                <option value="beginner">Beginner</option>
                                <option value="intermediate">Intermediate</option>
                                <option value="advanced">Advanced</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                className="input-field"
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Thumbnail Upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course Thumbnail</label>
                        <div {...getThumbnailRootProps()} className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center cursor-pointer hover:border-primary-500 transition-colors">
                            <input {...getThumbnailInputProps()} />
                            {thumbnailPreview ? (
                                <div className="relative h-48 w-full max-w-md mx-auto">
                                    <img src={thumbnailPreview} alt="Preview" className="h-full w-full object-cover rounded-lg" />
                                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                                        <p className="text-white font-medium">Click to change</p>
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    <FiUpload className="mx-auto h-12 w-12 text-gray-400" />
                                    <p className="text-gray-500 dark:text-gray-400">Drag & drop an image here, or click to select</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Requirements & Objectives */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Requirements</h3>
                        <button type="button" onClick={() => addArrayItem('requirements')} className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                            <FiPlus className="mr-1" /> Add
                        </button>
                    </div>
                    <div className="space-y-3">
                        {formData.requirements.map((req, index) => (
                            <div key={index} className="flex gap-2">
                                <input
                                    type="text"
                                    value={req}
                                    onChange={(e) => handleArrayChange(index, e.target.value, 'requirements')}
                                    className="input-field"
                                    placeholder="e.g. Basic JavaScript knowledge"
                                />
                                <button type="button" onClick={() => removeArrayItem(index, 'requirements')} className="text-red-500 hover:text-red-700 p-2">
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">What will students learn?</h3>
                        <button type="button" onClick={() => addArrayItem('objectives')} className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center">
                            <FiPlus className="mr-1" /> Add
                        </button>
                    </div>
                    <div className="space-y-3">
                        {formData.objectives.map((obj, index) => (
                            <div key={index} className="flex gap-2">
                                <input
                                    type="text"
                                    value={obj}
                                    onChange={(e) => handleArrayChange(index, e.target.value, 'objectives')}
                                    className="input-field"
                                    placeholder="e.g. Build full-stack applications"
                                />
                                <button type="button" onClick={() => removeArrayItem(index, 'objectives')} className="text-red-500 hover:text-red-700 p-2">
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Lectures Section */}
            <div>
                <div className="bg-white dark:bg-dark-card p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Course Content</h3>
                        <button type="button" onClick={addLecture} className="btn btn-secondary flex items-center">
                            <FiPlus className="mr-2" /> Add Lecture
                        </button>
                    </div>

                    <div className="space-y-4">
                        {lectures.map((lecture, index) => (
                            <div key={lecture.tempId} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-800">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center">
                                        <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 w-8 h-8 rounded-full flex items-center justify-center font-medium mr-3">
                                            {index + 1}
                                        </span>
                                        <h4 className="font-medium text-gray-900 dark:text-white">Lecture {index + 1}</h4>
                                    </div>
                                    <button type="button" onClick={() => removeLecture(index)} className="text-red-500 hover:text-red-700">
                                        <FiTrash2 />
                                    </button>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
                                        <input
                                            type="text"
                                            value={lecture.title}
                                            onChange={(e) => updateLecture(index, 'title', e.target.value)}
                                            className="input-field"
                                            placeholder="Lecture title"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Type</label>
                                        <select
                                            value={lecture.type}
                                            onChange={(e) => updateLecture(index, 'type', e.target.value)}
                                            className="input-field"
                                        >
                                            <option value="video">Video</option>
                                            <option value="pdf">PDF Document</option>
                                            <option value="quiz">Quiz</option>
                                            <option value="resource">Resource (File)</option>
                                        </select>
                                    </div>
                                </div>

                                {
                                    lecture.type === 'quiz' ? (
                                        <div className="mt-4">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Quiz</label>
                                            <select
                                                value={lecture.quiz || ''}
                                                onChange={(e) => updateLecture(index, 'quiz', e.target.value)}
                                                className="input-field"
                                            >
                                                <option value="">Select a Quiz</option>
                                                {quizzes.map(q => (
                                                    <option key={q._id} value={q._id}>{q.title}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        <div className="mt-4">
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content File</label>
                                            <input
                                                type="file"
                                                onChange={(e) => updateLecture(index, 'file', e.target.files[0])}
                                                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                                                accept={
                                                    lecture.type === 'video' ? 'video/*' :
                                                        lecture.type === 'pdf' ? '.pdf' :
                                                            '.pdf,.doc,.docx,.zip'
                                                }
                                            />
                                        </div>
                                    )
                                }

                                < div className="mt-4 flex items-center" >
                                    <input
                                        type="checkbox"
                                        checked={lecture.isPreview}
                                        onChange={(e) => updateLecture(index, 'isPreview', e.target.checked)}
                                        className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                                    />
                                    <label className="ml-2 block text-sm text-gray-900 dark:text-gray-300">
                                        Free Preview
                                    </label>
                                </div>
                            </div>
                        ))}
                        {lectures.length === 0 && (
                            <div className="text-center py-8 text-gray-500 dark:text-gray-400 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg">
                                No lectures added yet. Click "Add Lecture" to start building your curriculum.
                            </div>
                        )}
                    </div>
                </div>
            </div >

            <div className="flex justify-end space-x-4 sticky bottom-0 bg-white dark:bg-dark-bg p-4 border-t border-gray-100 dark:border-gray-800 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 z-10">
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.history.back()}
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={loading}
                    className="btn btn-primary"
                >
                    {loading ? 'Saving...' : (initialData ? 'Update Course' : 'Create Course')}
                </button>
            </div>
        </form >
    );
};

export default CourseForm;
