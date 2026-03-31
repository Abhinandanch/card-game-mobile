import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../firebase/dbConfig';
import { ref, onValue, update } from "firebase/database";
import { motion, AnimatePresence } from 'framer-motion';

// Sub-Components
import ShuffleScreen from './ShuffleScreen';
import SelectionScreen from './SelectionScreen';
import BettingScreen from './BettingScreen';
import RevealScreen from './RevealScreen';
import ResultScreen from './ResultScreen';

const MultiplayerGame = ({ user }) => {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const [gameData, setGameData] = useState(null);
    const [userPoints, setUserPoints] = useState(0);

    useEffect(() => {
        if (!user) return;

        const userRef = ref(db, `users/${user.uid}/points`);
        onValue(userRef, (s) => setUserPoints(s.val() || 0));

        const gameRef = ref(db, `multiplayerSessions/${roomId}`);
        const unsubscribe = onValue(gameRef, (snap) => {
            if (snap.exists()) {
                const data = snap.val();
                setGameData(data);
                if (data.status === "exited") navigate('/');
            } else {
                navigate('/');
            }
        });

        return () => unsubscribe();
    }, [roomId, user, navigate]);

    if (!gameData) return <div className="loading-screen">LOADING BATTLE...</div>;

    const isShuffler = gameData.shuffler === user.uid;
    const isSelector = !isShuffler;

    const handleExit = () => {
        if(window.confirm("Do you want to exit the game?")) {
            update(ref(db, `multiplayerSessions/${roomId}`), { status: "exited" });
        }
    };

    return (
        <div className="game-screen-main">
            {/* --- Persistent Game Navbar --- */}
            <nav className="game-internal-nav">
                <div className="pts-box">💰 {userPoints} PTS</div>
                <div className="game-title-mini">CARD BATTLE</div>
                <button className="game-exit-btn" onClick={handleExit}>EXIT</button>
            </nav>

            {/* --- Dynamic Screens Area --- */}
            <main className="game-content-area">
                <AnimatePresence mode="wait">
                    {gameData.status === "matched" || gameData.status === "shuffling" ? (
                        <ShuffleScreen key="shuffle" gameData={gameData} roomId={roomId} isShuffler={isShuffler} />
                    ) : gameData.status === "selector_picking" ? (
                        <SelectionScreen key="selection" gameData={gameData} roomId={roomId} isSelector={isSelector} />
                    ) : gameData.status === "betting" ? (
                        <BettingScreen key="betting" gameData={gameData} roomId={roomId} user={user} />
                    ) : gameData.status === "playing" ? (
                        <RevealScreen key="playing" gameData={gameData} roomId={roomId} isShuffler={isShuffler} />
                    ) : gameData.status === "result" ? (
                        <ResultScreen key="result" gameData={gameData} roomId={roomId} user={user} />
                    ) : null}
                </AnimatePresence>
            </main>

            <style>
                {`
                /* Main Container Reset */
                .game-screen-main {
                    width: 100vw;
                    height: 100vh;
                    height: 100dvh;
                    background: #0f0f1a;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    position: relative;
                    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                }

                /* Fixed Navbar Styling */
                .game-internal-nav {
                    width: 100%;
                    height: 70px;
                    background: #1a1a1a;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 0 15px;
                    position: fixed;
                    top: 0;
                    z-index: 2000;
                   
                    box-shadow: 0 2px 10px rgba(0,0,0,0.5);
                }

                .pts-box {
                    color: #f39c12;
                    font-weight: 800;
                    font-size: 0.95rem;
                    background: rgba(243, 156, 18, 0.1);
                    padding: 5px 12px;
                    border-radius: 20px;
                    border: 1px solid rgba(243, 156, 18, 0.3);
                }

                .game-title-mini {
                    color: white;
                    font-size: 0.85rem;
                    letter-spacing: 2px;
                    font-weight: bold;
                    text-transform: uppercase;
                }

                .game-exit-btn {
                    background: #c0392b !important;
                    color: #ffffff !important;
                    border: 1px solid #ffffff;
                    padding: 7px 18px;
                    border-radius: 8px;
                    font-size: 0.85rem;
                    font-weight: 900;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    text-transform: uppercase;
                    transition: transform 0.2s, background 0.2s;
                }

                .game-exit-btn:active {
                    transform: scale(0.95);
                }

                /* Content Area */
                .game-content-area {
                    flex: 1;
                    margin-top: 60px; /* Navbar height */
                    width: 100%;
                    position: relative;
                    display: flex;
                    justify-content: center;
                     overflow-y: auto;
                }

                /* Loading State */
                .loading-screen {
                    width: 100vw;
                    height: 100vh;
                    background: #0f0f1a;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    color: #f39c12;
                    font-weight: bold;
                    letter-spacing: 3px;
                }

                /* Responsive Mobile Adjustments */
                @media (max-width: 600px) {
                    .game-internal-nav { padding: 0 10px; height: 55px; }
                    .game-title-mini { display: none; } /* Hide title on small phones for space */
                    .pts-box { font-size: 0.85rem; padding: 4px 10px; }
                    .game-exit-btn { padding: 6px 12px; font-size: 0.75rem; }
                    .game-content-area { margin-top: 55px; }
                }
                `}
            </style>
        </div>
    );
};

export default MultiplayerGame;
