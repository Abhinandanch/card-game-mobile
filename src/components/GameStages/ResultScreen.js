import React, { useEffect } from 'react';
import { db } from '../../firebase/dbConfig'; 
import { ref, update } from "firebase/database";
import { motion } from 'framer-motion';

const ResultScreen = ({ gameData, roomId }) => {
    
    // --- WIN SOUND EFFECT ---
       // --- WIN SOUND EFFECT ---
    useEffect(() => {
        const winSound = new Audio('/sounds/win.mp3');
        const playSound = () => {
            winSound.play().catch(e => console.log("Autoplay blocked by browser. Click to enable sound."));
        };
        
        playSound();

        return () => {
            winSound.pause();
            winSound.currentTime = 0;
        };
    }, []);


    const handlePlayAgain = async () => {
        // --- CLICK SOUND EFFECT ---
        const clickSound = new Audio('/sounds/click.mp3');
        clickSound.play().catch(e => console.log("Click sound error:", e));

        await update(ref(db, `multiplayerSessions/${roomId}`), {
            status: "matched",
            shuffler: gameData.lastWinnerId,
            currentIndex: 0,
            p1SelectedCard: null,
            winner: null,
            isCardRevealed: false
        });
    };

    return (
        <div className="result-wrapper-fixed">
            <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="result-card-responsive"
            >
                <div className="money-emoji">💸💸💸</div>
                
                <h2 className="winner-text">
                    {gameData.winner}
                </h2>
                
                <div className="win-badge">
                    WON: {gameData.betAmount} PTS
                </div>

                <p className="shuffle-info">WINNER SHUFFLES NEXT!</p>

                <button className="play-again-btn" onClick={handlePlayAgain}>
                    PLAY AGAIN
                </button>
            </motion.div>

            <style>
                {`
                    .result-wrapper-fixed {
                        position: fixed;
                        top: 0; left: 0;
                        width: 100%; height: 100%;
                        display: flex;
                        justify-content: center;
                        align-items: center;
                        z-index: 9999;
                        pointer-events: none;
                        padding: 20px;
                    }

                    .result-card-responsive {
                        background: #121212;
                        border: 3px solid #FFD700;
                        border-radius: 15px;
                        width: 100%;
                        max-width: 280px;
                        padding: 20px;
                        text-align: center;
                        box-shadow: 0 10px 30px rgba(0,0,0,0.9);
                        pointer-events: auto;
                        position: relative;
                    }

                    .money-emoji { font-size: 2rem; margin-bottom: 10px; }

                    .winner-text {
                        color: #FFD700;
                        font-size: 1.4rem;
                        margin: 5px 0;
                        text-transform: uppercase;
                        font-weight: 900;
                        word-wrap: break-word;
                    }

                    .win-badge {
                        background: #FFD700;
                        color: #000;
                        display: inline-block;
                        padding: 4px 15px;
                        border-radius: 20px;
                        font-weight: 800;
                        font-size: 0.85rem;
                        margin-bottom: 12px;
                    }

                    .shuffle-info { color: #bbb; font-size: 0.65rem; letter-spacing: 1px; margin-bottom: 20px; }

                    .play-again-btn {
                        width: 100%;
                        padding: 12px;
                        background: #FFD700;
                        border: none;
                        border-radius: 8px;
                        color: #000;
                        font-weight: bold;
                        font-size: 0.9rem;
                        cursor: pointer;
                        text-transform: uppercase;
                    }

                    @media (max-width: 320px) {
                        .result-card-responsive { max-width: 240px; padding: 15px; }
                        .winner-text { font-size: 1.1rem; }
                    }
                `}
            </style>
        </div>
    );
};

export default ResultScreen;
