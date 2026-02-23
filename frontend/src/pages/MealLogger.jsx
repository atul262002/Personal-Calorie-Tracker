import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { Camera, Save } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MealLogger = () => {
    const { api } = useAuth();
    const navigate = useNavigate();
    const [meal, setMeal] = useState({ name: '', meal_type: 'Lunch', quantity: '', calories: 0, protein: 0, carbs: 0, fat: 0, micronutrients: '' });
    const [isUploading, setIsUploading] = useState(false);
    const [previewImage, setPreviewImage] = useState(null);
    const fileInputRef = useRef(null);

    const handleImageUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = () => {
            setPreviewImage(reader.result);
        };
        reader.readAsDataURL(file);

        const formData = new FormData();
        formData.append('file', file);

        setIsUploading(true);
        try {
            const { data } = await api.post('/ai/extract-image', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setMeal({
                name: data.name || '',
                meal_type: meal.meal_type,
                quantity: data.quantity || '',
                calories: data.calories || 0,
                protein: data.protein || 0,
                carbs: data.carbs || 0,
                fat: data.fat || 0,
                micronutrients: data.micronutrients || ''
            });
        } catch (err) {
            alert('Failed to extract information from image.');
        } finally {
            setIsUploading(false);
            e.target.value = null;
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/meals/', meal);
            navigate('/history');
        } catch (err) {
            alert('Failed to save meal.');
        }
    };

    return (
        <div className="animate-fade-in" style={{ maxWidth: '600px' }}>
            <h2>Log a Meal</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>Add a meal manually or let AI extract it from a photo.</p>

            <div className="glass-panel" style={{ marginBottom: '24px', textAlign: 'center' }}>
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} style={{ display: 'none' }} />

                {previewImage ? (
                    <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden' }}>
                        <img
                            src={previewImage}
                            alt="Meal preview"
                            style={{
                                width: '100%',
                                maxHeight: '300px',
                                objectFit: 'cover',
                                opacity: isUploading ? 0.6 : 1,
                                filter: isUploading ? 'blur(4px)' : 'none',
                                transition: 'all 0.4s ease'
                            }}
                        />
                        {isUploading && (
                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.95)', padding: '16px 24px', borderRadius: '12px', boxShadow: '0 8px 32px rgba(0,0,0,0.1)' }}>
                                <style>
                                    {`
                                        @keyframes spin-slow { 100% { transform: rotate(360deg); } }
                                        @keyframes pulse-opacity { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
                                    `}
                                </style>
                                <div style={{ width: '32px', height: '32px', border: '3px solid var(--panel-border)', borderTop: '3px solid var(--accent)', borderRadius: '50%', animation: 'spin-slow 1s linear infinite' }}></div>
                                <span style={{ fontWeight: 600, color: 'var(--text-primary)', animation: 'pulse-opacity 1.5s ease-in-out infinite' }}>Analyzing via Gemini...</span>
                            </div>
                        )}
                        <button type="button" onClick={() => { setPreviewImage(null); fileInputRef.current.click() }} className="glass-button-secondary" style={{ position: 'absolute', top: '8px', right: '8px', padding: '6px 12px', fontSize: '0.8rem', opacity: isUploading ? 0 : 1, transition: 'opacity 0.3s', border: 'none', background: 'rgba(255,255,255,0.8)' }} disabled={isUploading}>
                            Change Image
                        </button>
                    </div>
                ) : (
                    <button onClick={() => fileInputRef.current.click()} className="glass-button-secondary" style={{ width: '100%', padding: '24px', borderStyle: 'dashed', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }} disabled={isUploading}>
                        <Camera size={24} style={{ margin: '0 auto', color: 'var(--accent)' }} />
                        Click to Upload Food Image or Nutrition Label
                    </button>
                )}
            </div>

            <div className="glass-panel">
                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '16px' }}>
                        <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Meal Name</label>
                        <input type="text" className="glass-input" value={meal.name} onChange={e => setMeal({ ...meal, name: e.target.value })} required placeholder="e.g. Grilled Chicken Salad" />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Meal Type</label>
                            <select className="glass-input" value={meal.meal_type} onChange={e => setMeal({ ...meal, meal_type: e.target.value })}>
                                <option value="Breakfast">Breakfast</option>
                                <option value="Lunch">Lunch</option>
                                <option value="Dinner">Dinner</option>
                                <option value="Snack">Snack</option>
                            </select>
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Quantity (Optional)</label>
                            <input type="text" className="glass-input" value={meal.quantity} onChange={e => setMeal({ ...meal, quantity: e.target.value })} placeholder="e.g. 1 bowl" />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Calories (kcal)</label>
                            <input type="number" className="glass-input" value={meal.calories} onChange={e => setMeal({ ...meal, calories: parseInt(e.target.value) || 0 })} required />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Protein (g)</label>
                            <input type="number" className="glass-input" value={meal.protein} onChange={e => setMeal({ ...meal, protein: parseFloat(e.target.value) || 0 })} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Carbs (g)</label>
                            <input type="number" className="glass-input" value={meal.carbs} onChange={e => setMeal({ ...meal, carbs: parseFloat(e.target.value) || 0 })} />
                        </div>
                        <div>
                            <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Fat (g)</label>
                            <input type="number" className="glass-input" value={meal.fat} onChange={e => setMeal({ ...meal, fat: parseFloat(e.target.value) || 0 })} />
                        </div>
                    </div>

                    <div style={{ marginTop: '16px' }}>
                        <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Micronutrients (Vitamins/Minerals - JSON format)</label>
                        <textarea
                            className="glass-input"
                            style={{ resize: 'vertical', minHeight: '60px' }}
                            value={meal.micronutrients}
                            onChange={e => setMeal({ ...meal, micronutrients: e.target.value })}
                            placeholder='e.g. {"Vitamin C": "20%", "Iron": "2mg"}'
                        />
                    </div>

                    <button type="submit" className="glass-button" style={{ marginTop: '24px', width: '100%' }}>
                        <Save size={18} /> Save Meal
                    </button>
                </form>
            </div>
        </div>
    );
};

export default MealLogger;
