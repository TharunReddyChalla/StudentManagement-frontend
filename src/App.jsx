import React, { useState, createContext, useContext } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import StudentDashboard from './pages/StudentDashboard';
import Navbar from './components/Navbar';
import { AnimatePresence } from 'framer-motion';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

function App() {
  const [user, setUser] = useState(null); // { role: 'admin' | 'faculty' | 'student', name: string }
  const navigate = useNavigate();

  const login = (userData) => {
    setUser(userData);
    if (userData.role === 'admin') navigate('/admin');
    else if (userData.role === 'faculty') navigate('/faculty');
    else if (userData.role === 'student') navigate('/student');
  };

  const logout = () => {
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <div className="min-h-screen bg-background text-foreground font-sans">
        {user && <Navbar />}
        <main className={user ? "pt-20 px-4 pb-8 max-w-7xl mx-auto" : ""}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route 
                path="/admin/*" 
                element={user?.role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/faculty/*" 
                element={user?.role === 'faculty' ? <FacultyDashboard /> : <Navigate to="/login" />} 
              />
              <Route 
                path="/student/*" 
                element={user?.role === 'student' ? <StudentDashboard /> : <Navigate to="/login" />} 
              />
              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </AuthContext.Provider>
  );
}

export default App;
