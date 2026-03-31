import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/dbConfig'; // Path check kar lena agar error de
import { ref, remove } from 'firebase/database';
import { deleteUser } from 'firebase/auth';

const Settings = () => {
    const navigate = useNavigate();
    const user = auth.currentUser;

    const handleDeleteAccount = async () => {
        const confirmDelete = window.confirm("⚠️ Kya aap pakka apna account delete karna chahte hain?");
        if (confirmDelete && user) {
            try {
                await remove(ref(db, `users/${user.uid}`));
                await remove(ref(db, `points_history/${user.uid}`));
                await deleteUser(user);
                alert("Account Deleted!");
                navigate('/signup');
            } catch (error) {
                alert("Please Login again before deleting account for security.");
                auth.signOut();
                navigate('/login');
            }
        }
    };

    return (
        <div style={{background: '#0a0a0a', height: '100vh', padding: '100px 20px', color: 'white', textAlign: 'center'}}>
            <h2 style={{color: '#ffd700'}}>SETTINGS</h2>
            <div style={{marginTop: '50px', padding: '20px', border: '1px solid #ff4444', borderRadius: '10px'}}>
                <p>Danger Zone: This action is permanent.</p>
                <button 
                    onClick={handleDeleteAccount}
                    style={{background: '#ff4444', color: 'white', border: 'none', padding: '12px', borderRadius: '5px', width: '100%', fontWeight: 'bold'}}
                >
                    DELETE ACCOUNT
                </button>
            </div>
        </div>
    );
};

export default Settings;
