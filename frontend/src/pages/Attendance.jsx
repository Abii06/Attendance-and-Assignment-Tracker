import React, { useState, useEffect, useMemo } from 'react';
import { Calendar as CalendarIcon, Check, X, Search, ChevronRight } from 'lucide-react';
import api from '../api';

const Attendance = () => {
  const user = useMemo(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }, []);
  const isAdmin = user?.role === 'ADMIN';
  const isTeacher = user?.role === 'TEACHER';

  const today = new Date().toISOString().slice(0, 10);
  const [searchTerm, setSearchTerm] = useState('');
  const [students, setStudents] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [selectedDate, setSelectedDate] = useState(today);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      if (isTeacher) {
        try {
          const res = await api.get('/api/users/role/STUDENT');
          setStudents(
            res.data.map((student) => ({
              id: student.id,
              name: student.fullName || student.username,
              roll: student.username,
              status: null,
            }))
          );
        } catch (err) {
          setError('Unable to load students.');
        }
      } else if (isAdmin) {
        try {
          const res = await api.get('/api/attendance');
          setAttendanceRecords(res.data);
        } catch (err) {
          setError('Unable to load attendance records.');
        }
      } else if (user?.id) {
        try {
          const res = await api.get(`/api/attendance/student/${user.id}`);
          setAttendanceRecords(res.data);
        } catch (err) {
          setError('Unable to load attendance records.');
        }
      }
    };

    loadData();
  }, [isTeacher, isAdmin, user?.id]);

  const handleMark = (id, status) => {
    setStudents((current) =>
      current.map((student) => (student.id === id ? { ...student, status } : student))
    );
  };

  const handleSaveAttendance = async () => {
    setError('');
    setMessage('');

    const updates = students.filter((student) => student.status);
    if (!updates.length) {
      setError('Please mark attendance for at least one student.');
      return;
    }

    try {
      await api.post('/api/attendance/mark-all',
        updates.map((student) => ({
          studentId: student.id,
          date: selectedDate,
          status: student.status,
        }))
      );
      setMessage('Attendance saved successfully.');
      setStudents((current) => current.map((student) => ({ ...student, status: null })));
    } catch (err) {
      setError(err.response?.data || 'Unable to save attendance.');
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.roll.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col items-center">
      <div className="w-full flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <CalendarIcon className="text-primary-400" />
            {isTeacher ? 'Mark Attendance' : 'My Attendance'}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {isTeacher ? 'Select a class and mark students.' : 'Review your recent attendance records.'}
          </p>
        </div>

        {isTeacher && (
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="glass-input px-3 py-2 w-full sm:w-auto"
            />
            <div className="relative w-full sm:w-64 text-left">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search student..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="glass-input w-full pl-9 py-2 text-sm"
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-4 w-full">
          {error}
        </div>
      )}
      {message && (
        <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-lg mb-4 w-full">
          {message}
        </div>
      )}

      <div className="w-full glass-panel overflow-hidden">
        {isTeacher ? (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-surfaceLight/30">
                <th className="p-4 text-sm font-semibold text-slate-300">Roll No.</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Student Name</th>
                <th className="p-4 text-sm font-semibold text-slate-300 text-center">Action</th>
                <th className="p-4 text-sm font-semibold text-slate-300 text-center">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm font-mono text-slate-400">{student.roll}</td>
                  <td className="p-4 text-sm font-medium text-slate-200">{student.name}</td>
                  <td className="p-4 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleMark(student.id, 'PRESENT')}
                      className={`p-2 rounded-lg transition-all ${
                        student.status === 'PRESENT'
                          ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                          : 'bg-surfaceLight hover:bg-primary-500/20 text-slate-400 hover:text-primary-400'
                      }`}
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMark(student.id, 'ABSENT')}
                      className={`p-2 rounded-lg transition-all ${
                        student.status === 'ABSENT'
                          ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                          : 'bg-surfaceLight hover:bg-red-500/20 text-slate-400 hover:text-red-400'
                      }`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    {student.status === 'PRESENT' && (
                      <span className="text-xs font-bold text-primary-400 bg-primary-500/10 px-2 py-1 rounded">PRESENT</span>
                    )}
                    {student.status === 'ABSENT' && (
                      <span className="text-xs font-bold text-red-400 bg-red-500/10 px-2 py-1 rounded">ABSENT</span>
                    )}
                    {!student.status && <span className="text-xs text-slate-500">-</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 bg-surfaceLight/30">
                <th className="p-4 text-sm font-semibold text-slate-300">Date</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Student</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Course</th>
                <th className="p-4 text-sm font-semibold text-slate-300">Status</th>
                <th className="p-4 text-sm font-semibold text-slate-300"></th>
              </tr>
            </thead>
            <tbody>
              {attendanceRecords.map((record) => (
                <tr key={record.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 text-sm text-slate-300 font-medium">{record.date}</td>
                  <td className="p-4 text-sm text-slate-400">{record.student?.fullName || record.student?.username}</td>
                  <td className="p-4 text-sm text-slate-400 font-mono text-xs">{record.courseId}</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${record.status === 'PRESENT' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'}`}>
                      {record.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <ChevronRight className="w-4 h-4 text-slate-500 inline" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {isTeacher && (
        <div className="w-full flex justify-end mt-4">
          <button type="button" onClick={handleSaveAttendance} className="btn-primary">
            Save Attendance
          </button>
        </div>
      )}
    </div>
  );
};

export default Attendance;
