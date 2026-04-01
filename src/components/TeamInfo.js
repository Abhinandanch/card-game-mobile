import React, { useEffect, useState } from 'react';
import { db } from '../firebase/dbConfig'; 
import { ref, onValue, push, serverTimestamp, runTransaction, remove } from 'firebase/database';

const TeamInfo = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const usersRef = ref(db, 'users');
    const unsubscribe = onValue(usersRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const usersList = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        }));
        setUsers(usersList);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleUpdatePoints = async (userId, action) => {
    // React-friendly tarika input value nikalne ka
    const inputElement = document.getElementById(`amt-${userId}`);
    const amount = inputElement ? inputElement.value : 0;

    if (!amount || amount <= 0) return alert("Please enter a valid amount");
    
    const change = action === 'add' ? Number(amount) : -Number(amount);
    const userPointsRef = ref(db, `users/${userId}/points`);
    const historyRef = ref(db, `points_history/${userId}`);

    try {
      await runTransaction(userPointsRef, (currentPoints) => (currentPoints || 0) + change);
      await push(historyRef, {
        amount: Math.abs(change),
        reason: action === 'add' ? "Admin Added" : "Admin Deducted",
        timestamp: serverTimestamp(),
        type: action === 'add' ? "Credit" : "Debit"
      });
      alert("Points Updated Successfully!");
      if(inputElement) inputElement.value = ""; 
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  const handleDeleteUser = (userId, name) => {
    if (window.confirm(`Delete ${name || 'this user'}? This cannot be undone.`)) {
      remove(ref(db, `users/${userId}`));
    }
  };

  if (loading) return <div className="page-container"><h2>Loading Team Data...</h2></div>;

  // Safe Filtering Logic (Error Fix yahan hai)
  const filteredUsers = users.filter(u => {
    const name = u.name?.toLowerCase() || "";
    const mobile = u.mobile?.toString() || "";
    const search = searchTerm.toLowerCase();
    return name.includes(search) || mobile.includes(search);
  });

  return (
    <div className="page-container" style={{ justifyContent: 'flex-start', paddingTop: '80px' }}>
      <h1 className="title" style={{ fontSize: '2rem' }}>TEAM INFO</h1>
      <div className="glow-line" style={{ width: '150px', marginBottom: '30px' }}></div>

      <div className="glass-card" style={{ maxWidth: '600px', width: '90%', padding: '15px', marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Search Name or Mobile..." 
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid #444', background: '#111', color: 'white' }}
        />
      </div>

      <div style={{ width: '100%', maxWidth: '950px', overflowX: 'auto', padding: '0 10px' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'rgba(255,255,255,0.03)', borderRadius: '15px' }}>
          <thead>
            <tr style={{ background: '#ffcc00', color: 'black' }}>
              <th style={{ padding: '15px' }}>PLAYER</th>
              <th style={{ padding: '15px' }}>POINTS</th>
              <th style={{ padding: '15px' }}>MANAGE</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '15px' }}>
                  <div style={{ fontWeight: 'bold', color: '#ffcc00' }}>{user.name || "Unknown"}</div>
                  <div style={{ fontSize: '0.7rem', color: '#888' }}>{user.mobile || "No Mobile"}</div>
                </td>
                <td style={{ padding: '15px', color: '#00ff88', fontWeight: 'bold', textAlign: 'center' }}>
                  {user.points || 0}
                </td>
                <td style={{ padding: '15px' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', alignItems: 'center' }}>
                    <input 
                      type="number" 
                      id={`amt-${user.id}`} 
                      placeholder="0"
                      style={{ width: '60px', padding: '8px', borderRadius: '5px', border: '1px solid #444', background: '#000', color: 'white' }}
                    />
                    <button 
                      onClick={() => handleUpdatePoints(user.id, 'add')}
                      style={{ background: '#00ff88', color: 'black', border: 'none', borderRadius: '5px', padding: '8px 15px', fontWeight: 'bold', cursor: 'pointer' }}
                    >+</button>
                    <button 
                      onClick={() => handleUpdatePoints(user.id, 'sub')}
                      style={{ background: '#ff4444', color: 'white', border: 'none', borderRadius: '5px', padding: '8px 15px', fontWeight: 'bold', cursor: 'pointer' }}
                    >-</button>
                    <button 
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      style={{ background: 'transparent', border: 'none', fontSize: '1.2rem', cursor: 'pointer' }}
                    >🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredUsers.length === 0 && <p style={{textAlign: 'center', marginTop: '20px', opacity: 0.5}}>No players found.</p>}
      </div>
    </div>
  );
};
export default TeamInfo;
