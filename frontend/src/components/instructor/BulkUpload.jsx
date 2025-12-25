import { useState, useRef } from 'react';
import { FiUpload, FiX, FiFile, FiVideo, FiTrash2, FiPlus } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const BulkUpload = ({ courseId, onSuccess }) => {
    const [files, setFiles] = useState([]);
    const [lectures, setLectures] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        const selectedFiles = Array.from(e.target.files);

        const newLectures = selectedFiles.map(file => ({
            title: file.name.replace(/\.[^/.]+$/, ""), // Remove extension
            description: '',
            type: file.type.startsWith('video/') ? 'video' : 'resource',
            file: file,
            isPreview: false
        }));

        setFiles(prev => [...prev, ...selectedFiles]);
        setLectures(prev => [...prev, ...newLectures]);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        const droppedFiles = Array.from(e.dataTransfer.files);

        const newLectures = droppedFiles.map(file => ({
            title: file.name.replace(/\.[^/.]+$/, ""),
            description: '',
            type: file.type.startsWith('video/') ? 'video' : 'resource',
            file: file,
            isPreview: false
        }));

        setFiles(prev => [...prev, ...droppedFiles]);
        setLectures(prev => [...prev, ...newLectures]);
    };

    const removeLecture = (index) => {
        setLectures(prev => prev.filter((_, i) => i !== index));
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const updateLecture = (index, field, value) => {
        setLectures(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const handleUpload = async () => {
        if (lectures.length === 0) {
            toast.error('Please select files to upload');
            return;
        }

        setUploading(true);
        setUploadProgress(0);

        try {
            const formData = new FormData();

            // Append files
            lectures.forEach((lecture, index) => {
                if (lecture.file) {
                    formData.append('files', lecture.file);
                }
            });

            // Append metadata as JSON string
            const lecturesData = lectures.map(({ file, ...rest }) => rest);
            formData.append('lectures', JSON.stringify(lecturesData));

            await api.post(`/lectures/bulk/${courseId}`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                onUploadProgress: (progressEvent) => {
                    const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                    setUploadProgress(percentCompleted);
                }
            });

            toast.success(`Successfully uploaded ${lectures.length} lectures`);
            setLectures([]);
            setFiles([]);
            if (onSuccess) onSuccess();
        } catch (error) {
            console.error('Bulk upload error:', error);
            toast.error(error.response?.data?.message || 'Failed to upload lectures');
        } finally {
            setUploading(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className="space-y-6">
            <div
                className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center hover:border-primary-500 transition-colors cursor-pointer bg-gray-50 dark:bg-gray-800/50"
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                />
                <FiUpload className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                    Drop files here or click to upload
                </h3>
                <p className="text-sm text-gray-500 mt-2">
                    Upload multiple videos or resources at once
                </p>
            </div>

            {lectures.length > 0 && (
                <div className="bg-white dark:bg-dark-card rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <h4 className="font-medium text-gray-900 dark:text-white">
                            Selected Files ({lectures.length})
                        </h4>
                        <button
                            onClick={() => { setLectures([]); setFiles([]); }}
                            className="text-sm text-red-600 hover:text-red-700"
                        >
                            Clear All
                        </button>
                    </div>
                    <div className="divide-y divide-gray-200 dark:divide-gray-700 max-h-[400px] overflow-y-auto">
                        {lectures.map((lecture, index) => (
                            <div key={index} className="p-4 flex items-start gap-4">
                                <div className="mt-1">
                                    {lecture.type === 'video' ? (
                                        <FiVideo className="text-blue-500" />
                                    ) : (
                                        <FiFile className="text-green-500" />
                                    )}
                                </div>
                                <div className="flex-1 space-y-3">
                                    <div className="flex gap-4">
                                        <div className="flex-1">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Title</label>
                                            <input
                                                type="text"
                                                value={lecture.title}
                                                onChange={(e) => updateLecture(index, 'title', e.target.value)}
                                                className="w-full px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            />
                                        </div>
                                        <div className="w-32">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                                            <select
                                                value={lecture.type}
                                                onChange={(e) => updateLecture(index, 'type', e.target.value)}
                                                className="w-full px-3 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                            >
                                                <option value="video">Video</option>
                                                <option value="resource">Resource</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <label className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                                            <input
                                                type="checkbox"
                                                checked={lecture.isPreview}
                                                onChange={(e) => updateLecture(index, 'isPreview', e.target.checked)}
                                                className="mr-2 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                                            />
                                            Free Preview
                                        </label>
                                        <span className="text-xs text-gray-400">
                                            {(lecture.file.size / (1024 * 1024)).toFixed(2)} MB
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => removeLecture(index)}
                                    className="text-gray-400 hover:text-red-500 transition-colors"
                                >
                                    <FiTrash2 />
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className="p-4 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                        {uploading ? (
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
                                    <span>Uploading...</span>
                                    <span>{uploadProgress}%</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
                                    <div
                                        className="bg-primary-600 h-2.5 rounded-full transition-all duration-300"
                                        style={{ width: `${uploadProgress}%` }}
                                    ></div>
                                </div>
                            </div>
                        ) : (
                            <button
                                onClick={handleUpload}
                                disabled={uploading}
                                className="w-full btn btn-primary py-2 flex items-center justify-center gap-2"
                            >
                                <FiUpload />
                                Upload {lectures.length} Lectures
                            </button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default BulkUpload;
