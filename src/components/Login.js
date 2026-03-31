import React, { useState } from 'react';
import { auth } from '../firebase/dbConfig';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom'; // 1. Ye import karo

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate(); // 2. Hook initialize karo

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate('/'); // 3. setPage ki jagah ye use karo
    } catch (error) {
      alert("wrong credentials: " + error.message);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-card">
        <h2>PLAYER LOGIN</h2>
        <form onSubmit={handleLogin}>
          <input type="email" placeholder="Email ID" onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} required />
          <button type="submit" className="reg-btn">LOG IN</button>
        </form>
        {/* 4. Yahan onClick badal kar navigate karo */}

        <p className="back-link" style={{marginTop: '10px'}} onClick={() => navigate('/')}>
          ← Back to Home
        </p>
      </div>
    </div>
  );
};

export default Login;
