import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Attendance from './pages/Attendance';
import Assignments from './pages/Assignments';
import Classes from './pages/Classes';
import Classroom from './pages/Classroom';

function App() {
  // Simple auth check - we'll improve this with proper state management later
  const user = JSON.parse(localStorage.getItem('user'));
  const isAuthenticated = !!user;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <Router>
      <div className="min-h-screen flex flex-col pt-16">
        <Navbar />
        <main className="flex-grow p-4 md:p-8 flex flex-col">
          <Routes>
            <Route path="/login" element={!isAuthenticated ? <Login /> : <Navigate to={isAdmin ? "/dashboard" : "/classes"} />} />
            <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/classes" element={isAuthenticated ? (!isAdmin ? <Classes /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/classroom/:id" element={isAuthenticated ? (!isAdmin ? <Classroom /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/attendance" element={isAuthenticated ? (!isAdmin ? <Attendance /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="/assignments" element={isAuthenticated ? (!isAdmin ? <Assignments /> : <Navigate to="/dashboard" />) : <Navigate to="/login" />} />
            <Route path="*" element={<Navigate to={isAuthenticated ? (isAdmin ? "/dashboard" : "/classes") : "/login"} />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;

