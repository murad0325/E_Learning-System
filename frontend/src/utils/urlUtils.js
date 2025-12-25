export const getFileUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;

    // Remove leading slash if present to avoid double slashes
    const cleanPath = path.startsWith('/') ? path.slice(1) : path;

    // Use environment variable or default to localhost:5000
    const BASE_URL = 'http://localhost:5000';

    return `${BASE_URL}/${cleanPath.replace(/\\/g, '/')}`;
};
