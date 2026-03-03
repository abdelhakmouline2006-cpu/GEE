import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function RegionMessages() {
    const [messages, setMessages] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [receiverId, setReceiverId] = useState('');
    const [contenu, setContenu] = useState('');
    const [success, setSuccess] = useState('');
    const { user } = useAuth();

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const [msgRes, usersRes] = await Promise.all([
            api.get('/messages'),
            api.get('/region/users')
        ]);
        setMessages(msgRes.data);
        setUsers(usersRes.data.filter(u => u.id !== user.id));
        setLoading(false);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        await api.post('/messages', { receiver_id: parseInt(receiverId), contenu });
        setContenu(''); setReceiverId('');
        setSuccess('Message envoyé.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    const handleReply = async (senderId, originalMsg) => {
        const reply = prompt(`Répondre à:\n"${originalMsg}"\n\nVotre réponse:`);
        if (!reply) return;
        await api.post('/messages', { receiver_id: senderId, contenu: reply });
        setSuccess('Réponse envoyée.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Messages</h1>
                <p style={styles.subtitle}>Communication avec les sites et l'administration</p>
            </div>
            {success && <div style={styles.alert}>{success}</div>}
            <div style={styles.layout}>
                <div style={styles.formCard}>
                    <div style={styles.cardTitle}>Nouveau message</div>
                    <form onSubmit={handleSend} style={styles.form}>
                        <div style={styles.field}>
                            <label style={styles.label}>Destinataire</label>
                            <select value={receiverId} onChange={e => setReceiverId(e.target.value)} style={styles.input} required>
                                <option value="">— Choisir —</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.nom} ({u.role})</option>)}
                            </select>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Message</label>
                            <textarea value={contenu} onChange={e => setContenu(e.target.value)}
                                style={styles.textarea} placeholder="Rédigez votre message..." rows={5} required />
                        </div>
                        <button type="submit" style={styles.btn}>Envoyer</button>
                    </form>
                </div>
                <div style={styles.msgList}>
                    <div style={styles.cardTitle}>Historique</div>
                    {loading ? <div style={styles.loading}>Chargement...</div>
                        : messages.length === 0 ? <div style={styles.empty}>Aucun message.</div>
                        : messages.map(m => (
                            <div key={m.id} style={{ ...styles.msgCard, borderLeft: m.sender?.id === user.id ? '3px solid #0288d1' : '3px solid #4caf50' }}>
                                <div style={styles.msgMeta}>
                                    <span style={styles.msgFrom}>
                                        {m.sender?.id === user.id ? 'Moi' : m.sender?.nom}
                                        <span style={styles.msgRole}> · {m.sender?.id === user.id ? 'Envoyé à: ' + (users.find(u => u.id === m.receiver_id)?.nom || '—') : m.sender?.role}</span>
                                    </span>
                                    <span style={styles.msgDate}>{new Date(m.date_envoi).toLocaleDateString('fr-FR')}</span>
                                </div>
                                <div style={styles.msgBody}>{m.contenu}</div>
                                {m.sender?.id !== user.id && (
                                    <button onClick={() => handleReply(m.sender?.id, m.contenu)} style={styles.replyBtn}>
                                        Répondre
                                    </button>
                                )}
                            </div>
                        ))}
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '32px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    alert: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    layout: { display: 'grid', gridTemplateColumns: '420px 1fr', gap: '24px' },
    formCard: { background: 'white', borderRadius: '10px', padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', height: 'fit-content' },
    cardTitle: { fontSize: '13px', fontWeight: '700', color: '#111', marginBottom: '20px', textTransform: 'uppercase', letterSpacing: '0.5px' },
    form: { display: 'flex', flexDirection: 'column', gap: '16px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px' },
    textarea: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' },
    btn: { padding: '11px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
    msgList: { background: 'white', borderRadius: '10px', padding: '24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '600px', overflowY: 'auto' },
    loading: { color: '#aaa', textAlign: 'center', padding: '20px' },
    empty: { color: '#aaa', textAlign: 'center', padding: '20px' },
    msgCard: { padding: '14px', background: '#f8f9fb', borderRadius: '6px' },
    msgMeta: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
    msgFrom: { fontSize: '13px', fontWeight: '600', color: '#111' },
    msgRole: { fontWeight: '400', color: '#aaa', fontSize: '12px' },
    msgDate: { fontSize: '12px', color: '#bbb' },
    msgBody: { fontSize: '13.5px', color: '#444', lineHeight: 1.5, marginBottom: '8px' },
    replyBtn: { background: 'none', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px', color: '#666' },
};