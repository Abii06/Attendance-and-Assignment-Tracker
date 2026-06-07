import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Plus, Upload, CheckCircle2, AlertCircle, X } from 'lucide-react';
import api from '../api';

const Assignments = () => {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const isTeacher = user?.role === 'TEACHER';

  const [assignments, setAssignments] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ title: '', course: '', deadline: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [activeAssignmentId, setActiveAssignmentId] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    const loadAssignments = async () => {
      try {
        const url = isTeacher ? `/api/assignments/teacher/${user.id}` : '/api/assignments';
        const res = await api.get(url);
        
        let studentSubmissions = [];
        if (!isTeacher) {
            try {
                const subRes = await api.get(`/api/submissions/student/${user.id}`);
                studentSubmissions = subRes.data;
            } catch(e) {}
        }
        
        const updated = res.data.map((assignment) => {
          const submission = studentSubmissions.find(sub => sub.assignment?.id === assignment.id);
          const hasSubmitted = !!submission;
          
          let isLate = false;
          let isSubmissionLate = false;
          if (assignment.deadline) {
             const deadlineDate = new Date(assignment.deadline);
             deadlineDate.setHours(23, 59, 59, 999);
             if (hasSubmitted) {
                 const subDate = new Date(submission.submissionDate);
                 if (subDate > deadlineDate) isSubmissionLate = true;
             } else {
                 if (new Date() > deadlineDate) isLate = true;
             }
          }

          return {
            ...assignment,
            status: hasSubmitted ? 'SUBMITTED' : 'PENDING',
            submissionId: hasSubmitted ? submission.id : null,
            isLate: isLate,
            isSubmissionLate: isSubmissionLate,
            grade: hasSubmitted ? submission.grade : null,
          };
        });
        
        // Sort: newest first
        updated.sort((a, b) => new Date(b.deadline || 0) - new Date(a.deadline || 0));
        
        setAssignments(updated);
      } catch (err) {
        setError('Unable to load assignments.');
      }
    };
    loadAssignments();
  }, []);

  const handleChange = (e) => {
    setCreateForm({ ...createForm, [e.target.name]: e.target.value });
  };

  const handleCreate = async () => {
    setError('');
    setMessage('');

    if (!createForm.title || !createForm.course || !createForm.deadline) {
      setError('Please fill in all assignment fields.');
      return;
    }

    try {
      const res = await api.post(`/api/assignments/create?teacherId=${user.id}`, {
        title: createForm.title,
        description: createForm.course || '',
        course: createForm.course,
        deadline: createForm.deadline,
      });
      setAssignments((current) => [{ ...res.data, status: 'PENDING', grade: null }, ...current]);
      setCreateForm({ title: '', course: '', deadline: '' });
      setShowCreate(false);
      setMessage('Assignment created successfully.');
    } catch (err) {
      setError('Unable to create assignment.');
    }
  };

  const handleSubmitWork = async (assignmentId) => {
    setError('');
    setMessage('');
    
    if (!selectedFile) {
        setError('Please select a file to upload.');
        return;
    }

    try {
      const formData = new FormData();
      formData.append('assignmentId', assignmentId);
      formData.append('studentId', user.id);
      formData.append('content', 'Submitted via portal');
      formData.append('file', selectedFile);

      const res = await api.post('/api/submissions/submit', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
      });

      setAssignments((current) =>
        current.map((assignment) => {
          if (assignment.id === assignmentId) {
            let isSubmissionLate = false;
            if (assignment.deadline) {
               const deadlineDate = new Date(assignment.deadline);
               deadlineDate.setHours(23, 59, 59, 999);
               if (new Date() > deadlineDate) isSubmissionLate = true;
            }
            return { ...assignment, status: 'SUBMITTED', submissionId: res.data.id, isSubmissionLate };
          }
          return assignment;
        })
      );
      setMessage('Your submission was recorded successfully.');
      setSelectedFile(null);
      setActiveAssignmentId(null);
    } catch (err) {
      setError('Unable to submit work.');
    }
  };

  const handleCancelSubmission = async (submissionId, assignmentId) => {
      try {
          await api.delete(`/api/submissions/${submissionId}`);
          setAssignments((current) =>
              current.map((assignment) =>
                  assignment.id === assignmentId
                      ? { ...assignment, status: 'PENDING', submissionId: null, isSubmissionLate: false }
                      : assignment
              )
          );
          setMessage('Submission canceled successfully.');
      } catch (err) {
          setError('Unable to cancel submission.');
      }
  };

  const handleViewSubmissions = async (assignmentId) => {
      try {
          const res = await api.get(`/api/submissions/assignment/${assignmentId}`);
          setSubmissions(res.data);
          setActiveAssignmentId(assignmentId);
      } catch (err) {
          setError('Unable to load submissions.');
      }
  };

  const handleGradeSubmission = async (submissionId, gradeValue) => {
      try {
          await api.post(`/api/submissions/grade/${submissionId}?grade=${gradeValue}`);
          setSubmissions(prev => prev.map(s => s.id === submissionId ? { ...s, grade: gradeValue } : s));
          setMessage('Grade updated successfully.');
      } catch (err) {
          setError('Unable to save grade.');
      }
  };

  if (!user) {
    return null;
  }

  if (user.role === 'ADMIN') {
      return (
          <div className="flex-grow flex items-center justify-center">
              <div className="text-center text-slate-400">
                  <AlertCircle className="w-12 h-12 mx-auto mb-4 text-rose-400" />
                  <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
                  <p>Administrators do not have access to manage or view assignments.</p>
              </div>
          </div>
      )
  }

  return (
    <div className="max-w-7xl mx-auto w-full flex flex-col space-y-6">
      <div className="w-full flex justify-between items-center bg-surfaceLight/20 p-6 rounded-2xl border border-white/5 relative overflow-hidden backdrop-blur-md">
        <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]"></div>
        <div className="relative z-10">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <FileText className="text-indigo-400" />
            {isTeacher ? 'Manage Assignments' : 'My Assignments'}
          </h2>
          <p className="text-slate-400 text-sm mt-1">
            {isTeacher ? 'Create and review student submissions.' : 'Track deadlines and upload your work.'}
          </p>
        </div>

        {isTeacher && (
          <button
            className="btn-primary flex items-center gap-2 relative z-10"
            onClick={() => setShowCreate(true)}
          >
            <Plus className="w-5 h-5" /> Create New
          </button>
        )}
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}
      {message && (
        <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-300 px-4 py-3 rounded-lg text-sm">
          {message}
        </div>
      )}

      {showCreate && (
        <div className="glass-panel p-6 border border-primary-500/20">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-white">New Assignment</h3>
            <button onClick={() => setShowCreate(false)} className="p-2 rounded-full bg-white/5 hover:bg-white/10">
              <X className="w-4 h-4 text-slate-200" />
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <input
              type="text"
              name="title"
              value={createForm.title}
              onChange={handleChange}
              placeholder="Assignment title"
              className="glass-input w-full"
            />
            <input
              type="text"
              name="course"
              value={createForm.course}
              onChange={handleChange}
              placeholder="Course name"
              className="glass-input w-full"
            />
            <input
              type="date"
              name="deadline"
              value={createForm.deadline}
              onChange={handleChange}
              className="glass-input w-full"
            />
          </div>
          <button onClick={handleCreate} className="btn-primary mt-4">
            Save Assignment
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assignments.map((assignment) => (
          <div key={assignment.id} className="glass-panel p-6 flex flex-col hover:-translate-y-1 transition-transform duration-300 relative overflow-hidden">
            {assignment.status === 'GRADED' && (
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
            )}
            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <span className="text-xs font-semibold px-2 py-1 bg-surfaceLight text-slate-300 rounded-md border border-white/10">
                  {assignment.course || 'General'}
                </span>
                {assignment.status === 'PENDING' && !assignment.isLate && <span className="text-xs font-bold text-amber-400 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Pending</span>}
                {assignment.status === 'PENDING' && assignment.isLate && <span className="text-xs font-bold text-rose-400 flex items-center gap-1"><AlertCircle className="w-3 h-3"/> Overdue</span>}
                {assignment.status === 'SUBMITTED' && <span className="text-xs font-bold text-primary-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3"/> {assignment.grade ? `Graded: ${assignment.grade}` : 'Submitted'} {assignment.isSubmissionLate && '(Late)'}</span>}
                {assignment.grade && <span className="text-xs font-bold text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded-full bg-emerald-500/10">Mark: {assignment.grade}</span>}
              </div>
              <h3 className="text-lg font-bold text-white mb-2">{assignment.title}</h3>
              <p className="text-sm text-slate-400 mb-6">Due: <span className="text-slate-200 font-medium">{assignment.deadline?.split('T')[0] || assignment.deadline}</span></p>
              <div className="mt-auto pt-4 border-t border-white/10">
                {isTeacher ? (
                  <button
                    className="w-full text-sm font-medium text-slate-300 hover:text-white bg-white/5 py-2 rounded-lg transition-colors"
                    onClick={() => handleViewSubmissions(assignment.id)}
                  >
                    View Submissions
                  </button>
                ) : (
                  assignment.status === 'PENDING' ? (
                      activeAssignmentId === assignment.id ? (
                          <div className="flex flex-col gap-3">
                              <input 
                                  type="file" 
                                  onChange={(e) => setSelectedFile(e.target.files[0])} 
                                  className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary-500/20 file:text-primary-400 hover:file:bg-primary-500/30 cursor-pointer" 
                              />
                              <div className="flex gap-2">
                                  <button onClick={() => handleSubmitWork(assignment.id)} className="w-full text-sm font-medium py-2 rounded-lg bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 border border-primary-500/20">Submit</button>
                                  <button onClick={() => { setActiveAssignmentId(null); setSelectedFile(null); }} className="w-full text-sm font-medium py-2 rounded-lg bg-white/5 text-slate-300 hover:bg-white/10">Cancel</button>
                              </div>
                          </div>
                      ) : (
                          <button
                            onClick={() => setActiveAssignmentId(assignment.id)}
                            className="w-full text-sm font-medium py-2 rounded-lg flex justify-center items-center gap-2 transition-all bg-primary-600/20 text-primary-400 hover:bg-primary-600/30 border border-primary-500/20"
                          >
                            <Upload className="w-4 h-4"/> Upload Work {assignment.isLate && '(Late)'}
                          </button>
                      )
                  ) : assignment.status === 'SUBMITTED' ? (
                      <button onClick={() => handleCancelSubmission(assignment.submissionId, assignment.id)} className="w-full text-sm font-medium py-2 rounded-lg flex justify-center items-center gap-2 transition-all bg-rose-500/20 text-rose-400 hover:bg-rose-500/30 border border-rose-500/20">
                          <X className="w-4 h-4" /> Cancel Submission
                      </button>
                  ) : (
                      <button disabled className="w-full text-sm font-medium py-2 rounded-lg flex justify-center items-center gap-2 transition-all bg-surfaceLight text-slate-400 cursor-not-allowed border border-transparent">
                          Cannot Submit
                      </button>
                  )
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {isTeacher && activeAssignmentId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="glass-panel p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-semibold text-white">Student Submissions</h3>
                    <button onClick={() => setActiveAssignmentId(null)} className="p-2 rounded-full bg-white/5 hover:bg-white/10">
                        <X className="w-4 h-4 text-slate-200" />
                    </button>
                </div>
                {submissions.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No submissions yet.</p>
                ) : (
                    <div className="flex flex-col gap-4">
                        {submissions.map(sub => (
                            <div key={sub.id} className="bg-surfaceLight/30 p-4 rounded-xl border border-white/5 flex flex-col gap-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="font-medium text-white">{sub.student?.fullName || sub.student?.username || 'Unknown Student'} ({sub.student?.email || 'No email'})</p>
                                        <p className="text-sm text-slate-400">Submitted: {new Date(sub.submissionDate).toLocaleString()}</p>
                                    </div>
                                    <div className="flex flex-col items-end gap-2">
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="text" 
                                                defaultValue={sub.grade || ''} 
                                                placeholder="Grade (e.g. 85/100)"
                                                onBlur={(e) => handleGradeSubmission(sub.id, e.target.value)}
                                                className="glass-input text-xs w-32 py-1"
                                            />
                                        </div>
                                        {sub.grade && <span className="text-[10px] text-emerald-400 font-bold">Saved: {sub.grade}</span>}
                                    </div>
                                </div>
                                <div className="flex justify-end gap-3">
                                {sub.fileUrl && (
                                    <a href={`http://localhost:8090${sub.fileUrl}`} target="_blank" rel="noopener noreferrer" className="btn-primary text-sm whitespace-nowrap px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors flex items-center gap-2">
                                        <FileText className="w-4 h-4" /> Download
                                    </a>
                                )}
                            </div>
                        </div>
                        ))}
                    </div>
                )}
            </div>
          </div>
      )}
    </div>
  );
};

export default Assignments;
