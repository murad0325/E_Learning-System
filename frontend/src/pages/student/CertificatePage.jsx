import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { FiDownload, FiArrowLeft, FiAward, FiCheckCircle } from 'react-icons/fi';
import html2canvas from 'html2canvas'; // Import html2canvas
import jsPDF from 'jspdf'; // Import jsPDF
import { toast } from 'react-toastify';

const CertificatePage = () => {
    const { courseId } = useParams();
    const navigate = useNavigate();
    const certificateRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [certificate, setCertificate] = useState(null);
    const [downloading, setDownloading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchOrIssueCertificate();
    }, [courseId]);

    const fetchOrIssueCertificate = async () => {
        try {
            setLoading(true);
            // 1. Try to get existing certificate
            try {
                const res = await api.get(`/certificate/${courseId}`);
                setCertificate(res.data.data);
                setLoading(false);
                return;
            } catch (err) {
                if (err.response && err.response.status !== 404) {
                    throw err; // Real error
                }
                // If 404, we try to issue
            }

            // 2. Issue new certificate
            const issueRes = await api.post('/certificate/issue', { courseId });
            setCertificate(issueRes.data.data);
            toast.success('Certificate successfully issued!');

        } catch (err) {
            console.error('Certificate Error:', err);
            setError(err.response?.data?.message || 'Failed to load certificate');
            if (err.response?.status === 400) {
                // Course not completed
                toast.error(err.response.data.message);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        if (!certificateRef.current) return;
        setDownloading(true);

        try {
            const canvas = await html2canvas(certificateRef.current, {
                scale: 2, // Higher resolution
                useCORS: true,
                logging: false,
                backgroundColor: '#ffffff'
            });

            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'landscape',
                unit: 'mm',
                format: 'a4'
            });

            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
            pdf.save(`Certificate-${certificate.certificateId}.pdf`);
            toast.success('Certificate downloaded!');

        } catch (err) {
            console.error('Download Error:', err);
            toast.error('Failed to generate PDF');
        } finally {
            setDownloading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen bg-gray-50 dark:bg-gray-900">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-screen bg-gray-50 dark:bg-gray-900 px-4">
                <div className="bg-white dark:bg-dark-card p-8 rounded-2xl shadow-lg max-w-md w-full text-center borderBorder-red-100">
                    <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                        <FiAward size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Unable to Issue Certificate</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
                    <button
                        onClick={() => navigate(`/course/${courseId}/learn`)}
                        className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 transition w-full"
                    >
                        Return to Course
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center">
            {/* Header Actions */}
            <div className="w-full max-w-5xl flex justify-between items-center mb-8">
                <button
                    onClick={() => navigate('/student/dashboard')}
                    className="flex items-center text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
                >
                    <FiArrowLeft className="mr-2" /> Back to Dashboard
                </button>
                <button
                    onClick={handleDownload}
                    disabled={downloading}
                    className="flex items-center bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-lg shadow-lg hover:shadow-xl transition disabled:opacity-50"
                >
                    {downloading ? (
                        <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></span>
                    ) : (
                        <FiDownload className="mr-2" />
                    )}
                    {downloading ? 'Generating PDF...' : 'Download Certificate'}
                </button>
            </div>

            {/* Certificate Preview Wrapper - Centered */}
            <div className="flex-1 w-full max-w-5xl flex justify-center items-center">
                {/* Certificate Container - Scalable */}
                <div className="relative shadow-2xl rounded-sm overflow-hidden bg-white text-gray-900 w-full aspect-[1.414/1]" style={{ maxWidth: '1000px' }}>

                    {/* The specific div to capture */}
                    <div
                        ref={certificateRef}
                        className="w-full h-full relative flex flex-col items-center justify-center bg-white p-12 border-[20px] border-double border-gray-200"
                        style={{
                            backgroundImage: 'radial-gradient(circle at 50% 50%, #fafafa 0%, #ffffff 100%)'
                        }}
                    >
                        {/* Decorative Corners */}
                        <div className="absolute top-0 left-0 w-32 h-32 border-t-8 border-l-8 border-primary-600 rounded-tl-sm m-4"></div>
                        <div className="absolute top-0 right-0 w-32 h-32 border-t-8 border-r-8 border-primary-600 rounded-tr-sm m-4"></div>
                        <div className="absolute bottom-0 left-0 w-32 h-32 border-b-8 border-l-8 border-primary-600 rounded-bl-sm m-4"></div>
                        <div className="absolute bottom-0 right-0 w-32 h-32 border-b-8 border-r-8 border-primary-600 rounded-br-sm m-4"></div>

                        {/* Content */}
                        <div className="text-center z-10 space-y-6 max-w-3xl">
                            {/* Logo/Icon */}
                            <div className="mx-auto w-24 h-24 bg-primary-50 rounded-full flex items-center justify-center mb-4 border-2 border-primary-100">
                                <FiAward className="w-12 h-12 text-primary-600" />
                            </div>

                            <h1 className="text-5xl font-serif font-bold text-gray-800 tracking-wide uppercase">
                                Certificate of Completion
                            </h1>

                            <div className="w-24 h-1 bg-primary-600 mx-auto rounded-full my-6"></div>

                            <p className="text-xl text-gray-600 italic">This is successfully presented to</p>

                            {/* Name */}
                            <h2 className="text-4xl font-bold text-primary-700 py-2 border-b-2 border-gray-100 inline-block px-12 font-serif">
                                {certificate?.user?.name || 'Student Name'}
                            </h2>

                            <p className="text-xl text-gray-600 mt-6">
                                For successfully completing the course
                            </p>

                            {/* Course Title */}
                            <h3 className="text-3xl font-bold text-gray-800 font-serif">
                                {certificate?.course?.title || 'Course Title'}
                            </h3>

                            <div className="flex justify-between items-end w-full max-w-3xl mx-auto mt-12 pt-8 px-12 border-t border-gray-200">
                                <div className="text-center">
                                    <p className="font-bold text-lg text-gray-800">{new Date(certificate?.completionDate || certificate?.issueDate).toLocaleDateString()}</p>
                                    <div className="w-40 h-0.5 bg-gray-400 mt-1 mb-2 mx-auto"></div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Date Completed</p>
                                </div>

                                <div className="text-center">
                                    <p className="font-bold text-lg text-gray-800">{new Date(certificate?.issueDate).toLocaleDateString()}</p>
                                    <div className="w-32 h-0.5 bg-gray-400 mt-1 mb-2 mx-auto"></div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Date Issued</p>
                                </div>

                                <div className="text-center">
                                    {/* Instructor Signature */}
                                    <p className="font-script text-2xl text-gray-800 italic relative top-2" style={{ fontFamily: 'cursive' }}>
                                        {certificate?.course?.instructor?.name || 'Instructor'}
                                    </p>
                                    <div className="w-48 h-0.5 bg-gray-400 mt-1 mb-2 mx-auto"></div>
                                    <p className="text-xs text-gray-500 uppercase tracking-wider">Instructor Signature</p>
                                </div>
                            </div>

                            <div className="mt-8 text-xs text-gray-400 font-mono">
                                Certificate ID: {certificate?.certificateId}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <p className="mt-8 text-gray-500 text-sm">
                This certificate verifies that the student has completed all required course materials.
            </p>
        </div>
    );
};

export default CertificatePage;
