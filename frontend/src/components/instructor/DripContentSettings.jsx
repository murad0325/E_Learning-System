import { useState, useEffect } from 'react';
import { FiCalendar, FiClock, FiLock, FiUnlock } from 'react-icons/fi';
import api from '../../services/api';
import { toast } from 'react-toastify';

const DripContentSettings = ({ courseId, lectures }) => {
    const [dripEnabled, setDripEnabled] = useState(false);
    const [scheduleType, setScheduleType] = useState('sequential');
    const [schedules, setSchedules] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDripSettings();
    }, [courseId]);

    const fetchDripSettings = async () => {
        try {
            const [courseRes, schedulesRes] = await Promise.all([
                api.get(`/courses/${courseId}`),
                api.get(`/drip/schedules/${courseId}`)
            ]);

            setDripEnabled(courseRes.data.data.dripContent?.enabled || false);
            setScheduleType(courseRes.data.data.dripContent?.scheduleType || 'sequential');

            // Convert schedules array to object keyed by lecture ID
            const schedulesMap = {};
            schedulesRes.data.data.forEach(schedule => {
                schedulesMap[schedule.lecture._id] = {
                    releaseType: schedule.releaseType,
                    releaseDate: schedule.releaseDate,
                    releaseDays: schedule.releaseDays
                };
            });
            setSchedules(schedulesMap);
        } catch (error) {
            console.error('Error fetching drip settings:', error);
            toast.error('Failed to load drip content settings');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleDrip = async (enabled) => {
        try {
            await api.put(`/drip/settings/${courseId}`, {
                enabled,
                scheduleType
            });
            setDripEnabled(enabled);
            toast.success(`Drip content ${enabled ? 'enabled' : 'disabled'}`);
        } catch (error) {
            toast.error('Failed to update drip settings');
        }
    };

    const handleScheduleTypeChange = async (type) => {
        try {
            await api.put(`/drip/settings/${courseId}`, {
                enabled: dripEnabled,
                scheduleType: type
            });
            setScheduleType(type);
            toast.success('Schedule type updated');
        } catch (error) {
            toast.error('Failed to update schedule type');
        }
    };

    const handleSetSchedule = async (lectureId, releaseType, value) => {
        try {
            const scheduleData = {
                releaseType,
                ...(releaseType === 'date' ? { releaseDate: value } : { releaseDays: parseInt(value) })
            };

            await api.post(`/drip/schedule/${lectureId}`, scheduleData);

            setSchedules({
                ...schedules,
                [lectureId]: scheduleData
            });

            toast.success('Lecture schedule updated');
        } catch (error) {
            toast.error('Failed to set lecture schedule');
        }
    };

    if (loading) {
        return <div className="p-4 text-center">Loading drip content settings...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Enable/Disable Toggle */}
            <div className="bg-white dark:bg-dark-card rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Drip Content</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Schedule when lectures become available to students
                        </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input
                            type="checkbox"
                            checked={dripEnabled}
                            onChange={(e) => handleToggleDrip(e.target.checked)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 dark:peer-focus:ring-primary-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary-600"></div>
                    </label>
                </div>

                {dripEnabled && (
                    <div className="space-y-4">
                        {/* Schedule Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Schedule Type
                            </label>
                            <div className="flex gap-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="sequential"
                                        checked={scheduleType === 'sequential'}
                                        onChange={(e) => handleScheduleTypeChange(e.target.value)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Days After Enrollment</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="date_based"
                                        checked={scheduleType === 'date_based'}
                                        onChange={(e) => handleScheduleTypeChange(e.target.value)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Specific Dates</span>
                                </label>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Lecture Schedules */}
            {dripEnabled && lectures && lectures.length > 0 && (
                <div className="bg-white dark:bg-dark-card rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                    <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-4">Lecture Release Schedule</h4>
                    <div className="space-y-3">
                        {lectures.map((lecture, index) => {
                            const schedule = schedules[lecture._id] || {};
                            const isScheduled = schedule.releaseType;

                            return (
                                <div key={lecture._id} className="flex items-center gap-4 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                                    <div className="flex-shrink-0">
                                        {isScheduled ? (
                                            <FiLock className="text-orange-500" size={20} />
                                        ) : (
                                            <FiUnlock className="text-green-500" size={20} />
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                            {index + 1}. {lecture.title}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {scheduleType === 'date_based' ? (
                                            <div className="flex items-center gap-2">
                                                <FiCalendar className="text-gray-400" />
                                                <input
                                                    type="date"
                                                    value={schedule.releaseDate ? new Date(schedule.releaseDate).toISOString().split('T')[0] : ''}
                                                    onChange={(e) => handleSetSchedule(lecture._id, 'date', e.target.value)}
                                                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex items-center gap-2">
                                                <FiClock className="text-gray-400" />
                                                <input
                                                    type="number"
                                                    min="0"
                                                    placeholder="Days"
                                                    value={schedule.releaseDays || ''}
                                                    onChange={(e) => handleSetSchedule(lecture._id, 'days_after_enrollment', e.target.value)}
                                                    className="w-20 px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                                                />
                                                <span className="text-sm text-gray-500">days</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                        💡 Tip: Leave blank for immediate availability. Set schedules to control when students can access each lecture.
                    </p>
                </div>
            )}
        </div>
    );
};

export default DripContentSettings;
