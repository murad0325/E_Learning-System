export const mockCourses = [];

export const mockCategories = [
    { _id: '1', name: 'Development' },
    { _id: '2', name: 'Design' },
    { _id: '3', name: 'Business' },
    { _id: '4', name: 'Marketing' },
    { _id: '5', name: 'Data Science' }
];

export const mockLectures = [
    {
        _id: 'l1',
        title: 'Introduction to the Course',
        type: 'video',
        duration: 600, // 10 mins
        isPreview: true,
        fileUrl: '/sample-video.mp4'
    },
    {
        _id: 'l2',
        title: 'Setting up the Environment',
        type: 'video',
        duration: 1200, // 20 mins
        isPreview: false,
        fileUrl: '/sample-video-2.mp4'
    },
    {
        _id: 'l3',
        title: 'Course Resources',
        type: 'resource',
        duration: 0,
        isPreview: false,
        fileUrl: '/resources.pdf'
    }
];
