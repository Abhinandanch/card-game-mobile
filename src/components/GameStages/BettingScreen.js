import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, update, increment, push, child, onValue } from "firebase/database";
import { motion } from 'framer-motion';

const BettingScreen = ({ gameData, roomId, user }) => {
    const [betInput, setBetInput] = useState(gameData.proposedBet || 50);
    const [p1LivePoints, setP1LivePoints] = useState(0);
    const [p2LivePoints, setP2LivePoints] = useState(0);

    useEffect(() => {
        const p1Ref = ref(db, `users/${gameData.p1.uid}/points`);
        const p2Ref = ref(db, `users/${gameData.p2.uid}/points`);
        const unp1 = onValue(p1Ref, (s) => setP1LivePoints(s.val() || 0));
        const unp2 = onValue(p2Ref, (s) => setP2LivePoints(s.val() || 0));
        return () => { unp1(); unp2(); };
    }, [gameData.p1.uid, gameData.p2.uid]);

    const isP1 = gameData.p1.uid === user.uid;

    // --- NAME FIX: Checking all possible fields from Lobby/User ---
    const p1Name = gameData.p1.name || gameData.p1.displayName || `User_${gameData.p1.uid.slice(0,4)}`;
    const p2Name = gameData.p2.name || gameData.p2.displayName || `User_${gameData.p2.uid.slice(0,4)}`;
    
    const myCurrentPoints = isP1 ? p1LivePoints : p2LivePoints;

    const handleAction = async (actionType) => {
        const amount = parseInt(betInput) || 0;

        if (actionType === 'PROPOSE') {
            if (amount > myCurrentPoints) return alert("Insufficient Balance!");
            await update(ref(db, `multiplayerSessions/${roomId}`), {
                proposedBet: amount,
                lastProposer: user.uid,
                betStatus: "waiting_approval"
            });
        } 
        else if (actionType === 'ACCEPT') {
            const finalAmount = gameData.proposedBet;
            if (p1LivePoints < finalAmount || p2LivePoints < finalAmount) {
                alert("One player doesn't have enough points!");
                return;
            }
            const updates = {};
            const historyKey = push(child(ref(db), `points_history`)).key;
            updates[`users/${gameData.p1.uid}/points`] = increment(-finalAmount);
            updates[`users/${gameData.p2.uid}/points`] = increment(-finalAmount);
            updates[`multiplayerSessions/${roomId}/betAmount`] = finalAmount * 2;
            updates[`multiplayerSessions/${roomId}/status`] = "playing";
            updates[`multiplayerSessions/${roomId}/betStatus`] = "confirmed";
            await update(ref(db), updates);
        }
        // --- NEW: SKIP/CANCEL LOGIC ---
        else if (actionType === 'SKIP') {
            await update(ref(db, `multiplayerSessions/${roomId}`), {
                betAmount: 0,
                status: "playing",
                betStatus: "skipped"
            });
        }
    };

    const isWaitingForMe = gameData.betStatus === "waiting_approval" && gameData.lastProposer !== user.uid;
    const isWaitingForThem = gameData.betStatus === "waiting_approval" && gameData.lastProposer === user.uid;

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="betting-container-fixed">
            <div className="bet-card-premium">
                <div className="balance-header">
                    <div className="bal-tag">{p1Name}: {p1LivePoints}</div>
                    
                    <div className="bal-tag">{p2Name}: {p2LivePoints}</div>
                </div>
                <div className="bet-content">
                    <h3 className="bet-title">SET THE STAKES</h3>
                    <div className="input-group">
                        <label>Your Points: {myCurrentPoints}</label>
                        <input type="number" className="bet-input" value={betInput} disabled={isWaitingForThem} 
                            onChange={(e) => {
                                const val = e.target.value;
                                if (val === "") setBetInput("");
                                else setBetInput(parseInt(val) > myCurrentPoints ? myCurrentPoints : parseInt(val));
                            }} 
                        />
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
                            <div className="waiting-ui"><p>Waiting for Opponent...</p></div>
                        ) : (
                            <button className="btn-propose" onClick={() => handleAction('PROPOSE')}>SEND PROPOSAL</button>
                        )}
                        <p className="skip-text" onClick={() => handleAction('SKIP')}>Continue without betting</p>
                    </div>
                </div>
            </div>
            <style>{`
                .betting-container-fixed { display: flex; justify-content: center; align-items: center; height: 100vh; width: 100vw; position: fixed; top: 0; left: 0; background: #0b0e11; z-index: 3000; }
                .bet-card-premium { background: #1c1f26; border-radius: 20px; width: 90%; max-width: 400px; overflow: hidden; border: 1px solid #2d333b; }
                .balance-header { display: flex; justify-content: space-between; align-items: center; background: #2d333b; padding: 12px 15px; color: #4ecca3; font-weight: bold; font-size: 0.85rem; }
                .skip-btn-mini { background: #e74c3c; color: white; border: none; padding: 4px 8px; border-radius: 4px; font-size: 0.7rem; cursor: pointer; font-weight: 800; }
                .bet-content { padding: 25px 20px; text-align: center; }
                .bet-title { color: #fff; margin-bottom: 20px; letter-spacing: 1px; font-size: 1.2rem; }
                .bet-input { width: 100%; background: #0b0e11; border: 2px solid #3f51b5; border-radius: 10px; padding: 12px; color: #fff; font-size: 1.4rem; text-align: center; outline: none; }
                .btn-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
                .btn-accept { background: #4ecca3; color: #000; border: none; padding: 15px; border-radius: 8px; font-weight: 800; cursor: pointer; }
                .btn-counter { background: transparent; color: #fff; border: 1px solid #4ecca3; padding: 15px; border-radius: 8px; cursor: pointer; }
                .btn-propose { width: 100%; background: #3f51b5; color: #fff; border: none; padding: 15px; border-radius: 10px; font-weight: bold; cursor: pointer; }
                .offer-bubble { background: #2d333b; padding: 10px; border-radius: 8px; color: #fff; margin-bottom: 10px; }
                .skip-text { color: #848d97; font-size: 0.8rem; margin-top: 15px; cursor: pointer; text-decoration: underline; }
                .bal-tag { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
            `}</style>
        </motion.div>
    );
};
export default BettingScreen;
