import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { MessageSquare, X, Send } from 'lucide-react';

const ChatInterface = () => {
    const { api, user } = useAuth();
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([{ sender: 'ai', text: 'Hi! I can help you log meals or answer nutrition questions. What did you eat today?' }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    if (!user) return null; // Don't show chat if not logged in

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { sender: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const { data } = await api.post('/ai/chat', { message: userMsg.text });
            setMessages(prev => [...prev, { sender: 'ai', text: data.message }]);
        } catch (err) {
            setMessages(prev => [...prev, { sender: 'ai', text: 'Sorry, I encountered an error connecting to the AI.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                className="glass-button animate-pulse-hover"
                style={{ position: 'fixed', bottom: '24px', right: '24px', borderRadius: '50%', width: '60px', height: '60px', padding: 0, boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1)', zIndex: 1000, display: isOpen ? 'none' : 'flex' }}
            >
                <MessageSquare size={24} />
            </button>

            {isOpen && (
                <div className="glass-panel animate-fade-in" style={{ position: 'fixed', bottom: '24px', right: '24px', width: '350px', height: '500px', display: 'flex', flexDirection: 'column', padding: 0, zIndex: 1000, overflow: 'hidden' }}>
                    <div style={{ padding: '16px', borderBottom: '1px solid var(--panel-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.02)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                            <MessageSquare size={18} color="var(--accent)" /> AI Assistant
                        </div>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={18} /></button>
                    </div>

                    <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((m, i) => (
                            <div key={i} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.sender === 'user' ? 'var(--text-primary)' : 'rgba(0,0,0,0.05)', color: m.sender === 'user' ? 'var(--bg-color)' : 'var(--text-primary)', padding: '12px 16px', borderRadius: '16px', borderBottomRightRadius: m.sender === 'user' ? '4px' : '16px', borderBottomLeftRadius: m.sender === 'ai' ? '4px' : '16px', fontSize: '0.9rem' }}>
                                {m.text}
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', background: 'rgba(0,0,0,0.05)', padding: '12px 16px', borderRadius: '16px', borderBottomLeftRadius: '4px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                Thinking...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSend} style={{ display: 'flex', padding: '16px', borderTop: '1px solid var(--panel-border)', gap: '8px' }}>
                        <input
                            type="text"
                            className="glass-input"
                            style={{ margin: 0, flex: 1, background: 'rgba(0,0,0,0.02)' }}
                            placeholder="Type a message..."
                            value={input}
                            onChange={e => setInput(e.target.value)}
                        />
                        <button type="submit" className="glass-button" style={{ padding: '12px', borderRadius: '8px' }} disabled={loading}>
                            <Send size={18} />
                        </button>
                    </form>
                </div>
            )}
        </>
    );
};

export default ChatInterface;
