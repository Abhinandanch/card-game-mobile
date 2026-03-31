import React, { useEffect, useState } from 'react';
import { auth, db } from '../firebase/dbConfig';
import { ref, get, child, update } from 'firebase/database';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [formData, setFormData] = useState({ 
    name: '', 
    mobile: '', 
    oldPassword: '', 
    newPassword: '' 
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (user) {
        const dbRef = ref(db);
        try {
          const snapshot = await get(child(dbRef, `users/${user.uid}`));
          if (snapshot.exists()) {
            const data = snapshot.val();
            setUserData(data);
            setFormData(prev => ({ ...prev, name: data.name, mobile: data.mobile }));
          }
        } catch (error) {
          console.error("Error fetching user:", error);
        }
      }
    };
    fetchUser();
  }, []);

  const handleUpdate = async () => {
    const user = auth.currentUser;
    if (!user) return;
    setLoading(true);

    try {
      // Password change logic: Pehle old password verify hoga
      if (formData.newPassword) {
        if (!formData.oldPassword) {
          alert("Bhai, password badalne ke liye purana password dalna padega!");
          setLoading(false);
          return;
        }
        const credential = EmailAuthProvider.credential(user.email, formData.oldPassword);
        await reauthenticateWithCredential(user, credential);
        await updatePassword(user, formData.newPassword);
      }

      // Name aur Mobile update logic
      const updates = {};
      updates[`/users/${user.uid}/name`] = formData.name;
      updates[`/users/${user.uid}/mobile`] = formData.mobile;
      
      await update(ref(db), updates);
      alert("Mubarak ho! Sab update ho gaya. ✅");
      setFormData(prev => ({ ...prev, oldPassword: '', newPassword: '' }));

    } catch (error) {
      if (error.code === 'auth/wrong-password') {
        alert("Purana password galat hai!");
      } else {
        alert("Gadbad hui: " + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      
    

      <div className="glass-card" style={{ maxWidth: '400px' }}>
        <h1 className="title" style={{ fontSize: '1.8rem' }}>PLAYER HUB</h1>
        <div className="glow-line"></div>

        {userData ? (
          <div style={{ marginTop: '20px' }}>
            <div style={{ fontSize: '3rem', marginBottom: '20px' }}>♠♣♥♦</div>
            
            <div style={{ textAlign: 'left', marginBottom: '15px' }}>
              <label style={{ color: '#888', fontSize: '0.8rem', marginLeft: '5px' }}>Full Name</label>
              <input 
                type="text" 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />

              <label style={{ color: '#888', fontSize: '0.8rem', marginLeft: '5px' }}>Mobile Number</label>
              <input 
                type="text" 
                value={formData.mobile} 
                onChange={(e) => setFormData({...formData, mobile: e.target.value})}
              />

              <div style={{ height: '1px', background: 'rgba(255,255,255,0.1)', margin: '20px 0' }}></div>

              <label style={{ color: '#ffcc00', fontSize: '0.8rem', marginLeft: '5px' }}>Old Password (Required for new pass)</label>
              <input 
                type="password" 
                placeholder="Enter current password"
                value={formData.oldPassword} 
                onChange={(e) => setFormData({...formData, oldPassword: e.target.value})}
              />

              <label style={{ color: '#888', fontSize: '0.8rem', marginLeft: '5px' }}>New Password</label>
              <input 
                type="password" 
                placeholder="Enter new password"
                value={formData.newPassword} 
                onChange={(e) => setFormData({...formData, newPassword: e.target.value})}
              />
            </div>

            <button 
              className="reg-btn" 
              onClick={handleUpdate}
              disabled={loading}
            >
              {loading ? "SAVING..." : "UPDATE INFO"}
            </button>
          </div>
        ) : (
          <p>Loading Player Data...</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
