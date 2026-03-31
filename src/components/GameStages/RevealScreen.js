import React, { useState } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update, increment, push, child } from "firebase/database";
import { motion } from 'framer-motion';

const RevealScreen = ({ gameData, roomId, isShuffler }) => {
    const currentIndex = gameData.currentIndex || 0;
    const [localWinner, setLocalWinner] = useState(null);
    const getCardColor = (suit) => (suit === '♥' || suit === '♦' ? '#ff4444' : '#111');

    const revealNext = async () => {
        if (!isShuffler || gameData.status !== "playing" || localWinner) return;
        
        const nextIdx = currentIndex + 1;
        const currentCard = gameData.deck[currentIndex];
        const updates = {};
        updates[`multiplayerSessions/${roomId}/currentIndex`] = nextIdx;

        if (currentCard.rank === gameData.p1SelectedCard.rank) {
            setLocalWinner(true);
            const selectorUid = gameData.shuffler === gameData.p1.uid ? gameData.p2.uid : gameData.p1.uid;
            const winnerUid = (nextIdx % 2 !== 0) ? selectorUid : gameData.shuffler;
            const winnerName = winnerUid === gameData.p1.uid ? gameData.p1.name : gameData.p2.name;

            setTimeout(async () => {
                const finalUpdates = {};
                
                // --- HISTORY LOGGING FOR WINNER ---
                const winHistoryKey = push(child(ref(db), `points_history`)).key;
                finalUpdates[`points_history/${winnerUid}/${winHistoryKey}`] = {
                    amount: gameData.betAmount,
                    reason: `Battle Victory: Room ${roomId.slice(-4)}`,
                    timestamp: Date.now()
                };

                finalUpdates[`multiplayerSessions/${roomId}/status`] = "result";
                finalUpdates[`multiplayerSessions/${roomId}/winner`] = winnerName;
                finalUpdates[`multiplayerSessions/${roomId}/lastWinnerId`] = winnerUid;
                finalUpdates[`users/${winnerUid}/points`] = increment(gameData.betAmount);
                await update(ref(db), finalUpdates);
            }, 1500);
        }
        await update(ref(db), updates);
    };

    const revealedCards = gameData.deck.slice(0, currentIndex).map((c, i) => ({
        ...c, pos: (i + 1) % 2 !== 0 ? "TOP" : "BOTTOM"
    }));

    const toggleReveal = () => {
        if (!gameData.isCardRevealed) {
            update(ref(db, `multiplayerSessions/${roomId}`), { isCardRevealed: true });
        }
    };

    return (
        <div className="arena-root">
            <div className="pot-display-ui">💰 POT: {gameData.betAmount} PTS</div>
            <div className="zone top-zone">
                <div className="player-label">{gameData.shuffler === gameData.p1.uid ? gameData.p2.name : gameData.p1.name}</div>
                <div className="card-slot">
                    {revealedCards.filter(c => c.pos === "TOP").slice(-1).map((c, i) => (
                        <motion.div key={i} initial={{y:-30, opacity:0}} animate={{y:0, opacity:1}} className="classic-card" style={{ color: getCardColor(c.suit) }}>{c.rank}{c.suit}</motion.div>
                    ))}
                </div>
            </div>
            <div className="center-deck">
                <div className="target-wrapper" onClick={toggleReveal} style={{ cursor: 'pointer' }}>
                    <p className="target-label">TARGET CARD (CLICK TO SEE)</p>
                    <motion.div whileTap={{ scale: 0.95 }} className="classic-card target-card-main" style={{ color: (gameData.isCardRevealed || gameData.status === "result") ? getCardColor(gameData.p1SelectedCard?.suit) : '#FFD700', background: (gameData.isCardRevealed || gameData.status === "result") ? '#fff' : '#1a1a1a', borderColor: '#FFD700', borderWidth: '3px', borderStyle: (gameData.isCardRevealed || gameData.status === "result") ? 'solid' : 'dashed' }}>
                        {(gameData.isCardRevealed || gameData.status === "result") ? `${gameData.p1SelectedCard?.rank}${gameData.p1SelectedCard?.suit}` : "❓"}
                    </motion.div>
                </div>
            </div>
            <div className="zone bottom-zone">
                <div className="card-slot">
                    {revealedCards.filter(c => c.pos === "BOTTOM").slice(-1).map((c, i) => (
                        <motion.div key={i} initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} className="classic-card" style={{ color: getCardColor(c.suit) }}>{c.rank}{c.suit}</motion.div>
                    ))}
                </div>
                {isShuffler && gameData.status === "playing" && !localWinner && (
                    <motion.button whileTap={{ scale: 0.9 }} className="reveal-btn-main" onClick={revealNext}>REVEAL NEXT</motion.button>
                )}
                <div className="player-label highlight">{gameData.shuffler === gameData.p1.uid ? gameData.p1.name : gameData.p2.name}</div>
            </div>
            <style>{`.arena-root { height: 100vh; width: 100vw; background: #0a0a0a; display: flex; flex-direction: column; justify-content: space-between; padding: 60px 20px; color: white; overflow: hidden; position: relative; } .pot-display-ui { position: absolute; top: 25px; width: 100%; text-align: center; color: #FFD700; font-weight: bold; letter-spacing: 1px; font-size: 1.1rem; } .classic-card { width: 85px; height: 120px; background: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 2.2rem; font-weight: bold; border: 1px solid #ddd; box-shadow: 0 10px 25px rgba(0,0,0,0.5); } .target-card-main { transition: all 0.3s ease; box-shadow: 0 0 15px rgba(255, 215, 0, 0.3); } .target-label { font-size: 0.65rem; color: #FFD700; margin-bottom: 10px; text-align: center; letter-spacing: 1.5px; font-weight: bold; } .zone { display: flex; flex-direction: column; align-items: center; gap: 15px; } .player-label { font-size: 0.9rem; letter-spacing: 1.5px; opacity: 0.6; text-transform: uppercase; } .player-label.highlight { color: #4ecca3; opacity: 1; font-weight: bold; } .center-deck { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 40px; } .reveal-btn-main { background: #4ecca3; color: black; border: none; padding: 18px 30px; border-radius: 15px; font-weight: 800; font-size: 1.1rem; cursor: pointer; box-shadow: 0 8px 20px rgba(78,204,163,0.4); text-transform: uppercase; } @media (max-height: 700px) { .classic-card { width: 75px; height: 105px; font-size: 1.8rem; } .center-deck { gap: 25px; } .arena-root { padding: 40px 20px; } }`}</style>
        </div>
    );
};
export default RevealScreen;
