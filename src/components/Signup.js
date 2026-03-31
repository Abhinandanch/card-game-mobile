import React, { useState } from 'react';
import { auth, db } from '../firebase/dbConfig';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import { useNavigate } from 'react-router-dom';

const Signup = () => {
  // 1. Points ko formData mein add kiya (Default: 0)
  const [formData, setFormData] = useState({ 
    name: '', 
    mobile: '', 
    email: '', 
    password: '',
    points: 0 
  });
  
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Database mein 'points' field add kiya
      await set(ref(db, 'users/' + user.uid), {
        name: formData.name,
        mobile: formData.mobile,
        email: formData.email,
        uid: user.uid,
        points: Number(formData.points), // Number mein convert kiya
        role: 'user' // Default role user rakha hai
      });

      alert("Registration Successful!");
      navigate('/dashboard'); 
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="page-container">
      <div className="glass-card">
        <h2>PLAYER REGISTRATION</h2>
        <form onSubmit={handleSignup}>
          <input type="text" placeholder="Full Name" onChange={(e) => setFormData({...formData, name: e.target.value})} required />
          <input type="number" placeholder="Mobile Number" onChange={(e) => setFormData({...formData, mobile: e.target.value})} required />
          <input type="email" placeholder="Email ID" onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          
          

          <input type="password" placeholder="Password" onChange={(e) => setFormData({...formData, password: e.target.value})} required />
          
          <button type="submit" className="reg-btn">CREATE ACCOUNT</button>
        </form>
        
        <p className="back-link" style={{marginTop: '10px'}} onClick={() => navigate('/')}>
          ← Back to Home
        </p>
      </div>
    </div>
  );
};

export default Signup;
