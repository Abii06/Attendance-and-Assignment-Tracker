import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, BookOpen, UserCircle, Calendar, FileText } from 'lucide-react';

const Navbar = () => {
  const navigate = useNavigate();
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 z-50 glass-panel !rounded-none border-t-0 border-x-0 border-b border-white/10 px-6 flex items-center justify-between">
      <div className="flex items-center gap-2 text-primary-400 font-bold text-xl tracking-tight">
        <BookOpen className="w-7 h-7" />
        <span>ClassMatrix</span>
      </div>

      <div className="hidden md:flex items-center gap-6">
        {user.role !== 'ADMIN' && (
          <NavLink to="/classes" className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary-600/20 text-primary-400' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
            <BookOpen className="w-5 h-5" /> Classes
          </NavLink>
        )}
        <NavLink to="/dashboard" className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary-600/20 text-primary-400' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
          <UserCircle className="w-5 h-5" /> Dashboard
        </NavLink>
        {user.role !== 'ADMIN' && (
          <NavLink to="/attendance" className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary-600/20 text-primary-400' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
            <Calendar className="w-5 h-5" /> Attendance
          </NavLink>
        )}
        {user.role !== 'ADMIN' && (
          <NavLink to="/assignments" className={({isActive}) => `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${isActive ? 'bg-primary-600/20 text-primary-400' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}>
            <FileText className="w-5 h-5" /> Assignments
          </NavLink>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end hidden sm:flex">
          <span className="text-sm font-semibold">{user.fullName}</span>
          <span className="text-xs text-primary-400 font-medium">{user.role}</span>
        </div>
        <button 
          onClick={handleLogout}
          className="p-2 rounded-full hover:bg-red-500/20 text-slate-300 hover:text-red-400 transition-colors"
          title="Logout"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
