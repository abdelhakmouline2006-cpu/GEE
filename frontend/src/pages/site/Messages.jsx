import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function SiteMessages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [replyTo, setReplyTo] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [success, setSuccess] = useState('');
    const { user } = useAuth();

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const res = await api.get('/messages');
        setMessages(res.data);
        setLoading(false);
    };

    const handleReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;
        await api.post('/messages', { receiver_id: replyTo.id, contenu: replyText });
        setReplyText(''); setReplyTo(null);
        setSuccess('Réponse envoyée.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Messages</h1>
                <p style={styles.subtitle}>Messages reçus et envoyés</p>
            </div>
            {success && <div style={styles.alert}>{success}</div>}

            {replyTo && (
                <div style={styles.replyBox}>
                    <div style={styles.replyLabel}>Répondre à <strong>{replyTo.nom}</strong></div>
                    <form onSubmit={handleReply} style={styles.replyForm}>
                        <textarea value={replyText} onChange={e => setReplyText(e.target.value)}
                            style={styles.textarea} placeholder="Votre réponse..." rows={3} required />
                        <div style={styles.replyActions}>
                            <button type="button" onClick={() => setReplyTo(null)} style={styles.btnCancel}>Annuler</button>
                            <button type="submit" style={styles.btnSend}>Envoyer</button>
                        </div>
                    </form>
                </div>
            )}

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.list}>
                    {messages.length === 0 ? <div style={styles.empty}>Aucun message reçu.</div>
                        : messages.map(m => (
                            <div key={m.id} style={{ ...styles.card, borderLeft: m.sender?.id === user.id ? '3px solid #0288d1' : '3px solid #388e3c' }}>
                                <div style={styles.cardTop}>
                                    <div>
                                        <span style={styles.from}>
                                            {m.sender?.id === user.id ? 'Moi' : m.sender?.nom}
                                        </span>
                                        <span style={styles.role}> · {m.sender?.role}</span>
                                    </div>
                                    <span style={styles.date}>{new Date(m.date_envoi).toLocaleDateString('fr-FR')}</span>
                                </div>
                                <div style={styles.body}>{m.contenu}</div>
                                {m.sender?.id !== user.id && (
                                    <button onClick={() => setReplyTo(m.sender)} style={styles.replyBtn}>
                                        Répondre
                                    </button>
                                )}
                            </div>
                        ))}
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '28px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    alert: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    replyBox: { background: 'white', borderRadius: '10px', padding: '20px', marginBottom: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    replyLabel: { fontSize: '13px', color: '#555', marginBottom: '12px' },
    replyForm: { display: 'flex', flexDirection: 'column', gap: '12px' },
    textarea: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' },
    replyActions: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    btnCancel: { padding: '8px 16px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    btnSend: { padding: '8px 16px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    empty: { textAlign: 'center', color: '#aaa', padding: '40px' },
    list: { display: 'flex', flexDirection: 'column', gap: '12px' },
    card: { background: 'white', borderRadius: '10px', padding: '18px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    from: { fontSize: '14px', fontWeight: '700', color: '#111' },
    role: { fontSize: '12px', color: '#aaa' },
    date: { fontSize: '12px', color: '#bbb' },
    body: { fontSize: '14px', color: '#444', lineHeight: 1.6, marginBottom: '12px' },
    replyBtn: { background: 'none', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '5px 14px', cursor: 'pointer', fontSize: '12px', color: '#555', fontWeight: '500' },
};