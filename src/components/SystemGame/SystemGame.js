import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../firebase/dbConfig';
import { ref, onValue } from "firebase/database";

// Sub-components import karenge
import RoleChoice from './RoleChoice';
import ShuffleScreen from './ShuffleScreen';
import SelectionGrid from './SelectionGrid';
import GameArena from './GameArena';

const SystemController = ({ user: propUser }) => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [gameData, setGameData] = useState(null);

    // FIX: Agar login wala user (propUser) nahi hai, toh dummy 'guest' user ban jaye
    const user = propUser || { uid: 'guest_player', displayName: 'Guest' };

    useEffect(() => {
        // Login check (if !user return) humne pehle hi hata diya hai
        const gameRef = ref(db, `multiplayerSessions/${roomId}`);
        const unsubscribe = onValue(gameRef, (snap) => {
            if (snap.exists()) {
                setGameData(snap.val());
            } 
        });
        return () => unsubscribe();
    }, [roomId, navigate]);

    if (!gameData) return <div className="loading">LOADING GAME...</div>;

    // Status ke hisab se component switch karega (Logic bilkul same hai)
    return (
        <div className="system-game-container">
            {gameData.status === "matched" && <RoleChoice roomId={roomId} user={user} />}
            
            {(gameData.status === "ready_to_shuffle" || gameData.status === "shuffling") && 
                <ShuffleScreen gameData={gameData} roomId={roomId} user={user} />}
            
            {gameData.status === "selector_picking" && 
                <SelectionGrid gameData={gameData} roomId={roomId} user={user} />}
            
            {(gameData.status === "playing" || gameData.status === "result") && 
                <GameArena gameData={gameData} roomId={roomId} user={user} />}

            <style>{`
                .system-game-container { 
                    width: 100vw; height: 100dvh; background: #0a0a12; 
                    overflow: hidden; position: relative; color: white;
                }
                .loading { height: 100vh; display: flex; justify-content: center; align-items: center; color: gold; }
            `}</style>
        </div>
    );
};

export default SystemController;
