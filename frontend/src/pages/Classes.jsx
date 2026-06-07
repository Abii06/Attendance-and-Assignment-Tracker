import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, BookOpen, MoreVertical, LogIn } from 'lucide-react';
import api from '../api';

const Classes = () => {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const isAdmin = user?.role === 'ADMIN';
    const isTeacher = user?.role === 'TEACHER';

    const [courses, setCourses] = useState([]);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showJoinModal, setShowJoinModal] = useState(false);
    const [newCourse, setNewCourse] = useState({ name: '', section: '', subject: '', room: '', teacherId: '' });
    const [joinCode, setJoinCode] = useState('');
    const [loading, setLoading] = useState(true);
    const [teachers, setTeachers] = useState([]);

    useEffect(() => {
        loadCourses();
        if (isAdmin) loadTeachers();
    }, []);

    const loadCourses = async () => {
        try {
            const res = await api.get(`/api/courses/user/${user.id}`);
            setCourses(res.data);
        } catch (err) {
            console.error("Failed to load courses", err);
        } finally {
            setLoading(false);
        }
    };

    const loadTeachers = async () => {
        try {
            const res = await api.get('/api/users/role/TEACHER');
            setTeachers(res.data);
        } catch (err) {
            console.error("Failed to load teachers", err);
        }
    };

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        try {
            const targetTeacherId = isAdmin ? newCourse.teacherId : user.id;
            await api.post(`/api/courses/create?teacherId=${targetTeacherId}`, {
                name: newCourse.name,
                section: newCourse.section,
                description: newCourse.subject,
                room: newCourse.room,
                bannerColor: getRandomColor()
            });
            setShowCreateModal(false);
            setNewCourse({ name: '', section: '', subject: '', room: '', teacherId: '' });
            loadCourses();
        } catch (err) {
            alert("Failed to create course");
        }
    };

    const handleJoinCourse = async (e) => {
        e.preventDefault();
        try {
            await api.post(`/api/courses/join-by-code?joinCode=${joinCode}&studentId=${user.id}`);
            setShowJoinModal(false);
            setJoinCode('');
            loadCourses();
        } catch (err) {
            alert(err.response?.data || "Failed to join course. Make sure the code is correct.");
        }
    };

    const getRandomColor = () => {
        const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
        return colors[Math.floor(Math.random() * colors.length)];
    };

    if (loading) return <div className="flex justify-center items-center h-64"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary-500"></div></div>;

    return (
        <div className="max-w-7xl mx-auto w-full px-4">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-white">{isAdmin ? 'Institution Classes' : 'My Classes'}</h1>
                <div className="flex gap-4">
                    {(isTeacher || isAdmin) ? (
                        <button 
                            onClick={() => setShowCreateModal(true)}
                            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary-500/20"
                        >
                            <Plus size={20} /> Create Class
                        </button>
                    ) : (
                        <button 
                            onClick={() => setShowJoinModal(true)}
                            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-500 text-white px-4 py-2 rounded-lg transition-colors shadow-lg shadow-primary-500/20"
                        >
                            <Plus size={20} /> Join Class
                        </button>
                    )}
                </div>
            </div>

            {courses.length === 0 ? (
                <div className="text-center py-20 glass-panel">
                    <BookOpen size={64} className="mx-auto mb-4 text-slate-500 opacity-50" />
                    <h2 className="text-xl font-semibold text-slate-300">No classes found</h2>
                    <p className="text-slate-500 mt-2">
                        {isAdmin ? "Start by creating classes for your teachers." : (isTeacher ? "Create your first class to get started." : "Join a class using the code from your teacher.")}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {courses.map(course => (
                        <div 
                            key={course.id} 
                            onClick={() => navigate(`/classroom/${course.id}`)}
                            className="group relative bg-surface border border-white/10 rounded-xl overflow-hidden cursor-pointer hover:shadow-2xl hover:shadow-black/50 transition-all duration-300 hover:-translate-y-1"
                        >
                            {/* Banner */}
                            <div 
                                className="h-28 p-4 relative overflow-hidden" 
                                style={{ backgroundColor: course.bannerColor || '#3b82f6' }}
                            >
                                <div className="absolute top-0 right-0 p-2 text-white/50 group-hover:text-white transition-colors">
                                    <MoreVertical size={20} />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start">
                                        <h2 className="text-xl font-bold text-white truncate group-hover:underline">{course.name}</h2>
                                        {isTeacher && (
                                            <span className="text-[10px] bg-white/20 backdrop-blur-md text-white px-2 py-0.5 rounded border border-white/10 font-mono">
                                                Code: {course.joinCode}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-white/90 text-sm font-medium">{course.section}</p>
                                    <p className="text-white/80 text-xs mt-1">{course.teacher?.fullName}</p>
                                </div>
                                {/* Decorative circle */}
                                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:scale-125 transition-transform"></div>
                            </div>

                            {/* Content Placeholder for 'Stream' preview */}
                            <div className="p-4 min-h-[100px] flex flex-col justify-between">
                                <div className="flex items-center gap-3 text-slate-400">
                                    <div className="w-10 h-10 rounded-full bg-surfaceLight flex items-center justify-center text-primary-400">
                                        <Users size={20} />
                                    </div>
                                    <span className="text-sm font-medium">{course.students?.length || 0} students</span>
                                </div>
                                
                                <div className="mt-4 flex justify-end">
                                    <button className="p-2 text-slate-400 hover:text-primary-400 hover:bg-white/5 rounded-full transition-colors">
                                        <BookOpen size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-panel p-8 max-w-md w-full border border-primary-500/30">
                        <h2 className="text-2xl font-bold text-white mb-6">Create Class</h2>
                        <form onSubmit={handleCreateCourse} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Class name (required)</label>
                                <input 
                                    type="text" 
                                    required
                                    value={newCourse.name}
                                    onChange={e => setNewCourse({...newCourse, name: e.target.value})}
                                    className="glass-input w-full"
                                    placeholder="e.g. Computer Science"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Section</label>
                                <input 
                                    type="text" 
                                    value={newCourse.section}
                                    onChange={e => setNewCourse({...newCourse, section: e.target.value})}
                                    className="glass-input w-full"
                                    placeholder="e.g. A"
                                />
                            </div>
                            {isAdmin && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-400 mb-1">Assign Teacher</label>
                                    <select 
                                        required
                                        value={newCourse.teacherId}
                                        onChange={e => setNewCourse({...newCourse, teacherId: e.target.value})}
                                        className="glass-input w-full"
                                    >
                                        <option value="">Select a teacher</option>
                                        {teachers.map(t => (
                                            <option key={t.id} value={t.id}>{t.fullName}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Subject</label>
                                <input 
                                    type="text" 
                                    value={newCourse.subject}
                                    onChange={e => setNewCourse({...newCourse, subject: e.target.value})}
                                    className="glass-input w-full"
                                    placeholder="e.g. Programming"
                                />
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button 
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 py-2 px-4 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 py-2 px-4 rounded-lg bg-primary-600 text-white hover:bg-primary-500 transition-colors shadow-lg shadow-primary-500/20"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Join Modal */}
            {showJoinModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
                    <div className="glass-panel p-8 max-w-md w-full border border-primary-500/30">
                        <h2 className="text-2xl font-bold text-white mb-6">Join Class</h2>
                        <p className="text-slate-400 mb-6 text-sm">Ask your teacher for the class code, then enter it here.</p>
                        <form onSubmit={handleJoinCourse} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-400 mb-1">Class code</label>
                                <input 
                                    type="text" 
                                    required
                                    value={joinCode}
                                    onChange={e => setJoinCode(e.target.value)}
                                    className="glass-input w-full text-center text-xl tracking-widest uppercase"
                                    placeholder="ABCD-123"
                                />
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button 
                                    type="button"
                                    onClick={() => setShowJoinModal(false)}
                                    className="flex-1 py-2 px-4 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit"
                                    className="flex-1 py-2 px-4 rounded-lg bg-primary-600 text-white hover:bg-primary-500 transition-colors shadow-lg shadow-primary-500/20"
                                >
                                    Join
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classes;
