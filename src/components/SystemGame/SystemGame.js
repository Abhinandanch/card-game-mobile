import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../firebase/dbConfig';
import { ref, onValue } from "firebase/database";

// Sub-components import karenge
import RoleChoice from './RoleChoice';
import ShuffleScreen from './ShuffleScreen';
import SelectionGrid from './SelectionGrid';
import GameArena from './GameArena';

const SystemController = ({ user }) => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [gameData, setGameData] = useState(null);

    useEffect(() => {
        if (!user) return;
        const gameRef = ref(db, `multiplayerSessions/${roomId}`);
        const unsubscribe = onValue(gameRef, (snap) => {
            if (snap.exists()) setGameData(snap.val());
            else navigate('/');
        });
        return () => unsubscribe();
    }, [roomId, user, navigate]);

    if (!gameData) return <div className="loading">LOADING GAME...</div>;

    // Status ke hisab se component switch karega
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
