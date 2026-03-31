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

  const handleUpdatePoints = async (userId, amount, action) => {
    if (!amount || amount <= 0) return alert("Please enter a valid amount");
    
    const change = action === 'add' ? Number(amount) : -Number(amount);
    const userPointsRef = ref(db, `users/${userId}/points`);
    const historyRef = ref(db, `points_history/${userId}`);

    try {
      await runTransaction(userPointsRef, (points) => (points || 0) + change);
      await push(historyRef, {
        amount: change,
        reason: action === 'add' ? "Admin Added" : "Admin Deducted",
        timestamp: serverTimestamp(),
        type: action === 'add' ? "Credit" : "Debit"
      });
      alert("Points Updated!");
      document.getElementById(`amt-${userId}`).value = ""; // Clear input
    } catch (error) {
      alert(error.message);
    }
  };

  const handleDeleteUser = (userId, name) => {
    if (window.confirm(`Delete ${name}? This cannot be undone.`)) {
      remove(ref(db, `users/${userId}`));
    }
  };

  if (loading) return <div className="page-container"><h2>Loading...</h2></div>;

  return (
    <div className="page-container" style={{ justifyContent: 'flex-start' }}>
      <h1 className="title" style={{ fontSize: '2rem' }}>TEAM INFO</h1>
      <div className="glow-line" style={{ width: '150px' }}></div>

      {/* Search Input using your CSS class */}
      <div className="glass-card" style={{ maxWidth: '600px', padding: '20px', marginBottom: '20px' }}>
        <input 
          type="text" 
          placeholder="Search Player Name or Mobile..." 
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ marginBottom: '0' }}
        />
      </div>

      {/* User Table */}
      <div style={{ width: '100%', maxWidth: '900px', overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', background: 'rgba(255,255,255,0.03)', borderRadius: '15px', overflow: 'hidden' }}>
          <thead>
            <tr style={{ background: '#ffcc00', color: 'black' }}>
              <th style={{ padding: '15px' }}>NAME</th>
              <th style={{ padding: '15px' }}>POINTS</th>
              <th style={{ padding: '15px' }}>MANAGE</th>
            </tr>
          </thead>
          <tbody>
            {users.filter(u => u.name.toLowerCase().includes(searchTerm.toLowerCase())).map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                <td style={{ padding: '15px' }}>
                  <div style={{ fontWeight: 'bold', color: '#ffcc00' }}>{user.name}</div>
                  <div style={{ fontSize: '0.7rem', color: '#888' }}>{user.mobile}</div>
                </td>
                <td style={{ padding: '15px', color: '#00ff88', fontWeight: 'bold' }}>{user.points || 0}</td>
                <td style={{ padding: '15px' }}>
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                    <input 
                      type="number" 
                      id={`amt-${user.id}`} 
                      placeholder="Amt"
                      style={{ width: '60px', padding: '8px', margin: '0', fontSize: '0.8rem' }}
                    />
                    <button 
                      onClick={() => handleUpdatePoints(user.id, document.getElementById(`amt-${user.id}`).value, 'add')}
                      style={{ background: '#00ff88', color: 'black', border: 'none', borderRadius: '5px', padding: '5px 12px', fontWeight: 'bold' }}
                    >+</button>
                    <button 
                      onClick={() => handleUpdatePoints(user.id, document.getElementById(`amt-${user.id}`).value, 'sub')}
                      style={{ background: '#ff4444', color: 'white', border: 'none', borderRadius: '5px', padding: '5px 12px', fontWeight: 'bold' }}
                    >-</button>
                    <button 
                      onClick={() => handleDeleteUser(user.id, user.name)}
                      style={{ background: 'transparent', border: '1px solid #444', color: '#888', borderRadius: '5px', padding: '5px' }}
                    >🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TeamInfo;
