import React from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update } from "firebase/database";
import { motion } from 'framer-motion';

const RoleChoice = ({ roomId, user }) => {
    const clickSound = new Audio('/sounds/click.mp3');

    const handleChoice = (role) => {
        clickSound.play().catch(() => {});
        update(ref(db, `multiplayerSessions/${roomId}`), {
            shuffler: role === 'shuffler' ? user.uid : 'system',
            selector: role === 'selector' ? user.uid : 'system',
            status: "ready_to_shuffle"
        });
    };

    return (
        <div className="choice-screen">
            <motion.h2 initial={{ opacity: 0 }} animate={{ opacity: 1 }}>SELECT YOUR SIDE</motion.h2>
            <div className="options">
                <button onClick={() => handleChoice('shuffler')}>
                    <i>🃏</i> <b>SHUFFLER</b> <span>You mix, System picks</span>
                </button>
                <button onClick={() => handleChoice('selector')}>
                    <i>🎯</i> <b>SELECTOR</b> <span>System mixes, You pick</span>
                </button>
            </div>
            <style>{`
                .choice-screen { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 20px; }
                .options { display: flex; gap: 15px; width: 100%; max-width: 400px; flex-direction: column; }
                button { 
                    background: #1a1a2e; border: 1px solid #f39c12; color: white; 
                    padding: 20px; border-radius: 15px; cursor: pointer;
                    display: flex; flex-direction: column; align-items: center; gap: 5px;
                }
                button:active { transform: scale(0.95); background: #f39c12; color: black; }
                i { font-size: 2.5rem; }
                b { font-size: 1.2rem; letter-spacing: 2px; }
                span { font-size: 0.7rem; opacity: 0.6; }
            `}</style>
        </div>
    );
};

export default RoleChoice;
