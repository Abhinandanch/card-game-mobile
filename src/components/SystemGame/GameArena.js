import React, { useEffect, useState } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update, increment, push, child } from "firebase/database";
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const GameArena = ({ gameData, roomId, user }) => {
    const [localWinner, setLocalWinner] = useState(null);
    const currentIndex = gameData.currentIndex || 0;
    const navigate = useNavigate();

    // Sound Effects
    const winSound = new Audio('/sounds/win.mp3');
    const clickSound = new Audio('/sounds/click.mp3');

    // AI AUTO-REVEAL: Agar System Shuffler hai toh wo khud reveal karega
    useEffect(() => {
        if (gameData.status === "playing" && gameData.shuffler === 'system' && !localWinner) {
            const timer = setTimeout(() => revealNext(), 1200);
            return () => clearTimeout(timer);
        }
    }, [currentIndex, gameData.status]);

    // Is function ko GameArena.js mein replace karein
const revealNext = async () => {
    // Basic checks taaki game crash na ho
    if (gameData.status !== "playing" || localWinner || !gameData.deck) return;
    
    clickSound.play().catch(() => {});
    
    const currentIndex = gameData.currentIndex || 0;
    const currentCard = gameData.deck[currentIndex];
    const targetCard = gameData.p1SelectedCard;

    // 1. Pehle index ko update karein taaki card screen par dikhe
    const nextIdx = currentIndex + 1;
    const updates = {};
    updates[`multiplayerSessions/${roomId}/currentIndex`] = nextIdx;

    // 2. Check karein Match hua ya nahi (Rank comparison)
    if (currentCard.rank === targetCard.rank) {
        setLocalWinner(true); // Local state lock karein taaki aur click na ho

        // Match Logic: 
        // Agar card 1, 3, 5... (Odd) hai toh Selector ka card hai
        // Agar card 2, 4, 6... (Even) hai toh Shuffler ka card hai
        const isOddCard = (nextIdx % 2 !== 0);
        const winnerUid = isOddCard ? gameData.selector : gameData.shuffler;
        const winnerName = winnerUid === 'system' ? "SYSTEM AI" : (user.displayName || "YOU");

        // 1 Second wait karein taaki user match dekh sake
        setTimeout(async () => {
            winSound.play().catch(() => {});
            
            const finalUpdates = {};
            
            // Winner points update (Sirf agar User jeeta ho)
            if (winnerUid !== 'system') {
                const winKey = push(child(ref(db), `points_history`)).key;
                finalUpdates[`points_history/${winnerUid}/${winKey}`] = { 
                    amount: gameData.betAmount || 100, 
                    reason: `Solo Victory`, 
                    timestamp: Date.now() 
                };
                finalUpdates[`users/${winnerUid}/points`] = increment(gameData.betAmount || 100);
            }

            finalUpdates[`multiplayerSessions/${roomId}/status`] = "result";
            finalUpdates[`multiplayerSessions/${roomId}/winner`] = winnerName;
            finalUpdates[`multiplayerSessions/${roomId}/lastWinnerId`] = winnerUid;
            
            await update(ref(db), finalUpdates);
        }, 1200);
    }

    // Firebase update trigger
    await update(ref(db), updates);
};


    const handlePlayAgain = async () => {
        clickSound.play().catch(() => {});
        // Winner Shuffles Next Logic
        const nextShuffler = gameData.lastWinnerId;
        const nextSelector = nextShuffler === 'system' ? user.uid : 'system';

        await update(ref(db, `multiplayerSessions/${roomId}`), {
            status: "ready_to_shuffle",
            shuffler: nextShuffler,
            selector: nextSelector,
            currentIndex: 0,
            p1SelectedCard: null,
            winner: null,
            isCardRevealed: false
        });
        setLocalWinner(null);
    };

    const getCardColor = (suit) => (suit === '♥' || suit === '♦' ? '#ff4444' : '#111');
    const revealedCards = gameData.deck.slice(0, currentIndex).map((c, i) => ({
        ...c, pos: (i + 1) % 2 !== 0 ? "TOP" : "BOTTOM"
    }));

    return (
        <div className="arena-root">
            {/* Header: Pot & Exit */}
            <div className="pot-ui">💰 POT: {gameData.betAmount || 100}</div>

            {/* Top Zone (Selector) */}
            <div className="zone top-player">
                <span className="name-tag">{gameData.selector === 'system' ? "SYSTEM" : "YOU"}</span>
                <div className="slot">
                    {revealedCards.filter(c => c.pos === "TOP").slice(-1).map((c, i) => (
                        <motion.div key={i} initial={{y:-20, opacity:0}} animate={{y:0, opacity:1}} className="card-face" style={{color: getCardColor(c.suit)}}>{c.rank}{c.suit}</motion.div>
                    ))}
                </div>
            </div>

            {/* Center: Target Card */}
<div className="center-table">
    <div 
        className="target-card-box" 
        onClick={() => {
            // Click karne par current state ko ulta (toggle) kar dega
            const currentRevealStatus = gameData.isCardRevealed || false;
            update(ref(db, `multiplayerSessions/${roomId}`), {
                isCardRevealed: !currentRevealStatus
            });
            // Halka sa click sound
            clickSound.play().catch(() => {});
        }} 
        style={{ cursor: 'pointer' }}
    >
        <small>{gameData.isCardRevealed ? "REVEALED" : ""}</small>
        
        <motion.div 
            whileTap={{ scale: 0.9 }}
            className={`card-face target ${gameData.isCardRevealed || gameData.status === 'result' ? 'show' : ''}`}
            style={{
                // Agar revealed hai toh white background, warna dark
                background: (gameData.isCardRevealed || gameData.status === 'result') ? '#fff' : '#1a1a2e',
                color: (gameData.isCardRevealed || gameData.status === 'result') ? getCardColor(gameData.p1SelectedCard?.suit) : 'gold',
                border: (gameData.isCardRevealed || gameData.status === 'result') ? '1.5px solid #ddd' : '2px dashed gold'
            }}
        >
            {(gameData.isCardRevealed || gameData.status === 'result') 
                ? `${gameData.p1SelectedCard?.rank}${gameData.p1SelectedCard?.suit}` 
                : "❓"}
        </motion.div>
    </div>
</div>


            {/* Bottom Zone (Shuffler) */}
            <div className="zone bottom-player">
                <div className="slot">
                    {revealedCards.filter(c => c.pos === "BOTTOM").slice(-1).map((c, i) => (
                        <motion.div key={i} initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} className="card-face" style={{color: getCardColor(c.suit)}}>{c.rank}{c.suit}</motion.div>
                    ))}
                </div>
                {gameData.shuffler === user.uid && gameData.status === "playing" && !localWinner && (
                    <button className="reveal-btn" onClick={revealNext}>REVEAL NEXT</button>
                )}
                <span className="name-tag highlight">{gameData.shuffler === 'system' ? "SYSTEM" : "YOU"}</span>
            </div>

            {/* Result Overlay */}
            <AnimatePresence>
                {gameData.status === "result" && (
                    <motion.div className="res-overlay" initial={{opacity:0}} animate={{opacity:1}}>
                        <div className="res-card">
                            <h2 style={{color: gameData.lastWinnerId === 'system' ? '#ff4444' : 'gold'}}>{gameData.winner} WON!</h2>
                            <p>Winner Shuffles Next Round</p>
                            <button className="play-again-btn" onClick={handlePlayAgain}>PLAY AGAIN</button>
                             <button 
                    className="exit-btn" 
                    onClick={() => navigate('/')}
                    style={{
                        marginTop: '15px',
                        background: 'transparent',
                        color: '#ff4444',
                        border: '1px solid #ff4444',
                        padding: '10px 25px',
                        borderRadius: '25px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        width: '100%',
                        display: 'block'
                    }}
                >
                    EXIT TO HOME
                </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <style>{`
                .arena-root { height: 100%; display: flex; flex-direction: column; justify-content: space-between; padding: clamp(40px, 10vh, 80px) 20px; }
                .pot-ui { position: absolute; top: 15px; left: 50%; transform: translateX(-50%); color: gold; font-weight: 900; letter-spacing: 1.5px; z-index: 10; }
                .zone { display: flex; flex-direction: column; align-items: center; gap: 10px; }
                .name-tag { font-size: 0.7rem; letter-spacing: 2px; opacity: 0.5; text-transform: uppercase; }
                .name-tag.highlight { opacity: 1; color: #4ecca3; font-weight: bold; }
                .slot { width: 80px; height: 110px; border: 1px solid rgba(255,255,255,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center; }
                .card-face { width: 75px; height: 105px; background: white; border-radius: 8px; color: black; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: bold; box-shadow: 0 5px 15px rgba(0,0,0,0.5); }
                .card-face.target { background: #1a1a2e; border: 2px dashed gold; color: gold; font-size: 1.2rem; transition: 0.3s; }
                .card-face.target.show { background: white; border: 1.5px solid #ddd; font-size: 1.8rem; }
                .target-card-box { text-align: center; }
                .target-card-box small { font-size: 0.5rem; color: gold; letter-spacing: 2px; display: block; margin-bottom: 5px; }
                .reveal-btn { background: #4ecca3; color: black; border: none; padding: 12px 25px; border-radius: 12px; font-weight: 900; cursor: pointer; margin: 10px 0; }
                .res-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: flex; align-items: center; justify-content: center; z-index: 1000; }
                .res-card { background: #161625; padding: 40px 30px; border-radius: 20px; border: 2px solid gold; text-align: center; width: 85%; max-width: 320px; }
                .play-again-btn { width: 100%; margin-top: 20px; padding: 12px; background: gold; color: black; border: none; border-radius: 10px; font-weight: bold; cursor: pointer; text-transform: uppercase; }
            `}</style>
        </div>
    );
};
export default GameArena;
