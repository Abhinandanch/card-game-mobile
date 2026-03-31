import React, { useState } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update, increment, push, child } from "firebase/database";
import { motion } from 'framer-motion';

const BettingScreen = ({ gameData, roomId, user }) => {
    const [betInput, setBetInput] = useState(gameData.proposedBet || 50);
    const isP1 = gameData.p1.uid === user.uid;
    const myPoints = isP1 ? gameData.p1.points : gameData.p2.points;

    const handleAction = async (actionType) => {
        const amount = parseInt(betInput);

        if (gameData.p1.points < amount || gameData.p2.points < amount) {
            const lowPlayer = gameData.p1.points < amount ? "Player 1" : "Player 2";
            alert(`Insufficient Balance! ${lowPlayer} does not have enough points.`);
            return;
        }

        const updates = {};
        
        if (actionType === 'PROPOSE') {
            updates[`multiplayerSessions/${roomId}/proposedBet`] = amount;
            updates[`multiplayerSessions/${roomId}/lastProposer`] = user.uid;
            updates[`multiplayerSessions/${roomId}/betStatus`] = "waiting_approval";
        } 
        else if (actionType === 'ACCEPT') {
            const finalAmount = gameData.proposedBet;
            
            // --- NEW: POINTS HISTORY LOGGING ---
            const historyKey = push(child(ref(db), `points_history`)).key;
            const timestamp = Date.now();

            // P1 History Entry
            updates[`points_history/${gameData.p1.uid}/${historyKey}`] = {
                amount: -finalAmount,
                reason: `Battle Bet: Room ${roomId.slice(-4)}`,
                timestamp: timestamp
            };
            // P2 History Entry
            updates[`points_history/${gameData.p2.uid}/${historyKey}`] = {
                amount: -finalAmount,
                reason: `Battle Bet: Room ${roomId.slice(-4)}`,
                timestamp: timestamp
            };

            updates[`users/${gameData.p1.uid}/points`] = increment(-finalAmount);
            updates[`users/${gameData.p2.uid}/points`] = increment(-finalAmount);
            updates[`multiplayerSessions/${roomId}/betAmount`] = finalAmount * 2;
            updates[`multiplayerSessions/${roomId}/status`] = "playing";
            updates[`multiplayerSessions/${roomId}/betStatus`] = "confirmed";
        }

        await update(ref(db), updates);
    };

    const isWaitingForMe = gameData.betStatus === "waiting_approval" && gameData.lastProposer !== user.uid;
    const isWaitingForThem = gameData.betStatus === "waiting_approval" && gameData.lastProposer === user.uid;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="betting-container-fixed">
            <div className="bet-card-premium">
                <div className="balance-header">
                    <div className="bal-tag">P1: {gameData.p1.points}</div>
                    <div className="vs-tag">VS</div>
                    <div className="bal-tag">P2: {gameData.p2.points}</div>
                </div>
                <div className="bet-content">
                    <h3 className="bet-title">SET THE STAKES</h3>
                    <div className="input-group">
                        <label>Bet Amount</label>
                        <input type="number" className="bet-input" value={betInput} disabled={isWaitingForThem} onChange={(e) => setBetInput(e.target.value)} />
                    </div>
                    <div className="action-footer">
                        {isWaitingForMe ? (
                            <div className="negotiation-controls">
                                <p className="offer-bubble">Offer: <span>{gameData.proposedBet} PTS</span></p>
                                <div className="btn-row">
                                    <button className="btn-accept" onClick={() => handleAction('ACCEPT')}>ACCEPT</button>
                                    <button className="btn-counter" onClick={() => handleAction('PROPOSE')}>RAISE</button>
                                </div>
                            </div>
                        ) : isWaitingForThem ? (
                            <div className="waiting-ui"><div className="pulse-loader"></div><p>Waiting for Opponent...</p></div>
                        ) : (
                            <button className="btn-propose" onClick={() => handleAction('PROPOSE')}>SEND PROPOSAL</button>
                        )}
                    </div>
                </div>
            </div>
            <style>{`.betting-container-fixed { display: flex; justify-content: center; align-items: center; height: 100vh; width: 100vw; position: fixed; top: 0; left: 0; background: #0b0e11; padding: 15px; } .bet-card-premium { background: #1c1f26; border-radius: 20px; width: 100%; max-width: 400px; overflow: hidden; box-shadow: 0 15px 35px rgba(0,0,0,0.5); border: 1px solid #2d333b; } .balance-header { display: flex; justify-content: space-around; align-items: center; background: #2d333b; padding: 15px; color: #4ecca3; font-weight: bold; } .vs-tag { color: #f44336; font-size: 0.8rem; } .bet-content { padding: 30px 20px; text-align: center; } .bet-title { color: #fff; margin-bottom: 25px; letter-spacing: 1px; } .input-group { margin-bottom: 25px; text-align: left; } .input-group label { color: #848d97; display: block; margin-bottom: 8px; font-size: 0.9rem; } .bet-input { width: 100%; background: #0b0e11; border: 2px solid #3f51b5; border-radius: 10px; padding: 12px; color: #fff; font-size: 1.4rem; text-align: center; outline: none; } .btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; } .btn-accept { background: #4ecca3; color: #000; border: none; padding: 15px; border-radius: 8px; font-weight: 800; cursor: pointer; } .btn-counter { background: transparent; color: #fff; border: 1px solid #4ecca3; padding: 15px; border-radius: 8px; cursor: pointer; } .btn-propose { width: 100%; background: #3f51b5; color: #fff; border: none; padding: 18px; border-radius: 10px; font-weight: bold; cursor: pointer; } .offer-bubble { background: #2d333b; padding: 10px; border-radius: 8px; color: #fff; margin-bottom: 15px; } .offer-bubble span { color: #ffeb3b; font-weight: bold; } @media (max-width: 400px) { .bet-card-premium { border-radius: 15px; } .bet-input { font-size: 1.1rem; } }`}</style>
        </motion.div>
    );
};
export default BettingScreen;
