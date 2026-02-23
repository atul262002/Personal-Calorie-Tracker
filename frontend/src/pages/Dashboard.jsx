import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const Dashboard = () => {
    const { api } = useAuth();
    const [reports, setReports] = useState(null);
    const [goals, setGoals] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [repRes, goalRes] = await Promise.all([
                    api.get('/meals/reports'),
                    api.get('/goals').catch(() => ({ data: null }))
                ]);
                setReports(repRes.data.reports || {});
                setGoals(goalRes.data);
            } catch (err) {
                console.error("Dashboard fetch error", err);
            }
        };
        fetchData();
    }, [api]);

    if (!reports) return <div className="animate-fade-in" style={{ padding: '40px' }}>Loading dashboard...</div>;

    const dates = Object.keys(reports).sort();
    const cals = dates.map(d => reports[d].calories);

    const barData = {
        labels: dates,
        datasets: [{
            label: 'Calories Consumed',
            data: cals,
            backgroundColor: 'rgba(0, 0, 0, 0.15)',
            borderColor: '#888888',
            borderWidth: 1,
            borderRadius: 4
        }]
    };

    const todayStr = new Date().toISOString().split('T')[0];
    const todayData = reports[todayStr] || { calories: 0, protein: 0, carbs: 0, fat: 0, micronutrients: {} };

    const macroData = {
        labels: ['Protein', 'Carbs', 'Fat'],
        datasets: [{
            data: [todayData.protein, todayData.carbs, todayData.fat],
            backgroundColor: ['#cccccc', '#888888', '#444444'],
            borderWidth: 0,
        }]
    };

    const calsGoal = goals?.daily_calories || 2000;
    const pGoal = goals?.protein_goal || 150;
    const cGoal = goals?.carbs_goal || 250;
    const fGoal = goals?.fat_goal || 70;
    const remainingCals = calsGoal - todayData.calories;

    const renderProgressBar = (label, current, goal, color) => {
        const percentage = Math.min((current / goal) * 100, 100) || 0;
        return (
            <div style={{ marginBottom: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
                    <span style={{ fontWeight: 600 }}>{Math.round(current)} / {goal}g</span>
                </div>
                <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${percentage}%`, height: '100%', background: color, transition: 'width 0.5s ease-out' }}></div>
                </div>
            </div>
        );
    };

    return (
        <div className="animate-fade-in">
            <h2>Dashboard Overview</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>Here is your nutrition summary.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', marginBottom: '32px' }}>
                <div className="glass-panel" style={{ textAlign: 'center' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '8px' }}>Calories Today</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 700, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        {todayData.calories} / {calsGoal}
                    </div>
                    <p style={{ color: remainingCals >= 0 ? 'var(--success)' : 'var(--danger)', marginTop: '8px' }}>
                        {Math.abs(remainingCals)} kcal {remainingCals >= 0 ? 'remaining' : 'over limit'}
                    </p>
                </div>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '16px' }}>Today's Macros (g)</h3>
                    <div style={{ width: '150px', height: '150px' }}>
                        {todayData.protein > 0 || todayData.carbs > 0 || todayData.fat > 0 ?
                            <Doughnut data={macroData} options={{ plugins: { legend: { display: false } }, maintainAspectRatio: false }} /> :
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-secondary)', opacity: 0.5 }}>No Data</div>
                        }
                    </div>
                </div>

                <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1rem', marginBottom: '16px' }}>Goal vs Actual</h3>
                    {renderProgressBar('Protein', todayData.protein, pGoal, '#cccccc')}
                    {renderProgressBar('Carbs', todayData.carbs, cGoal, '#888888')}
                    {renderProgressBar('Fat', todayData.fat, fGoal, '#444444')}
                </div>
            </div>

            {Object.keys(todayData.micronutrients || {}).length > 0 && (
                <div className="glass-panel animate-fade-in" style={{ marginBottom: '32px' }}>
                    <h3 style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: '16px' }}>Today's Micronutrients</h3>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                        {Object.entries(todayData.micronutrients).map(([micro, vals]) => (
                            <div key={micro} style={{ background: 'rgba(0,0,0,0.03)', padding: '8px 16px', borderRadius: '8px', border: '1px solid var(--panel-border)' }}>
                                <span style={{ fontWeight: 600, marginRight: '8px' }}>{micro}:</span>
                                <span style={{ color: 'var(--text-secondary)' }}>{vals.join(', ')}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="glass-panel">
                <h3 style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', marginBottom: '16px' }}>Weekly Calorie Trend</h3>
                <div style={{ height: '300px' }}>
                    <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false }} />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
