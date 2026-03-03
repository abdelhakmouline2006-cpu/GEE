import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function SiteMessages() {
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState('');
    const { user } = useAuth();

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const res = await api.get('/messages');
        setMessages(res.data);
        setLoading(false);
    };

    const handleReply = async (senderId, originalMsg) => {
        const reply = prompt(`Répondre:\n"${originalMsg}"\n\nVotre réponse:`);
        if (!reply) return;
        await api.post('/messages', { receiver_id: senderId, contenu: reply });
        setSuccess('Réponse envoyée!');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>✉️ Messages</h1>
            <p style={styles.subtitle}>Messages reçus et envoyés</p>
            {success && <div style={styles.success}>{success}</div>}
            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.list}>
                    {messages.length === 0 ? <div style={styles.empty}>Aucun message.</div>
                        : messages.map(m => (
                            <div key={m.id} style={{
                                ...styles.card,
                                borderLeft: m.sender?.id === user.id ? '4px solid #1a73e8' : '4px solid #4caf50'
                            }}>
                                <div style={styles.meta}>
                                    <span style={styles.sender}>
                                        {m.sender?.id === user.id ? '📤 Moi' : `📥 ${m.sender?.nom} (${m.sender?.role})`}
                                    </span>
                                    <span style={styles.date}>{new Date(m.date_envoi).toLocaleDateString('fr-FR')}</span>
                                </div>
                                <div style={styles.content}>{m.contenu}</div>
                                {m.sender?.id !== user.id && (
                                    <button onClick={() => handleReply(m.sender?.id, m.contenu)} style={styles.replyBtn}>
                                        ↩️ Répondre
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
    container: { padding: '32px' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '32px' },
    loading: { textAlign: 'center', color: '#666', padding: '40px' },
    empty: { color: '#666', textAlign: 'center', padding: '40px' },
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    list: { display: 'flex', flexDirection: 'column', gap: '12px' },
    card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    meta: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
    sender: { fontWeight: '600', color: '#1a73e8', fontSize: '14px' },
    date: { fontSize: '12px', color: '#999' },
    content: { fontSize: '15px', color: '#333', marginBottom: '8px' },
    replyBtn: { background: 'none', border: '1px solid #ddd', borderRadius: '6px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px', color: '#555' },
};