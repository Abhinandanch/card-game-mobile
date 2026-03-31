import React from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update } from "firebase/database";
import { motion } from 'framer-motion';

const SelectionScreen = ({ gameData, roomId, isSelector }) => {
    
    const selectCard = async (cardIdx) => {
        if (!isSelector) return;

        // POP SOUND EFFECT
        const popSound = new Audio('/sounds/pop.mp3');
        popSound.play().catch(e => console.log("Audio play error:", e));
        
        await update(ref(db, `multiplayerSessions/${roomId}`), {
            p1SelectedCard: gameData.deck[cardIdx],
            status: "betting",
            isCardRevealed: false
        });
    };

    return (
        <div className="game-screen-main" style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: '40px',
            minHeight: '100vh',
            width: '100%'
        }}>
            <h2 className="shuffle-text" style={{
                marginBottom: '20px', 
                textAlign: 'center',
                fontSize: 'clamp(1.2rem, 5vw, 2rem)',
                padding: '0 10px',
                color: '#FFD700'
            }}>
                {isSelector ? "SELECT YOUR TARGET CARD" : "WAITING FOR SELECTION..."}
            </h2>
            
            <div className="cards-grid-52">
                {[...Array(52)].map((_, i) => (
                    <motion.div 
                        key={i} 
                        className="card-item"
                        whileHover={isSelector ? { scale: 1.2, rotate: 5 } : {}}
                        whileTap={isSelector ? { scale: 0.9 } : {}}
                        onClick={() => selectCard(i)}
                    >
                        🎴
                    </motion.div>
                ))}
            </div>

            <style>
                {`
                    .cards-grid-52 {
                        display: grid;
                        grid-template-columns: repeat(13, 1fr); 
                        gap: 10px;
                        padding: 15px;
                        width: 95vw;
                        max-width: 1200px;
                        margin: 0 auto;
                        overflow-y: auto;
                        background: rgba(255,255,255,0.05);
                        border-radius: 15px;
                        border: 1px solid rgba(255, 215, 0, 0.1);
                    }

                    .card-item {
                        font-size: 2.5rem;
                        cursor: ${isSelector ? 'pointer' : 'default'};
                        text-align: center;
                        filter: ${isSelector ? 'none' : 'grayscale(1) opacity(0.5)'};
                        transition: filter 0.3s ease;
                    }

                    @media (max-width: 1024px) {
                        .cards-grid-52 { grid-template-columns: repeat(8, 1fr); gap: 8px; }
                        .card-item { font-size: 2.2rem; }
                    }

                    @media (max-width: 600px) {
                        .cards-grid-52 {
                            grid-template-columns: repeat(5, 1fr);
                            gap: 5px;
                            padding: 10px;
                            max-height: 60vh;
                        }
                        .card-item { font-size: 1.8rem; }
                        .game-screen-main { padding-top: 20px !important; }
                    }

                    @media (max-width: 380px) {
                        .cards-grid-52 { grid-template-columns: repeat(4, 1fr); }
                    }
                `}
            </style>
        </div>
    );
};

export default SelectionScreen;
