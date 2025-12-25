import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CourseForm from '../../components/instructor/CourseForm';
import api from '../../services/api';
import { toast } from 'react-toastify';

const CreateCourse = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (courseData, lectures) => {
        setLoading(true);
        try {
            // 1. Create Course
            // Note: courseData is a FormData object containing fields + thumbnail
            const courseResponse = await api.post('/courses', courseData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            const courseId = courseResponse.data.data._id;
            toast.success('Course created successfully!');

            // 2. Create Lectures (if any)
            if (lectures.length > 0) {
                const uploadPromises = lectures.map(async (lecture, index) => {
                    const lectureData = new FormData();
                    lectureData.append('course', courseId);
                    lectureData.append('title', lecture.title);
                    lectureData.append('type', lecture.type);
                    lectureData.append('order', index);
                    lectureData.append('isPreview', lecture.isPreview);
                    if (lecture.file) {
                        lectureData.append('file', lecture.file);
                    }

                    return api.post('/lectures', lectureData, {
                        headers: { 'Content-Type': 'multipart/form-data' }
                    });
                });

                await Promise.all(uploadPromises);
                toast.success('Lectures uploaded successfully!');
            }

            navigate('/instructor/dashboard');
        } catch (error) {
            console.error('Error creating course:', error);
            toast.error(error.response?.data?.message || 'Failed to create course');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">Create New Course</h1>
            <CourseForm onSubmit={handleSubmit} loading={loading} />
        </div>
    );
};

export default CreateCourse;
