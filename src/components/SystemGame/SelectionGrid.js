import React, { useEffect } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update } from "firebase/database";
import { motion } from 'framer-motion';

const SelectionGrid = ({ gameData, roomId, user }) => {
    const popSound = new Audio('/sounds/pop.mp3');

    useEffect(() => {
        // AI Logic: Agar system selector hai toh auto-pick
        if (gameData.selector === 'system' && gameData.status === "selector_picking") {
            setTimeout(() => selectCard(Math.floor(Math.random() * 52)), 2500);
        }
    }, []);

    const selectCard = async (idx) => {
        popSound.play().catch(() => {});
        await update(ref(db, `multiplayerSessions/${roomId}`), {
            p1SelectedCard: gameData.deck[idx],
            status: "playing",
            isCardRevealed: false
        });
    };

    return (
        <div className="grid-root">
            <h3 className="title">{gameData.selector === user.uid ? "SELECT TARGET CARD" : "SYSTEM IS SELECTING..."}</h3>
            <div className="cards-scroll-area">
                <div className="grid-52">
                    {[...Array(52)].map((_, i) => (
                        <motion.div key={i} 
                            className={`mini-card ${gameData.selector === 'system' ? 'disabled' : ''}`}
                            whileTap={gameData.selector === user.uid ? { scale: 0.8 } : {}}
                            onClick={() => gameData.selector === user.uid && selectCard(i)}
                        >🎴</motion.div>
                    ))}
                </div>
            </div>
            <style>{`
                .grid-root { height: 100%; display: flex; flex-direction: column; align-items: center; padding-top: 20px; }
                .title { color: #f39c12; margin-bottom: 15px; font-size: 1rem; }
                .cards-scroll-area { width: 95%; max-width: 800px; background: rgba(255,255,255,0.03); border-radius: 20px; padding: 15px; border: 1px solid rgba(255,215,0,0.1); overflow-y: auto; max-height: 75vh; }
                .grid-52 { display: grid; grid-template-columns: repeat(auto-fill, minmax(clamp(50px, 15vw, 65px), 1fr)); gap: 10px; justify-items: center; }
                .mini-card { font-size: clamp(1.8rem, 6vw, 2.5rem); cursor: pointer; transition: 0.2s; }
                .mini-card.disabled { opacity: 0.3; cursor: not-allowed; filter: grayscale(1); }
            `}</style>
        </div>
    );
};
export default SelectionGrid;
