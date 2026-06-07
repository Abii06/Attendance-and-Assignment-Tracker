import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { Users, FileText, CheckCircle, Clock } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
  const user = useMemo(() => {
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }, []);
  const isTeacher = user?.role === 'TEACHER';
  const isAdminUser = user?.role === 'ADMIN';

  const [assignments, setAssignments] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [stats, setStats] = useState({});
  const [upcomingAssignments, setUpcomingAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [userForm, setUserForm] = useState({ username: '', email: '', role: 'TEACHER' });
  const [userMessage, setUserMessage] = useState('');
  const [userError, setUserError] = useState('');
  const [adminUsersInfo, setAdminUsersInfo] = useState({ studentsList: [], teachersList: [] });

  const navigate = useNavigate();

  useEffect(() => {
    const loadDashboard = async () => {
      if (!user) return;
      try {
        if (isAdminUser) {
          const adminRes = await api.get('/api/users/dashboard');
          const data = adminRes.data;
          setStats({
            primaryTitle: 'Total Students',
            primaryValue: data.totalStudents,
            secondaryTitle: 'Total Teachers',
            secondaryValue: data.totalTeachers,
            tertiaryTitle: 'Overall Attendance',
            tertiaryValue: `${data.attendancePercent}%`,
            quaternaryTitle: 'Total Users',
            quaternaryValue: data.totalStudents + data.totalTeachers,
          });
          setAdminUsersInfo({
              studentsList: data.studentsList || [],
              teachersList: data.teachersList || []
          });
          setChartData([
            { name: 'Students', value: data.totalStudents, color: '#3b82f6' },
            { name: 'Teachers', value: data.totalTeachers, color: '#10b981' }
          ]);
        } else if (isTeacher) {
          const assignmentRes = await api.get(`/api/assignments/teacher/${user.id}`);
          const teacherAssignments = assignmentRes.data;
          setAssignments(teacherAssignments);

          const upcoming = teacherAssignments
            .filter((assignment) => {
              const deadline = assignment.deadline ? new Date(assignment.deadline) : null;
              return deadline ? deadline >= new Date() : false;
            })
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 3);
          setUpcomingAssignments(upcoming);

          const submissionCounts = await Promise.all(
            teacherAssignments.map(async (assignment) => {
              const submissionRes = await api.get(`/api/submissions/assignment/${assignment.id}`);
              return submissionRes.data.length;
            })
          );
          const totalSubmissions = submissionCounts.reduce((sum, count) => sum + count, 0);

          setStats({
            primaryTitle: 'Assignments Created',
            primaryValue: teacherAssignments.length,
            secondaryTitle: 'Active Assignments',
            secondaryValue: upcoming.length,
            tertiaryTitle: 'Submissions Received',
            tertiaryValue: totalSubmissions,
            quaternaryTitle: 'Upcoming Deadlines',
            quaternaryValue: upcoming.length,
          });

          setChartData(
            teacherAssignments.slice(0, 7).map((assignment, index) => ({
              name: assignment.title.length > 12 ? assignment.title.slice(0, 12) + '...' : assignment.title,
              assignments: 1,
              submissions: submissionCounts[index] || 0,
            }))
          );
        } else {
          const [assignmentRes, attendanceRes] = await Promise.all([
            api.get('/api/assignments'),
            api.get(`/api/attendance/student/${user.id}`),
          ]);

          const studentAssignments = assignmentRes.data;
          setAssignments(studentAssignments);
          setAttendanceRecords(attendanceRes.data);

          const presentCount = attendanceRes.data.filter((record) => record.status === 'PRESENT').length;
          const absentCount = attendanceRes.data.filter((record) => record.status === 'ABSENT').length;
          const totalCount = presentCount + absentCount;
          const attendancePercent = totalCount ? Math.round((presentCount / totalCount) * 100) : 0;

          const upcoming = studentAssignments
            .filter((assignment) => {
              const deadline = assignment.deadline ? new Date(assignment.deadline) : null;
              return deadline ? deadline >= new Date() : false;
            })
            .sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
            .slice(0, 3);
          setUpcomingAssignments(upcoming);

          const completedAssignments = Math.max(0, studentAssignments.length - upcoming.length);

          setStats({
            primaryTitle: 'Attendance %',
            primaryValue: `${attendancePercent}%`,
            secondaryTitle: 'Upcoming Assignments',
            secondaryValue: upcoming.length,
            tertiaryTitle: 'Total Assignments',
            tertiaryValue: studentAssignments.length,
            quaternaryTitle: 'Completed Tasks',
            quaternaryValue: completedAssignments,
          });

          setChartData([
            { name: 'Present', value: presentCount, color: '#3b82f6' },
            { name: 'Absent', value: absentCount, color: '#ef4444' },
          ]);
        }
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [isTeacher, user?.id]);

  if (!user) {
    return null;
  }

  const handleUserFormChange = (e) => {
    setUserForm({ ...userForm, [e.target.name]: e.target.value });
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setUserError('');
    setUserMessage('');
    try {
      await api.post('/api/users/add-user', userForm);
      setUserMessage(`${userForm.role} created successfully with default password (${userForm.role === 'TEACHER' ? 'Teacher123' : 'Student123'})`);
      setUserForm({ username: '', email: '', role: 'TEACHER' });
      // reload dashboard data for admin
      const adminRes = await api.get('/api/users/dashboard');
      const data = adminRes.data;
      setStats({
        primaryTitle: 'Total Students',
        primaryValue: data.totalStudents,
        secondaryTitle: 'Total Teachers',
        secondaryValue: data.totalTeachers,
        tertiaryTitle: 'Overall Attendance',
        tertiaryValue: `${data.attendancePercent}%`,
        quaternaryTitle: 'Total Users',
        quaternaryValue: data.totalStudents + data.totalTeachers,
      });
      setAdminUsersInfo({
          studentsList: data.studentsList || [],
          teachersList: data.teachersList || []
      });
      setChartData([
        { name: 'Students', value: data.totalStudents, color: '#3b82f6' },
        { name: 'Teachers', value: data.totalTeachers, color: '#10b981' }
      ]);
    } catch (err) {
      setUserError(err.response?.data || 'Failed to create user');
    }
  };

  const title = isAdminUser ? 'Admin Dashboard' : (isTeacher ? 'Teacher Dashboard' : 'Student Dashboard');
  const subtitle = isAdminUser
    ? 'System Overview and User Management'
    : (isTeacher
      ? 'Manage your assignments and review student submissions.'
      : 'Track your attendance and upcoming coursework.');

  const chartTitle = isAdminUser ? 'User Demographics' : (isTeacher ? 'Recent Assignment Submissions' : 'Attendance Breakdown');

  return (
    <div className="flex-grow flex flex-col space-y-6 max-w-7xl mx-auto w-full">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300">
            {title}
          </h1>
          <p className="text-slate-400 mt-1">{subtitle}</p>
        </div>
        {!isAdminUser && (
          <button
            className="btn-primary py-2 px-4"
            onClick={() => navigate('/assignments')}
          >
            View All Assignments
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={<Users className="w-6 h-6 text-primary-400" />} title={stats.primaryTitle} value={stats.primaryValue} />
        <StatCard icon={<FileText className="w-6 h-6 text-amber-400" />} title={stats.secondaryTitle} value={stats.secondaryValue} />
        <StatCard icon={<CheckCircle className="w-6 h-6 text-emerald-400" />} title={stats.tertiaryTitle} value={stats.tertiaryValue} />
        <StatCard icon={<Clock className="w-6 h-6 text-rose-400" />} title={stats.quaternaryTitle} value={stats.quaternaryValue} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="glass-panel p-6 lg:col-span-2 flex flex-col min-h-[350px]">
          <h3 className="text-lg font-semibold mb-4 text-slate-200">{chartTitle}</h3>
          <div className="flex-grow w-full">
            <ResponsiveContainer width="100%" height="100%">
              {isAdminUser ? (
                <PieChart>
                  <Pie data={chartData} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                </PieChart>
              ) : isTeacher ? (
                <BarChart data={chartData}> 
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis dataKey="name" stroke="#94a3b8" axisLine={false} tickLine={false} />
                  <YAxis stroke="#94a3b8" axisLine={false} tickLine={false} />
                  <Tooltip 
                    cursor={{ fill: '#1e293b' }} 
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }}
                  />
                  <Bar dataKey="submissions" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Submissions" />
                </BarChart>
              ) : (
                <PieChart>
                  <Pie data={chartData} innerRadius={80} outerRadius={110} paddingAngle={5} dataKey="value">
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px' }} />
                </PieChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {isAdminUser ? (
          <div className="glass-panel p-6 flex flex-col">
            <h3 className="text-lg font-semibold mb-4 text-slate-200">Add New User</h3>
            {userMessage && <div className="mb-4 bg-emerald-500/10 border border-emerald-500/50 text-emerald-300 px-3 py-2 rounded-lg text-sm">{userMessage}</div>}
            {userError && <div className="mb-4 bg-red-500/10 border border-red-500/50 text-red-400 px-3 py-2 rounded-lg text-sm">{userError}</div>}
            
            <form onSubmit={handleAddUser} className="space-y-4 flex flex-col flex-grow">
              <div>
                <label className="text-xs font-medium text-slate-400 ml-1">Role</label>
                <select name="role" value={userForm.role} onChange={handleUserFormChange} className="glass-input w-full mt-1">
                    <option value="TEACHER">Teacher</option>
                    <option value="STUDENT">Student</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-slate-400 ml-1">Username</label>
                <input type="text" name="username" value={userForm.username} onChange={handleUserFormChange} placeholder="Enter username" required className="glass-input w-full mt-1"/>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-400 ml-1">Email</label>
                <input type="email" name="email" value={userForm.email} onChange={handleUserFormChange} placeholder="Enter email address" required className="glass-input w-full mt-1"/>
              </div>
              <div className="mt-auto pt-4">
                <button type="submit" className="btn-primary w-full">Create User Profile</button>
              </div>
            </form>
          </div>
        ) : (
          <div className="glass-panel p-6 flex flex-col">
            <h3 className="text-lg font-semibold mb-4 text-slate-200">Upcoming Deadlines</h3>
            <div className="space-y-4">
              {upcomingAssignments.length ? (
                upcomingAssignments.map((task) => (
                  <div key={task.id} className="bg-surfaceLight/30 p-4 rounded-xl border border-white/5 hover:border-white/10 transition-colors">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-xs font-semibold px-2 py-1 bg-primary-500/20 text-primary-300 rounded-md">
                        {task.course || 'General'}
                      </span>
                      <span className="text-xs text-rose-300 font-medium bg-rose-500/10 px-2 py-1 rounded-md flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-medium text-slate-200">{task.title}</h4>
                  </div>
                ))
              ) : (
                <div className="text-slate-400 text-sm">No upcoming deadlines found.</div>
              )}
            </div>

            <button className="mt-auto w-full py-2 bg-white/5 hover:bg-white/10 text-primary-400 font-medium rounded-lg text-sm transition-colors border border-primary-500/20" onClick={() => navigate('/assignments')}>
              View Assignments
            </button>
          </div>
        )}
      </div>

      {isAdminUser && (
        <div className="glass-panel p-6 flex flex-col mt-6 overflow-hidden">
          <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-300 mb-6">User Directory</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h4 className="text-md font-semibold text-primary-400 mb-3 flex items-center gap-2">Teachers</h4>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {adminUsersInfo.teachersList.length > 0 ? adminUsersInfo.teachersList.map((t, idx) => (
                  <div key={idx} className="bg-surfaceLight/30 p-3 rounded-lg border border-white/5 flex flex-col">
                    <span className="font-medium text-slate-200">{t.fullName || t.username}</span>
                    <span className="text-xs text-slate-400 font-mono mt-1">Username: {t.username} • {t.email}</span>
                  </div>
                )) : <div className="text-sm text-slate-400 italic">No teachers found.</div>}
              </div>
            </div>
            <div>
              <h4 className="text-md font-semibold text-emerald-400 mb-3 flex items-center gap-2">Students</h4>
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {adminUsersInfo.studentsList.length > 0 ? adminUsersInfo.studentsList.map((s, idx) => (
                  <div key={idx} className="bg-surfaceLight/30 p-3 rounded-lg border border-white/5 flex flex-col">
                    <span className="font-medium text-slate-200">{s.fullName || s.username}</span>
                    <span className="text-xs text-slate-400 font-mono mt-1">Username: {s.username} • {s.email}</span>
                  </div>
                )) : <div className="text-sm text-slate-400 italic">No students found.</div>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, title, value }) => (
  <div className="glass-panel p-5 relative overflow-hidden group">
    <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transform group-hover:scale-110 transition-all duration-300">
      {React.cloneElement(icon, { className: 'w-16 h-16' })}
    </div>
    <div className="relative z-10">
      <div className="w-10 h-10 rounded-lg bg-surfaceLight/50 flex items-center justify-center mb-3 border border-white/5">
        {icon}
      </div>
      <p className="text-sm text-slate-400 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-white mt-1">{value}</h3>
    </div>
  </div>
);

export default Dashboard;
