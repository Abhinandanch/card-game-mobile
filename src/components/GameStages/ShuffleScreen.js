import React, { useEffect } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update } from "firebase/database";
import { motion, AnimatePresence } from 'framer-motion';

const shuffleSound = new Audio("/sounds/shuffle.mp3");

const ShuffleScreen = ({ gameData, roomId, isShuffler }) => {

    useEffect(() => {
        if (gameData?.status === "shuffling") {
            shuffleSound.currentTime = 0;
            shuffleSound.volume = 1.0; 
            shuffleSound.loop = true;
            shuffleSound.play().catch(e => console.log("Sound error:", e));
        } else {
            shuffleSound.pause();
        }
        return () => shuffleSound.pause();
    }, [gameData?.status]);

    const handleShuffle = async () => {
        if (!isShuffler) return;

        const suits = ['♥', '♦', '♣', '♠'], 
              values = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
        let deck = []; 
        suits.forEach(s => values.forEach(v => deck.push({ rank: v, suit: s })));
        
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        await update(ref(db, `multiplayerSessions/${roomId}`), { status: "shuffling" });

        setTimeout(async () => {
            await update(ref(db, `multiplayerSessions/${roomId}`), { 
                deck: deck, 
                status: "selector_picking", 
                currentIndex: 0,
                isCardRevealed: false
            });
        }, 3000); 
    };

    // Inline Styles for centering and responsiveness
    const containerStyle = {
        position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        background: '#0f0f1a', zIndex: 100, overflow: 'hidden', padding: '20px', boxSizing: 'border-box'
    };

    const cardBoxStyle = {
        background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(10px)',
        padding: '40px 20px', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.1)',
        textAlign: 'center', width: '100%', maxWidth: '400px',
        display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.5)'
    };

    const shuffleCards = [1, 2, 3, 4];

    return (
        <div style={containerStyle}>
            <AnimatePresence mode="wait">
                {gameData?.status === "shuffling" ? (
                    <motion.div 
                        key="shuffling"
                        style={cardBoxStyle}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                    >
                        <div style={{ position: 'relative', width: '100px', height: '140px', marginBottom: '40px' }}>
                            {shuffleCards.map((i) => (
                                <motion.div
                                    key={i}
                                    style={{
                                        position: 'absolute', width: '70px', height: '100px',
                                        background: 'white', borderRadius: '8px', border: '2px solid #ddd',
                                        fontSize: '2.5rem', display: 'flex', alignItems: 'center',
                                        justifyContent: 'center', boxShadow: '0 8px 15px rgba(0,0,0,0.4)',
                                        left: '15px'
                                    }}
                                    animate={{
                                        x: i % 2 === 0 ? [-40, 40, -40] : [40, -40, 40],
                                        rotate: i % 2 === 0 ? [-10, 10, -10] : [10, -10, 10],
                                        y: [0, -5, 0]
                                    }}
                                    transition={{ repeat: Infinity, duration: 1, ease: "linear", delay: i * 0.1 }}
                                >
                                    🎴
                                </motion.div>
                            ))}
                        </div>
                        <p style={{ fontSize: '1.2rem', color: '#f39c12', fontWeight: 'bold', letterSpacing: '2px' }}>
                            MIXING DECK...
                        </p>
                    </motion.div>
                ) : (
                    <motion.div 
                        key="ready"
                        style={cardBoxStyle}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <div style={{fontSize: '4rem', marginBottom: '20px'}}>🃏</div>
                        <h2 style={{ marginBottom: '25px', color: 'white', fontSize: '1.4rem', textTransform: 'uppercase' }}>
                            {isShuffler ? "READY TO SHUFFLE?" : "WAITING FOR SHUFFLER..."}
                        </h2>
                        {isShuffler && (
                            <button 
                                onClick={handleShuffle} 
                                style={{
                                    background: '#ffa500', color: 'black', border: 'none',
                                    padding: '15px 40px', borderRadius: '50px', fontWeight: 'bold',
                                    cursor: 'pointer', fontSize: '1.1rem', boxShadow: '0 5px 15px rgba(255,165,0,0.3)'
                                }}
                            >
                                SHUFFLE NOW
                            </button>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ShuffleScreen;
