import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, db } from '../firebase/dbConfig'; 
import { ref, onValue, update } from 'firebase/database';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  const isGameRoom = location.pathname.startsWith('/multiplayer-game/');
  const roomId = isGameRoom ? location.pathname.split('/').pop() : null;

  const toggleMenu = () => setIsOpen(!isOpen);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        const userRef = ref(db, `users/${user.uid}`);
        onValue(userRef, (snapshot) => {
          setUserData(snapshot.val());
        });
      } else {
        setUserData(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleExitGame = async () => {
    if (roomId) {
      await update(ref(db, `multiplayerSessions/${roomId}`), { status: "exited" });
      navigate('/');
    }
  };

  const handleNavClick = (path) => {
    if (userData) {
      navigate(path);
      toggleMenu();
    } else {
      alert("Please Login First 🔒");
      navigate('/login');
      toggleMenu();
    }
  };

  return (
    <nav className="navbar">
      {!isGameRoom && (
        <div className="hamburger" onClick={toggleMenu}>
          <div className={`line ${isOpen ? 'open' : ''}`}></div>
          <div className={`line ${isOpen ? 'open' : ''}`}></div>
          <div className={`line ${isOpen ? 'open' : ''}`}></div>
        </div>
      )}

      <div className="nav-user-info">
        {userData ? (
          <>
            <span className="user-name">
              {userData.name} {userData.role === 'admin' && "🛡️"}
            </span>
            <span className="user-points">Points: {userData.points || 0}</span>
          </>
        ) : (
          <span className="user-name">Welcome🤝</span>
        )}
      </div>

      <div className="nav-right">
        {!userData ? (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={() => navigate('/login')} className="login-btn">Login</button>
            {/* SIGNUP BUTTON ADDED HERE */}
            <button 
              onClick={() => navigate('/signup')} 
              style={{ background: '#4CAF50', color: 'white' }}
              className="signup-btn"
            >
              Signup
            </button>
          </div>
        ) : (
          isGameRoom ? (
            <button className="logout-btn" style={{background: '#ff4444'}} onClick={handleExitGame}>Exit Game</button>
          ) : (
            <button className="logout-btn" onClick={() => auth.signOut()}>Logout</button>
          )
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className="mobile-menu"
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
          >
            <h3 
              onClick={() => { navigate('/'); toggleMenu(); }} 
              style={{color: '#ffcc00', marginBottom: '20px', cursor: 'pointer'}}
            >
              ⬅ BACK
            </h3>

            {/* Menu Items */}
            {!userData && (
               <>
                 <p onClick={() => { navigate('/login'); toggleMenu(); }}>Login</p>
                 <p onClick={() => { navigate('/signup'); toggleMenu(); }} style={{color: '#4CAF50'}}>Signup</p>
               </>
            )}

            <p onClick={() => handleNavClick('/dashboard')}>Dashboard</p>
            
            {userData?.role === 'admin' && (
              <>
                <p onClick={() => { navigate('/signup'); toggleMenu(); }} style={{color: '#4CAF50', fontWeight: 'bold'}}>Register (Admin Only)</p>
                <p onClick={() => { navigate('/team-info'); toggleMenu(); }} style={{color: '#3498db', fontWeight: 'bold'}}>Team Info</p>
              </>
            )}
            
            <p onClick={() => handleNavClick('/points-history')}>Points History</p>
            <p onClick={() => handleNavClick('/settings')}>Settings</p>
            <div className="divider"></div>
            <p onClick={toggleMenu} style={{color: '#ff4444'}}>Close</p>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
