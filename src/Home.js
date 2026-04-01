import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { db } from './firebase/dbConfig';
import { ref, set } from "firebase/database";

const Home = ({ user }) => { 
  const navigate = useNavigate();

  // --- NAYA FUNCTION: Jo pehle database mein room banayega ---
  const startSoloGame = async () => {
    const soloRoomId = "system_room_101";
    const gameRef = ref(db, `multiplayerSessions/${soloRoomId}`);

    // Firebase mein game ka initial data bhej rahe hain
    await set(gameRef, {
        status: "matched", // Taaki RoleChoice screen turant dikhe
        shuffler: "system",
        selector: user?.uid || "guest_player",
        p1: { uid: user?.uid || "guest_p1", name: user?.displayName || "Guest" },
        p2: { uid: "system", name: "AI System" },
        betAmount: 0,
        createdAt: Date.now()
    });

    // Data set hone ke baad navigate karein
    navigate(`/system-game/${soloRoomId}`);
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
        <motion.div className="mini-card" animate={{ rotate: [-5, 5, -5] }} transition={{ repeat: Infinity, duration: 3 }} style={{ backgroundColor: 'white', color: 'black' }}>K&spades;</motion.div>
        <motion.div className="mini-card" animate={{ rotate: [-5, 5, -5] }} transition={{ repeat: Infinity, duration: 3 }} style={{ backgroundColor: 'white', color: 'Red' }}>A&diams;</motion.div>
        <motion.div className="mini-card" animate={{ rotate: [5, -5, 5] }} transition={{ repeat: Infinity, duration: 3 }} style={{ backgroundColor: 'white', color: 'black' }}>Q&clubs;</motion.div>
        <motion.div className="mini-card" animate={{ rotate: [5, -5, 5] }} transition={{ repeat: Infinity, duration: 3 }} style={{ backgroundColor: 'white', color: 'Red' }}>J&hearts;</motion.div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', alignItems: 'center' }}>
        
        {/* FIX: 'navigate' ki jagah 'startSoloGame' function use karein */}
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
