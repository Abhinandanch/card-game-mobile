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
                <div className="player-label highlight">
                    {gameData.shuffler === gameData.p1.uid ? gameData.p1.name : gameData.p2.name}
                    </div>
            </div>
<style>{`
  .arena-root { 
    height: 100dvh; /* dynamic viewport height use karein */
    width: 100vw; 
    background: #0a0a0a; 
    display: flex; 
    flex-direction: column; 
    justify-content: space-around; /* space-between ki jagah around behtar hai */
    padding: 10px 0; /* padding thodi kam karein */
    color: white; 
    overflow: hidden; 
    position: relative; 
  }

  .pot-display-ui { 
    position: relative; /* absolute ki jagah relative karein taaki space le sake */
    margin-top: 10px;
    width: 100%; 
    text-align: center; 
    color: #FFD700; 
    font-weight: bold; 
    font-size: 1rem; 
  }

  .classic-card { 
    width: 70px; /* mobile ke liye size thoda chhota */
    height: 100px; 
    background: white; 
    border-radius: 8px; 
    display: flex; 
    align-items: center; 
    justify-content: center; 
    font-size: 1.8rem; 
    font-weight: bold; 
    box-shadow: 0 5px 15px rgba(0,0,0,0.5); 
  }

  .zone { 
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    gap: 8px; 
    width: 100%;
  }

  .center-deck { 
    display: flex; 
    flex-direction: column; 
    align-items: center; 
    justify-content: center; 
    gap: 15px; 
  }

  .reveal-btn-main { 
    background: #4ecca3; 
    color: black; 
    border: none; 
    padding: 12px 25px; /* mobile ke liye thoda chhota padding */
    border-radius: 12px; 
    font-weight: 800; 
    font-size: 1rem; 
    cursor: pointer; 
    box-shadow: 0 5px 15px rgba(78,204,163,0.4); 
    text-transform: uppercase;
    margin-top: 5px;
    z-index: 10;
  }

  /* Screen height kam hone par layout aur compact ho jaye */
  @media (max-height: 650px) {
    .classic-card { width: 60px; height: 85px; font-size: 1.5rem; }
    .player-label { font-size: 0.75rem; }
    .reveal-btn-main { padding: 10px 20px; font-size: 0.9rem; }
  }
`}</style>
        </div>
    );
};
export default RevealScreen;
