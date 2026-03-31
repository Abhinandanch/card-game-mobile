import React, { useEffect, useState } from 'react';
import { ref, onValue, remove } from "firebase/database"; // remove import kiya
import { db, auth } from '../firebase/dbConfig'; 

const PointsHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    if (user) {
      const historyRef = ref(db, `points_history/${user.uid}`);
      const unsubscribe = onValue(historyRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const historyList = Object.keys(data).map(key => ({
            id: key,
            ...data[key]
          })).sort((a, b) => b.timestamp - a.timestamp); 
          setHistory(historyList);
        } else {
          setHistory([]); // Agar data nahi hai toh empty array
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }
  }, [user]);

  // --- Reset History Logic ---
  const handleResetHistory = async () => {
    if (user && window.confirm("Are you sure you want to clear your history?")) {
      try {
        const historyRef = ref(db, `points_history/${user.uid}`);
        await remove(historyRef);
        setHistory([]);
        alert("History cleared successfully! 💸");
      } catch (error) {
        console.error("Error clearing history:", error);
      }
    }
  };

  if (loading) return <div className="page-container" style={{background:'#0a0a0a', color:'#ffd700', display:'flex', justifyContent:'center', alignItems:'center', height:'100vh'}}><h2>Loading History...</h2></div>;

  return (
    <div className="page-container" style={{ background: '#0a0a0a', minHeight: '100vh', paddingTop: '80px', paddingBottom: '40px', color: 'white' }}>
      <h1 className="title" style={{ textAlign: 'center', fontSize: '2rem', color: '#ffd700', marginBottom: '5px' }}>POINTS HISTORY</h1>
      <div className="glow-line" style={{ width: '100px', height: '3px', background: '#ffd700', margin: '10px auto 20px', boxShadow: '0 0 10px #ffd700' }}></div>

      {/* Reset Button */}
      {history.length > 0 && (
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <button 
            onClick={handleResetHistory}
            style={{
              background: 'transparent',
              color: '#ff4444',
              border: '1px solid #ff4444',
              padding: '8px 20px',
              borderRadius: '20px',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: '0.3s'
            }}
            onMouseOver={(e) => e.target.style.background = 'rgba(255, 68, 68, 0.1)'}
            onMouseOut={(e) => e.target.style.background = 'transparent'}
          >
            🗑️ RESET HISTORY
          </button>
        </div>
      )}

      <div style={{ width: '90%', maxWidth: '500px', margin: '0 auto' }}>
        {history.length === 0 ? (
          <div style={{ textAlign: 'center', marginTop: '50px', color: '#888' }}>
            <p>No transactions found yet. 💸</p>
          </div>
        ) : (
          history.map((item) => (
            <div key={item.id} style={{ 
              background: 'rgba(255,255,255,0.03)', 
              borderLeft: `4px solid ${item.amount > 0 ? '#00ff88' : '#ff4444'}`,
              padding: '15px', 
              borderRadius: '12px', 
              marginBottom: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.05)'
            }}>
              <div>
                <div style={{ fontSize: '1rem', fontWeight: 'bold', color: '#fff', marginBottom: '4px' }}>{item.reason}</div>
                <div style={{ fontSize: '0.75rem', color: '#777' }}>
                  {new Date(item.timestamp).toLocaleDateString()} | {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </div>
              </div>
              <div style={{ 
                fontSize: '1.2rem', 
                fontWeight: '900', 
                color: item.amount > 0 ? '#00ff88' : '#ff4444' 
              }}>
                {item.amount > 0 ? `+${item.amount}` : item.amount}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default PointsHistory;
