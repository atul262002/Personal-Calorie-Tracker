import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Trash2, FileText } from 'lucide-react';

const MealHistory = () => {
    const { api } = useAuth();
    const [data, setData] = useState({ items: [], total: 0, page: 1, limit: 10 });
    const [loading, setLoading] = useState(true);
    const fileInputRef = useRef(null);
    const [isImporting, setIsImporting] = useState(false);

    const fetchMeals = async (page = 1) => {
        setLoading(true);
        try {
            const res = await api.get(`/meals/?page=${page}&limit=${data.limit}`);
            setData(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMeals(data.page);
    }, [data.page]);

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this meal?")) return;
        try {
            await api.delete(`/meals/${id}`);
            fetchMeals(data.page);
        } catch (err) {
            alert("Failed to delete");
        }
    };

    const handlePDFImport = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setIsImporting(true);
        const formData = new FormData();
        formData.append('file', file);
        try {
            await api.post('/ai/parse-pdf', formData);
            alert('Meals imported successfully!');
            fetchMeals(1);
        } catch (err) {
            alert('Failed to import PDF. Make sure it contains tabular data.');
        } finally {
            setIsImporting(false);
            e.target.value = null;
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <div>
                    <h2>Meal History</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>Review your past entries.</p>
                </div>
                <div>
                    <input type="file" accept="application/pdf" ref={fileInputRef} onChange={handlePDFImport} style={{ display: 'none' }} />
                    <button onClick={() => fileInputRef.current.click()} className="glass-button-secondary" disabled={isImporting} style={{ padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <FileText size={16} /> {isImporting ? 'Importing PDF...' : 'Import PDF Diary'}
                    </button>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '24px', textAlign: 'center' }}>Loading...</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Type</th>
                                    <th>Name</th>
                                    <th>Calories</th>
                                    <th>Macros (P/C/F)</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.items.length === 0 ? (
                                    <tr><td colSpan="6" style={{ textAlign: 'center', padding: '24px' }}>No meals logged yet.</td></tr>
                                ) : (
                                    data.items.map(meal => (
                                        <tr key={meal.id} className="animate-pulse-hover" style={{ transition: 'background 0.2s' }} onMouseOver={e => e.currentTarget.style.background = 'rgba(0,0,0,0.02)'} onMouseOut={e => e.currentTarget.style.background = 'transparent'}>
                                            <td>{new Date(meal.date).toLocaleDateString()}</td>
                                            <td><span style={{ padding: '4px 8px', background: 'rgba(0,0,0,0.05)', borderRadius: '4px', fontSize: '0.85rem' }}>{meal.meal_type}</span></td>
                                            <td style={{ fontWeight: 500 }}>{meal.name}</td>
                                            <td style={{ color: 'var(--accent)' }}>{meal.calories} kcal</td>
                                            <td style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{meal.protein}g / {meal.carbs}g / {meal.fat}g</td>
                                            <td>
                                                <button onClick={() => handleDelete(meal.id)} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', opacity: 0.7, transition: 'opacity 0.2s' }} onMouseOver={e => e.currentTarget.style.opacity = 1} onMouseOut={e => e.currentTarget.style.opacity = 0.7}><Trash2 size={16} /></button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination controls */}
            {data.total > data.limit && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: '16px', marginTop: '24px' }}>
                    <button onClick={() => setData({ ...data, page: data.page - 1 })} disabled={data.page === 1} className="glass-button-secondary" style={{ padding: '8px 16px' }}>Previous</button>
                    <span style={{ display: 'flex', alignItems: 'center' }}>Page {data.page}</span>
                    <button onClick={() => setData({ ...data, page: data.page + 1 })} disabled={data.page * data.limit >= data.total} className="glass-button-secondary" style={{ padding: '8px 16px' }}>Next</button>
                </div>
            )}
        </div>
    );
};

export default MealHistory;
