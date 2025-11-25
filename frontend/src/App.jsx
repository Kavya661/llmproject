import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import EmailDashboard from './pages/EmailDashboard';
import EmailDetail from './pages/EmailDetail';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import Compose from './pages/Compose';
import Trash from './pages/Trash';
import TestEmailFormatting from './components/TestEmailFormatting';
import EmailReplyAssistantTest from './components/EmailReplyAssistantTest';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-icons/font/bootstrap-icons.css';
import { useState, useEffect } from 'react';
import api from './utils/api';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  // In a cookie-based auth system, we would typically check for the presence of a cookie
  // or make an API call to verify authentication. For simplicity, we'll assume the user
  // is authenticated if they can access protected routes (handled by backend).
  return children;
};

function App() {
  const [theme, setTheme] = useState('light');

  // Check for saved theme preference or respect OS preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('email-agent-theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme) {
      setTheme(savedTheme);
    } else if (prefersDark) {
      setTheme('dark');
    }
  }, []);

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', theme);
    localStorage.setItem('email-agent-theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  const handleLogout = async () => {
    try {
      // Call logout API to clear the cookie
      await fetch('http://localhost:5001/api/users/logout', {
        method: 'POST',
        credentials: 'include'
      });
      // Redirect to login page
      window.location.href = '/login';
    } catch (err) {
      console.error('Logout error:', err);
      // Still redirect to login page
      window.location.href = '/login';
    }
  };

  return (
    <div className="App">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <>
              {/* Top Navigation Bar */}
              <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom">
                <div className="container-fluid">
                  <Link className="navbar-brand d-flex align-items-center" to="/">
                    <div className="brand-logo bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2">
                      <span>E</span>
                    </div>
                    <span className="fw-bold">Email Agent</span>
                  </Link>
                  
                  <div className="d-flex align-items-center">
                    <div className="search-container position-relative me-3">
                      <i className="bi bi-search search-icon"></i>
                      <input 
                        type="text" 
                        className="form-control search-input ps-5" 
                        placeholder="Search emails..."
                      />
                    </div>
                    
                    <button className="btn theme-toggle me-2" onClick={toggleTheme}>
                      {theme === 'light' ? (
                        <i className="bi bi-moon-fill"></i>
                      ) : (
                        <i className="bi bi-sun-fill"></i>
                      )}
                    </button>
                    
                    <div className="dropdown">
                     
                      <ul className="dropdown-menu dropdown-menu-end">
                        <li><Link className="dropdown-item" to="/profile">Profile</Link></li>
                        <li><hr className="dropdown-divider" /></li>
                        <li><button className="dropdown-item" onClick={handleLogout}>Logout</button></li>
                      </ul>
                    </div>
                    
                    <div className="ms-3">
                      <div className="user-avatar bg-secondary rounded-circle d-flex align-items-center justify-content-center" 
                           style={{ width: '32px', height: '32px', cursor: 'pointer' }}
                           onClick={() => window.location.href = '/profile'}>
                        <i className="bi bi-person"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </nav>
              
              <div className="main-container d-flex">
                {/* Sidebar */}
                <div className="sidebar bg-white border-end" style={{ width: '250px' }}>
                  <div className="p-3">
                    <button className="btn btn-primary w-100 compose-btn mb-4" onClick={() => window.location.href = '/compose'}>
                      <i className="bi bi-pencil me-2"></i>
                      Compose
                    </button>
                    
                    <ul className="nav flex-column">
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/"
                        >
                          <i className="bi bi-inbox me-2"></i>
                          Inbox
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=starred"
                        >
                          <i className="bi bi-star me-2"></i>
                          Starred
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=sent"
                        >
                          <i className="bi bi-send me-2"></i>
                          Sent
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=drafts"
                        >
                          <i className="bi bi-file-earmark-text me-2"></i>
                          Drafts
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/trash"
                        >
                          <i className="bi bi-trash me-2"></i>
                          Trash
                        </Link>
                      </li>
                    </ul>

                    <hr />
                    
                    <h6 className="text-muted px-3">CATEGORIES</h6>
                    <ul className="nav flex-column">
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=important"
                        >
                          <span className="category-color work me-2"></span>
                          Important
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=newsletter"
                        >
                          <span className="category-color personal me-2"></span>
                          Newsletter
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=spam"
                        >
                          <span className="category-color social me-2"></span>
                          Spam
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link 
                          className="nav-link" 
                          to="/?folder=todo"
                        >
                          <span className="category-color promotions me-2"></span>
                          To-Do
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link className="nav-link" to="/test-email">
                          <i className="bi bi-code-slash me-2"></i>
                          Test Email Features
                        </Link>
                      </li>
                      <li className="nav-item">
                        <Link className="nav-link" to="/test-reply-assistant">
                          <i className="bi bi-robot me-2"></i>
                          Test Reply Assistant
                        </Link>
                      </li>
                    </ul>
                  </div>
                </div>
                
                {/* Main Content Area */}
                <div className="email-content-area flex-grow-1" style={{ backgroundColor: '#ffffff' }}>
                  <Routes>
                    <Route path="/" element={<EmailDashboard />} />
                    <Route path="/compose" element={<Compose />} />
                    <Route path="/email/:id" element={<EmailDetail />} />
                    <Route path="/profile" element={<Profile />} />
                    <Route path="/trash" element={<Trash />} />
                    <Route path="/test-email" element={<TestEmailFormatting />} />
                    <Route path="/test-reply-assistant" element={<EmailReplyAssistantTest />} />
                  </Routes>
                </div>
              </div>
            </>
          </ProtectedRoute>
        } />
      </Routes>
    </div>
  );
}

const AppWrapper = () => {
  return (
    <Router>
      <App />
    </Router>
  );
};

export default AppWrapper;