import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase/dbConfig';
import { ref, set } from "firebase/database";

// FIXED: Yahan ({ user }) add kiya gaya hai
const Home = ({ user }) => { 
  const navigate = useNavigate();

  const startSoloGame = async () => {
        // Ab 'user' undefined nahi rahega
        if (!user) {
            alert("Please login first!");
            return navigate('/login');
        }

        const roomId = "VS-SYSTEM-" + Date.now();
        
        try {
            const gameRef = ref(db, `multiplayerSessions/${roomId}`);
            await set(gameRef, {
                status: "matched",
                p1: { uid: user.uid, name: user.displayName || "Player" },
                p2: { uid: "system", name: "SYSTEM AI" },
                betAmount: 100,
                currentIndex: 0,
                isCardRevealed: false
            });
            navigate(`/system-game/${roomId}`);
        } catch (error) {
            console.error("Firebase Error:", error);
        }
    };

   return (
    <div className="page-container">
      
      <motion.header 
        initial={{ y: -50, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }}
        style={{ marginBottom: '20px' }}
      >
        <h1 className="title">CARD REALM</h1>
        <div className="glow-line"></div>
      </motion.header>

      <div className="card-preview">
        <motion.div 
  className="mini-card" 
  animate={{ rotate: [-5, 5, -5] }} 
  transition={{ repeat: Infinity, duration: 3 }}
  style={{ backgroundColor: 'white', color: 'black' }} // Nayi lines yahan hain
> 
  K♠ 
</motion.div>
        <motion.div className="mini-card" animate={{ rotate: [-5, 5, -5] }} transition={{ repeat: Infinity, duration: 3 }}
        style={{ backgroundColor: 'white', color: 'Red' }} >
           A♦ </motion.div>
        <motion.div className="mini-card" animate={{ rotate: [5, -5, 5] }} transition={{ repeat: Infinity, duration: 3 }}
        style={{ backgroundColor: 'white', color: 'black' }} >
           Q♣ </motion.div>
        <motion.div className="mini-card" animate={{ rotate: [5, -5, 5] }} transition={{ repeat: Infinity, duration: 3 }}
        style={{ backgroundColor: 'white', color: 'Red' }} >
           J♥ </motion.div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
        
        <motion.button 
          className="start-btn" 
          whileTap={{ scale: 0.95 }}
          onClick={startSoloGame} 
        >
          PLAY WITH SYSTEM
        </motion.button>

        <motion.button 
          className="start-btn" 
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate('/multiplayer-lobby')} 
        >
          PLAY WITH PLAYER
        </motion.button>

      </div>
    </div>
  );
};

export default Home;
