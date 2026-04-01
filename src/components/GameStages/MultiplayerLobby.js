import React, { useState, useEffect } from 'react';
import { db } from '../../firebase/dbConfig';
import { ref, onValue, set, update, onDisconnect, remove, get } from "firebase/database";
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const MultiplayerLobby = ({ user }) => {
    const navigate = useNavigate();
    const [status, setStatus] = useState("searching");
    const [timer, setTimer] = useState(30);
    const [roomId, setRoomId] = useState(null);

    const styles = {
        overlay: {
            position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
            background: 'radial-gradient(circle, #1a1a2e 0%, #0f0f1a 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 99999, margin: 0, padding: 0, overflow: 'hidden'
        },
        card: {
            background: 'rgba(255, 255, 255, 0.05)', backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '24px',
            padding: '40px 20px', width: '90%', maxWidth: '400px',
            textAlign: 'center', boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
            display: 'flex', flexDirection: 'column', alignItems: 'center'
        },
        icon: { fontSize: '4.5rem', marginBottom: '15px' },
        title: { color: 'white', fontSize: '1.6rem', fontWeight: '800', letterSpacing: '2px', margin: '10px 0' },
        timer: { color: '#f39c12', fontSize: '3.5rem', fontWeight: '900', margin: '15px 0' },
        btn: {
            background: '#e74c3c', color: 'white', border: 'none', padding: '12px 40px',
            borderRadius: '50px', fontSize: '1rem', fontWeight: 'bold', cursor: 'pointer', marginTop: '20px'
        }
    };

    useEffect(() => {
        if (!user) return;

        const matchmaking = async () => {
            // --- FIX: Fetch real name from database instead of Auth ---
            const userSnapshot = await get(ref(db, `users/${user.uid}/name`));
            const actualName = userSnapshot.val() || "Player";

            const waitingRoomRef = ref(db, 'waitingRoom');
            const snapshot = await get(waitingRoomRef);

            if (snapshot.exists()) {
                const waitingPlayers = snapshot.val();
                const keys = Object.keys(waitingPlayers);
                const hostId = keys[0];
                const hostData = waitingPlayers[hostId];

                if (hostId !== user.uid) {
                    const matchedRoomId = hostData.roomId;

                    // Matchmaking update with real names
                    await update(ref(db, `multiplayerSessions/${matchedRoomId}`), {
                        p1: { uid: hostId, name: hostData.name || "Player 1" },
                        p2: { uid: user.uid, name: actualName }, // Using fetched name
                        status: "matched"
                    });

                    await remove(ref(db, `waitingRoom/${hostId}`));
                    setRoomId(matchedRoomId);
                    setStatus("matched");
                    return;
                }
            }

            const newRoomId = "room_" + Date.now();
            const myWaitingRef = ref(db, `waitingRoom/${user.uid}`);

            // Set name in waiting room for other player to see
            set(myWaitingRef, { roomId: newRoomId, name: actualName });
            onDisconnect(myWaitingRef).remove();

            set(ref(db, `multiplayerSessions/${newRoomId}`), {
                p1: { uid: user.uid, name: actualName },
                shuffler: user.uid,
                status: "waiting",
                createdAt: Date.now()
            });
            setRoomId(newRoomId);
        };

        matchmaking();
    }, [user]);

    useEffect(() => {
        if (!roomId || status === "matched") return;
        const statusRef = ref(db, `multiplayerSessions/${roomId}/status`);
        return onValue(statusRef, (snap) => {
            if (snap.val() === "matched") setStatus("matched");
        });
    }, [roomId, status]);

    useEffect(() => {
        const countdown = setInterval(() => {
            setTimer((prev) => {
                if (prev <= 1) { clearInterval(countdown); if (status === "searching") setStatus("timeout"); return 0; }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(countdown);
    }, [status]);

    useEffect(() => {
        if (status === "matched" && roomId) {
            const t = setTimeout(() => navigate(`/multiplayer-game/${roomId}`), 1500);
            return () => clearTimeout(t);
        }
    }, [status, roomId, navigate]);

    return (
        <div style={styles.overlay}>
            <AnimatePresence mode="wait">
                {status === "searching" && (
                    <motion.div key="search" style={styles.card} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                        <div style={styles.icon}>🔍</div>
                        <h2 style={styles.title}>SEARCHING...</h2>
                        <div style={styles.timer}>{timer}s</div>
                        <button style={styles.btn} onClick={() => navigate('/')}>CANCEL</button>
                    </motion.div>
                )}

                {status === "matched" && (
                    <motion.div key="match" style={styles.card} initial={{ scale: 0.8 }} animate={{ scale: 1 }}>
                        <div style={styles.icon}>⚔️</div>
                        <h2 style={{ ...styles.title, color: '#2ecc71' }}>MATCH FOUND!</h2>
                        <p style={{ color: 'rgba(255,255,255,0.7)' }}>Starting Battle...</p>
                    </motion.div>
                )}

                {status === "timeout" && (
                    <motion.div key="time" style={styles.card}>
                        <div style={styles.icon}>⏳</div>
                        <h2 style={styles.title}>NO PLAYER FOUND</h2>
                        <button style={{ ...styles.btn, background: '#f39c12' }} onClick={() => window.location.reload()}>RETRY</button>
                        <button
                            style={{ ...styles.btn, background: 'transparent', border: '1px solid white', marginTop: '10px' }}
                            onClick={() => navigate('/')}
                        >
                            EXIT TO HOME
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MultiplayerLobby;
