import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const GoalSettings = () => {
    const { api } = useAuth();
    const [goals, setGoals] = useState({ daily_calories: 2000, protein_goal: 150, carbs_goal: 200, fat_goal: 65, weight_target: 70 });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        api.get('/goals').then(res => {
            if (res.data) setGoals(res.data);
        }).catch(() => { }).finally(() => setLoading(false));
    }, [api]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put('/goals', goals);
            setMessage('Goals updated successfully!');
            setTimeout(() => setMessage(''), 3000);
        } catch (err) {
            setMessage('Failed to update goals.');
        }
    };

    if (loading) return <div className="animate-fade-in">Loading...</div>;

    return (
        <div className="animate-fade-in" style={{ maxWidth: '600px' }}>
            <h2>Goal Settings</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Set your daily nutritional targets.</p>

            {message && <div style={{ background: 'rgba(255, 255, 255, 0.1)', color: message.includes('success') ? 'var(--success)' : 'var(--danger)', padding: '12px', borderRadius: '8px', marginBottom: '24px' }}>{message}</div>}

            <div className="glass-panel">
                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div style={{ gridColumn: '1 / -1' }}>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Daily Calories (kcal)</label>
                            <input type="number" className="glass-input" value={goals.daily_calories} onChange={e => setGoals({ ...goals, daily_calories: parseInt(e.target.value) })} required />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Protein (g)</label>
                            <input type="number" className="glass-input" value={goals.protein_goal} onChange={e => setGoals({ ...goals, protein_goal: parseInt(e.target.value) })} required />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Carbs (g)</label>
                            <input type="number" className="glass-input" value={goals.carbs_goal} onChange={e => setGoals({ ...goals, carbs_goal: parseInt(e.target.value) })} required />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Fat (g)</label>
                            <input type="number" className="glass-input" value={goals.fat_goal} onChange={e => setGoals({ ...goals, fat_goal: parseInt(e.target.value) })} required />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Target Weight (kg)</label>
                            <input type="number" step="0.1" className="glass-input" value={goals.weight_target} onChange={e => setGoals({ ...goals, weight_target: parseFloat(e.target.value) })} required />
                        </div>
                    </div>
                    <button type="submit" className="glass-button" style={{ marginTop: '16px', width: '100%' }}>Save Goals</button>
                </form>
            </div>
        </div>
    );
};

export default GoalSettings;
