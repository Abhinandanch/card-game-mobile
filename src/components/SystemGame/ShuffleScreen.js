import React, { useEffect } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update } from "firebase/database";
import { motion } from 'framer-motion';

const ShuffleScreen = ({ gameData, roomId, user }) => {
    const shuffleSound = new Audio("/sounds/shuffle.mp3");

    useEffect(() => {
        // AI Logic: Agar system shuffler hai toh auto-start
        if (gameData.shuffler === 'system' && gameData.status === "ready_to_shuffle") {
            setTimeout(() => handleShuffle(), 1500);
        }
    }, [gameData.status]);

    const handleShuffle = async () => {
        shuffleSound.play().catch(e => console.log(e));
        
        const suits = ['♥', '♦', '♣', '♠'], values = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
        let deck = [];
        suits.forEach(s => values.forEach(v => deck.push({ rank: v, suit: s })));
        for (let i = deck.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [deck[i], deck[j]] = [deck[j], deck[i]];
        }

        await update(ref(db, `multiplayerSessions/${roomId}`), { status: "shuffling" });

        setTimeout(() => {
            update(ref(db, `multiplayerSessions/${roomId}`), { 
                deck, status: "selector_picking", currentIndex: 0 
            });
        }, 3000);
    };

    return (
        <div className="screen-center">
            {gameData.status === "shuffling" ? (
                <div className="anim-container">
                    <div className="deck-stack">
                        {[1, 2, 3, 4].map(i => (
                            <motion.div key={i} className="card-back" 
                                animate={{ x: i % 2 === 0 ? [-40, 40, -40] : [40, -40, 40], rotate: i * 5 }}
                                transition={{ repeat: Infinity, duration: 0.8 }}
                            >🎴</motion.div>
                        ))}
                    </div>
                    <p className="status-txt">MIXING DECK...</p>
                </div>
            ) : (
                <div className="ready-box">
                    <h2>{gameData.shuffler === user.uid ? "YOUR TURN TO SHUFFLE" : "SYSTEM IS PREPARING..."}</h2>
                    {gameData.shuffler === user.uid && 
                        <button className="gold-btn" onClick={handleShuffle}>SHUFFLE NOW</button>
                    }
                </div>
            )}
            <style>{`
                .screen-center { height: 100%; display: flex; align-items: center; justify-content: center; text-align: center; }
                .deck-stack { position: relative; width: 80px; height: 110px; margin-bottom: 30px; margin-left: auto; margin-right: auto; }
                .card-back { position: absolute; inset: 0; background: white; border-radius: 8px; font-size: 3rem; display: flex; align-items: center; justify-content: center; box-shadow: 0 5px 15px rgba(0,0,0,0.5); }
                .status-txt { color: #f39c12; font-weight: bold; letter-spacing: 2px; }
                .gold-btn { background: #f39c12; color: #000; border: none; padding: 15px 40px; border-radius: 50px; font-weight: 900; cursor: pointer; margin-top: 20px; width: 80vw; max-width: 250px; }
            `}</style>
        </div>
    );
};
export default ShuffleScreen;
