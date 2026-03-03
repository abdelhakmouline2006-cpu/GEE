import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Messages() {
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
            api.get('/admin/users')
        ]);
        setMessages(msgRes.data);
        setUsers(usersRes.data.filter(u => u.id !== user.id));
        setLoading(false);
    };

    const handleSend = async (e) => {
        e.preventDefault();
        await api.post('/messages', { receiver_id: parseInt(receiverId), contenu });
        setContenu('');
        setReceiverId('');
        setSuccess('Message envoyé!');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    const handleReply = async (senderId, originalMsg) => {
        const reply = prompt(`Répondre à ce message:\n"${originalMsg}"\n\nVotre réponse:`);
        if (!reply) return;
        await api.post('/messages', { receiver_id: senderId, contenu: reply });
        setSuccess('Réponse envoyée!');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>✉️ Messages</h1>
            <p style={styles.subtitle}>Communiquez avec les régions et sites</p>
            {success && <div style={styles.success}>{success}</div>}

            <div style={styles.layout}>
                <div style={styles.formCard}>
                    <h3 style={styles.formTitle}>Nouveau message</h3>
                    <form onSubmit={handleSend} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Destinataire</label>
                            <select value={receiverId} onChange={e => setReceiverId(e.target.value)} style={styles.input} required>
                                <option value="">-- Choisir --</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.nom} ({u.role})</option>
                                ))}
                            </select>
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Message</label>
                            <textarea value={contenu} onChange={e => setContenu(e.target.value)}
                                style={styles.textarea} placeholder="Écrire un message..." rows={4} required />
                        </div>
                        <button type="submit" style={styles.button}>📤 Envoyer</button>
                    </form>
                </div>

                <div style={styles.messagesList}>
                    <h3 style={styles.formTitle}>Messages récents</h3>
                    {loading ? <div>Chargement...</div> : messages.length === 0 ? (
                        <div style={styles.empty}>Aucun message.</div>
                    ) : messages.map(m => (
                        <div key={m.id} style={{
                            ...styles.messageCard,
                            borderLeft: m.sender?.id === user.id ? '4px solid #1a73e8' : '4px solid #4caf50'
                        }}>
                            <div style={styles.messageMeta}>
                                <span style={styles.messageSender}>
                                    {m.sender?.id === user.id ? '📤 Moi' : `📥 ${m.sender?.nom}`}
                                    {m.sender?.id !== user.id && <span style={styles.roleTag}>{m.sender?.role}</span>}
                                </span>
                                <span style={styles.messageDate}>
                                    {new Date(m.date_envoi).toLocaleDateString('fr-FR')}
                                </span>
                            </div>
                            <div style={styles.messageContent}>{m.contenu}</div>
                            {m.sender?.id !== user.id && (
                                <button onClick={() => handleReply(m.sender?.id, m.contenu)} style={styles.replyBtn}>
                                    ↩️ Répondre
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
    container: { padding: '32px' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '32px' },
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    layout: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' },
    formCard: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    formTitle: { fontSize: '16px', fontWeight: '700', marginBottom: '16px' },
    form: { display: 'flex', flexDirection: 'column', gap: '16px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontWeight: '600', fontSize: '14px', color: '#333' },
    input: { padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #ddd', fontSize: '14px' },
    textarea: { padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #ddd', fontSize: '14px', resize: 'vertical' },
    button: { padding: '12px', background: 'linear-gradient(135deg, #1a73e8, #0d47a1)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' },
    messagesList: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', display: 'flex', flexDirection: 'column', gap: '12px', maxHeight: '600px', overflowY: 'auto' },
    empty: { color: '#666', textAlign: 'center', padding: '20px' },
    messageCard: { background: '#f5f6fa', borderRadius: '8px', padding: '14px' },
    messageMeta: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px', alignItems: 'center' },
    messageSender: { fontWeight: '600', fontSize: '13px', color: '#1a73e8', display: 'flex', alignItems: 'center', gap: '8px' },
    roleTag: { background: '#e3f2fd', color: '#1565c0', padding: '2px 8px', borderRadius: '10px', fontSize: '11px' },
    messageDate: { fontSize: '12px', color: '#999' },
    messageContent: { fontSize: '14px', color: '#333', marginBottom: '8px' },
    replyBtn: { background: 'none', border: '1px solid #ddd', borderRadius: '6px', padding: '4px 12px', cursor: 'pointer', fontSize: '12px', color: '#555' },
};