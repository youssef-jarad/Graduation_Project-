import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import '../components/login.css';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [message, setMessage] = useState('');
  const [messageClass, setMessageClass] = useState('message');
  const [animate, setAnimate] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setAnimate(true);
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.id]: e.target.value 
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = formData;
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setMessage('Please fill in all fields.');
      setMessageClass('message error');
      return;
    }

    setMessage('Logging in...');
    setMessageClass('message info');
    setLoading(true);

    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email: trimmedEmail,
        password,
      });

      localStorage.setItem('token', response.data.token);
      setMessage('Login successful! Redirecting...');
      setMessageClass('message success');

      setTimeout(() => {
        navigate('/home');
      }, 1500);
    } catch (error) {
      console.error('Login error:', error);
      if (error.response && error.response.data && error.response.data.message) {
        setMessage(error.response.data.message);
      } else {
        setMessage('An error occurred. Please try again.');
      }
      setMessageClass('message error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className={`login-card ${animate ? 'animate' : ''}`}>
        <h2>Welcome Back</h2>
        <p>Log in to your account to continue</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label htmlFor="email">
            Email address
            <input
              id="email"
              type="email"
              required
              value={formData.email}
              onChange={handleChange}
              placeholder="your@example.com"
            />
          </label>

          <label htmlFor="password">
            Password
            <input
              id="password"
              type="password"
              required
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        {message && <p className={messageClass}>{message}</p>}

        <p className="register-link">
          Not a member? <Link to="/register">Register here</Link>
        </p>

        <p className="footer-info">Secure login with encrypted connection</p>
      </div>
    </div>
  );
};

export default Login;
