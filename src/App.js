import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Home';
import Signup from './components/Signup';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import Navbar from './components/Navbar';
import { auth, db } from './firebase/dbConfig'; // db add kiya points fetch ke liye
import { ref, onValue } from 'firebase/database';
import PointsHistory from './components/PointsHistory';
import TeamInfo from './components/TeamInfo';

import MultiplayerLobby from './components/GameStages/MultiplayerLobby';
import MultiplayerGame from './components/GameStages/MultiplayerGame';
import './App.css';
import Settings from './pages/Settings';
import SystemGame from './components/SystemGame/SystemGame'; //

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      if (firebaseUser) {
        // Realtime DB se user ke points aur name fetch karein taaki game mein use ho sakein
        const userRef = ref(db, `users/${firebaseUser.uid}`);
        onValue(userRef, (snapshot) => {
          if (snapshot.exists()) {
            setUser({ ...firebaseUser, ...snapshot.val() });
          } else {
            setUser(firebaseUser);
          }
          setLoading(false);
        });
      } else {
        setUser(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="page-container"><h1>Loading Realm...</h1></div>;

  return (
    <Router>
      <Navbar />
      <div className="App">
        <Routes>
          <Route path="/" element={<Home user={user} />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/points-history" element={<PointsHistory />} />
          <Route path="/team-info" element={<TeamInfo />} />
          <Route path="/dashboard" element={user ? <Dashboard /> : <Login />} />
          
       
          

          {/* Multiplayer Lobby Route */}
          <Route path="/multiplayer-lobby" element={user ? <MultiplayerLobby user={user} /> : <Login />} />

          {/* Multiplayer Battle Room Route */}
          <Route path="/multiplayer-game/:roomId" element={user ? <MultiplayerGame user={user} /> : <Login />} />
        <Route path="/settings" element={<Settings />} />
        {/* Purane Routes... */}
        <Route path="/settings" element={<Settings />} />

        {/* --- FIXED SYSTEM GAME ROUTES --- */}
          {/* 1. Bina ID wala link jo aap use karna chahte hain */}
          <Route 
        path="/system-game" 
        element={user ? <SystemGame user={user} /> : <Login />} 
          />

{/* 2. ID wala link (Dono rakhna sahi hai) */}
<Route 
  path="/system-game/:roomId" 
  element={user ? <SystemGame user={user} /> : <Login />} 
/>

        </Routes>
      </div>
    </Router>
  );
}

export default App;
