import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    MessageSquare, BookOpen, Users, Send, FileText, 
    MoreVertical, Calendar, Clock, Download, Upload, X, Plus
} from 'lucide-react';
import api from '../api';

const Classroom = () => {
    const { id: courseId } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const isTeacher = user?.role === 'TEACHER';

    const [course, setCourse] = useState(null);
    const [activeTab, setActiveTab] = useState('stream');
    const [announcements, setAnnouncements] = useState([]);
    const [assignments, setAssignments] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [newAnnouncement, setNewAnnouncement] = useState('');
    const [loading, setLoading] = useState(true);
    
    // For creating assignment in Classwork tab
    const [showCreateAssignment, setShowCreateAssignment] = useState(false);
    const [assignForm, setAssignForm] = useState({ title: '', description: '', deadline: '' });

    useEffect(() => {
        loadCourseData();
    }, [courseId]);

    const loadCourseData = async () => {
        try {
            setLoading(true);
            const courseRes = await api.get(`/api/courses/${courseId}`);
            setCourse(courseRes.data);

            const annRes = await api.get(`/api/announcements/course/${courseId}`);
            setAnnouncements(annRes.data);

            const assignRes = await api.get(`/api/assignments/course/${courseId}`);
            setAssignments(assignRes.data);

            if (isTeacher) {
                const attRes = await api.get(`/api/attendance/course/${courseId}?date=${selectedDate}`);
                setAttendance(attRes.data);
            } else {
                const attRes = await api.get(`/api/attendance/student/${user.id}`);
                setAttendance(attRes.data.filter(a => a.courseId === courseId));
            }
        } catch (err) {
            console.error("Failed to load classroom data", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab === 'attendance') {
            loadCourseData();
        }
    }, [selectedDate, activeTab]);

    const handlePostAnnouncement = async (e) => {
        e.preventDefault();
        if (!newAnnouncement.trim()) return;
        try {
            await api.post(`/api/announcements/create?authorId=${user.id}`, {
                content: newAnnouncement,
                courseId: courseId
            });
            setNewAnnouncement('');
            loadCourseData();
        } catch (err) {
            alert("Failed to post announcement");
        }
    };

    const handleCreateAssignment = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/api/assignments/create?teacherId=${user.id}`, {
                ...assignForm,
                course: course.name,
                courseId: courseId
            });
            setShowCreateAssignment(false);
            setAssignForm({ title: '', description: '', deadline: '' });
            loadCourseData();
        } catch (err) {
            alert("Failed to create assignment");
        }
    };

    const handleMarkAttendance = async (studentId, status) => {
        try {
            await api.post('/api/attendance/mark', {
                studentId,
                courseId,
                date: selectedDate,
                status
            });
            loadCourseData();
        } catch (err) {
            alert("Failed to mark attendance");
        }
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div></div>;
    if (!course) return <div className="text-center py-20 text-white">Course not found</div>;

    return (
        <div className="max-w-5xl mx-auto w-full px-4 flex flex-col min-h-screen pb-12">
            {/* Course Header */}
            <div 
                className="relative h-64 rounded-xl overflow-hidden mb-6 shadow-2xl flex flex-col justify-end p-8"
                style={{ backgroundColor: course.bannerColor || '#3b82f6' }}
            >
                <div className="absolute top-0 right-0 p-4">
                    <button className="p-2 text-white/50 hover:text-white transition-colors">
                        <MoreVertical size={24} />
                    </button>
                </div>
                <div className="relative z-10 flex justify-between items-end w-full">
                    <div>
                        <h1 className="text-4xl font-bold text-white mb-2">{course.name}</h1>
                        <p className="text-white/90 text-xl font-medium">{course.section}</p>
                        {course.room && <p className="text-white/80 text-sm mt-1">Room: {course.room}</p>}
                    </div>
                    {isTeacher && (
                        <div className="glass-panel bg-white/10 backdrop-blur-md p-4 flex flex-col items-center">
                            <span className="text-[10px] uppercase font-bold text-white/60 mb-1">Class Code</span>
                            <span className="text-2xl font-mono font-bold text-white tracking-widest">{course.joinCode}</span>
                        </div>
                    )}
                </div>
                {/* Decorative Pattern */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl"></div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex border-b border-white/10 mb-8 sticky top-0 bg-background/80 backdrop-blur-md z-40">
                <button 
                    onClick={() => setActiveTab('stream')}
                    className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'stream' ? 'text-primary-400 border-primary-400' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                    Stream
                </button>
                <button 
                    onClick={() => setActiveTab('classwork')}
                    className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'classwork' ? 'text-primary-400 border-primary-400' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                    Classwork
                </button>
                <button 
                    onClick={() => setActiveTab('people')}
                    className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'people' ? 'text-primary-400 border-primary-400' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                    People
                </button>
                <button 
                    onClick={() => setActiveTab('attendance')}
                    className={`px-8 py-4 text-sm font-bold transition-all border-b-2 ${activeTab === 'attendance' ? 'text-primary-400 border-primary-400' : 'text-slate-400 border-transparent hover:text-slate-200'}`}
                >
                    Attendance
                </button>
            </div>

            {/* Tab Content */}
            <div className="flex-grow">
                {activeTab === 'stream' && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {/* Left Sidebar: Upcoming Work */}
                        <div className="md:col-span-1 hidden md:block">
                            <div className="glass-panel p-4 sticky top-24">
                                <h3 className="text-sm font-bold text-slate-200 mb-4">Upcoming</h3>
                                <div className="space-y-4">
                                    {assignments.length > 0 ? (
                                        assignments.slice(0, 3).map(a => (
                                            <div key={a.id} className="text-xs">
                                                <p className="text-slate-400">Due {a.deadline}</p>
                                                <p className="text-primary-400 font-medium truncate mt-1">{a.title}</p>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-xs text-slate-500">Woohoo, no work due soon!</p>
                                    )}
                                </div>
                                <button 
                                    onClick={() => setActiveTab('classwork')}
                                    className="mt-6 text-xs font-bold text-primary-400 hover:underline"
                                >
                                    View all
                                </button>
                            </div>
                        </div>

                        {/* Main Feed */}
                        <div className="md:col-span-3 space-y-6">
                            {/* Announcement Input */}
                            <div className="glass-panel p-6">
                                {isTeacher ? (
                                    <form onSubmit={handlePostAnnouncement}>
                                        <div className="flex items-start gap-4">
                                            <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white shrink-0">
                                                {user.fullName?.[0]}
                                            </div>
                                            <div className="flex-grow">
                                                <textarea 
                                                    value={newAnnouncement}
                                                    onChange={e => setNewAnnouncement(e.target.value)}
                                                    className="w-full bg-surfaceLight/30 border border-white/5 rounded-xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all resize-none min-h-[100px]"
                                                    placeholder="Announce something to your class"
                                                ></textarea>
                                                <div className="flex justify-end mt-4">
                                                    <button 
                                                        type="submit"
                                                        disabled={!newAnnouncement.trim()}
                                                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 disabled:opacity-50 disabled:hover:bg-primary-600 text-white px-6 py-2 rounded-lg font-bold transition-all"
                                                    >
                                                        Post <Send size={16} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex items-center gap-4 text-slate-400">
                                        <div className="w-10 h-10 rounded-full bg-surfaceLight flex items-center justify-center">
                                            {user.fullName?.[0]}
                                        </div>
                                        <p className="text-sm">Share something with your class...</p>
                                    </div>
                                )}
                            </div>

                            {/* Stream Items */}
                            <div className="space-y-4">
                                {announcements.map(ann => (
                                    <div key={ann.id} className="glass-panel p-6 hover:border-white/20 transition-all group">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                                    {ann.author?.fullName?.[0]}
                                                </div>
                                                <div>
                                                    <h4 className="text-sm font-bold text-slate-200">{ann.author?.fullName}</h4>
                                                    <p className="text-xs text-slate-500">{new Date(ann.createdAt).toLocaleString()}</p>
                                                </div>
                                            </div>
                                            <button className="text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <MoreVertical size={16} />
                                            </button>
                                        </div>
                                        <p className="text-sm text-slate-300 whitespace-pre-wrap leading-relaxed">{ann.content}</p>
                                    </div>
                                ))}

                                {assignments.map(assign => (
                                    <div key={assign.id} onClick={() => navigate('/assignments')} className="glass-panel p-6 flex items-center gap-4 cursor-pointer hover:bg-white/5 transition-all border-l-4 border-l-primary-500">
                                        <div className="w-12 h-12 rounded-full bg-primary-500/20 flex items-center justify-center text-primary-400">
                                            <FileText size={24} />
                                        </div>
                                        <div className="flex-grow">
                                            <p className="text-xs text-slate-400">Assignment posted</p>
                                            <h4 className="text-sm font-bold text-white">{assign.title}</h4>
                                            <p className="text-xs text-slate-500 mt-1">Due {assign.deadline}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'classwork' && (
                    <div className="space-y-6">
                        {isTeacher && (
                            <div className="flex justify-end">
                                <button 
                                    onClick={() => setShowCreateAssignment(true)}
                                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-6 py-2 rounded-full font-bold transition-all shadow-lg shadow-primary-500/20"
                                >
                                    <Plus size={20} /> Create
                                </button>
                            </div>
                        )}

                        <div className="space-y-4">
                            {assignments.length > 0 ? (
                                assignments.map(a => (
                                    <div 
                                        key={a.id} 
                                        className="group glass-panel p-4 flex items-center gap-4 hover:bg-white/5 transition-all cursor-pointer"
                                        onClick={() => navigate('/assignments')}
                                    >
                                        <div className="w-10 h-10 rounded-full bg-primary-500/10 flex items-center justify-center text-primary-400">
                                            <FileText size={20} />
                                        </div>
                                        <div className="flex-grow">
                                            <h4 className="text-sm font-bold text-slate-200 group-hover:text-primary-400 transition-colors">{a.title}</h4>
                                            <p className="text-xs text-slate-500 mt-1">Posted {a.deadline}</p>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-[10px] uppercase font-bold text-slate-500 mb-1">Due</p>
                                            <p className="text-xs font-medium text-slate-300">{a.deadline}</p>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-20 text-slate-500 italic">No assignments yet.</div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'people' && (
                    <div className="space-y-12">
                        {/* Teachers */}
                        <section>
                            <div className="flex items-center justify-between border-b border-primary-500/50 pb-4 mb-6">
                                <h2 className="text-2xl font-bold text-primary-400">Teachers</h2>
                            </div>
                            <div className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-all">
                                <div className="w-10 h-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-bold text-lg">
                                    {course.teacher?.fullName?.[0]}
                                </div>
                                <span className="font-bold text-slate-200">{course.teacher?.fullName}</span>
                            </div>
                        </section>

                        {/* Students */}
                        <section>
                            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
                                <h2 className="text-2xl font-bold text-slate-200">Students</h2>
                                <span className="text-sm text-slate-500 font-bold">{course.students?.length || 0} students</span>
                            </div>
                            <div className="space-y-2">
                                {course.students?.length > 0 ? (
                                    course.students.map(s => (
                                        <div key={s.id} className="flex items-center gap-4 p-4 hover:bg-white/5 rounded-xl transition-all">
                                            <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                                {s.fullName?.[0]}
                                            </div>
                                            <span className="font-medium text-slate-300">{s.fullName}</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10 text-slate-500 italic">No students enrolled yet.</div>
                                )}
                            </div>
                        </section>
                    </div>
                )}

                {activeTab === 'attendance' && (
                    <div className="space-y-8">
                        {isTeacher ? (
                            <div className="glass-panel p-8">
                                <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                    <h2 className="text-2xl font-bold text-white">Mark Attendance</h2>
                                    <div className="flex items-center gap-3 bg-surfaceLight/50 p-2 rounded-xl border border-white/5">
                                        <Calendar size={18} className="text-primary-400" />
                                        <input 
                                            type="date" 
                                            value={selectedDate}
                                            onChange={e => setSelectedDate(e.target.value)}
                                            className="bg-transparent text-white text-sm focus:outline-none"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    {course.students?.map(student => {
                                        const record = attendance.find(r => r.student?.id === student.id);
                                        return (
                                            <div key={student.id} className="flex items-center justify-between p-4 bg-surfaceLight/20 rounded-xl border border-white/5 hover:bg-surfaceLight/30 transition-all">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-white font-bold">
                                                        {student.fullName?.[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-200">{student.fullName}</p>
                                                        <p className="text-xs text-slate-500">{student.username}</p>
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <button 
                                                        onClick={() => handleMarkAttendance(student.id, 'PRESENT')}
                                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${record?.status === 'PRESENT' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                                                    >
                                                        Present
                                                    </button>
                                                    <button 
                                                        onClick={() => handleMarkAttendance(student.id, 'ABSENT')}
                                                        className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${record?.status === 'ABSENT' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/20' : 'bg-white/5 text-slate-400 hover:bg-white/10'}`}
                                                    >
                                                        Absent
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="glass-panel p-8">
                                <h2 className="text-2xl font-bold text-white mb-8">My Attendance History</h2>
                                {attendance.length > 0 ? (
                                    <div className="space-y-3">
                                        {attendance.sort((a,b) => new Date(b.date) - new Date(a.date)).map(record => (
                                            <div key={record.id} className="flex items-center justify-between p-4 bg-surfaceLight/20 rounded-xl border border-white/5">
                                                <div className="flex items-center gap-4">
                                                    <div className={`w-2 h-2 rounded-full ${record.status === 'PRESENT' ? 'bg-emerald-500 shadow-lg shadow-emerald-500/50' : 'bg-rose-500 shadow-lg shadow-rose-500/50'}`}></div>
                                                    <span className="text-sm font-medium text-slate-200">{new Date(record.date).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                                </div>
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${record.status === 'PRESENT' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                                                    {record.status}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-20 text-slate-500 italic">No attendance records found for this course.</div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Create Assignment Modal */}
            {showCreateAssignment && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-panel p-8 max-w-2xl w-full border border-primary-500/30">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-2xl font-bold text-white">Create Assignment</h2>
                            <button onClick={() => setShowCreateAssignment(false)} className="text-slate-400 hover:text-white transition-colors">
                                <X size={24} />
                            </button>
                        </div>
                        <form onSubmit={handleCreateAssignment} className="space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-400 mb-2">Title</label>
                                <input 
                                    type="text" 
                                    required
                                    value={assignForm.title}
                                    onChange={e => setAssignForm({...assignForm, title: e.target.value})}
                                    className="glass-input w-full"
                                    placeholder="e.g. Essay on AI"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-400 mb-2">Instructions</label>
                                <textarea 
                                    value={assignForm.description}
                                    onChange={e => setAssignForm({...assignForm, description: e.target.value})}
                                    className="w-full bg-surfaceLight/30 border border-white/5 rounded-xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary-500 transition-all resize-none min-h-[150px]"
                                    placeholder="Give some details about the assignment"
                                ></textarea>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-slate-400 mb-2">Due Date</label>
                                    <input 
                                        type="date" 
                                        required
                                        value={assignForm.deadline}
                                        onChange={e => setAssignForm({...assignForm, deadline: e.target.value})}
                                        className="glass-input w-full"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button 
                                    type="button"
                                    onClick={() => setShowCreateAssignment(false)}
                                    className="flex-1 py-3 px-4 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 transition-colors font-bold"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 py-3 px-4 rounded-lg bg-primary-600 text-white hover:bg-primary-500 transition-colors shadow-lg shadow-primary-500/20 font-bold"
                                >
                                    Assign
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classroom;
