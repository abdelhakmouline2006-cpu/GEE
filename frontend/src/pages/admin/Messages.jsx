import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function Messages() {
    const [conversations, setConversations] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeConv, setActiveConv] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [newReceiverId, setNewReceiverId] = useState('');
    const [newContenu, setNewContenu] = useState('');
    const [showNew, setShowNew] = useState(false);
    const [success, setSuccess] = useState('');
    const { user } = useAuth();

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const [convRes, usersRes] = await Promise.all([
            api.get('/messages'),
            api.get('/admin/users')
        ]);
        setConversations(convRes.data);
        setUsers(usersRes.data.filter(u => u.id !== user.id));
        setLoading(false);
    };

    const handleSend = async (e) => {
    if (e) e.preventDefault();
    if (!newMessage.trim() || !activeConv) return;
    await api.post('/messages', {
        receiver_id: activeConv.partner.id,
        contenu: newMessage,
    });
    setNewMessage('');
    fetchData();
};

    const handleNewMessage = async (e) => {
        e.preventDefault();
        await api.post('/messages', {
            receiver_id: parseInt(newReceiverId),
            contenu: newContenu,
        });
        setNewContenu(''); setNewReceiverId(''); setShowNew(false);
        setSuccess('Message envoyé.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    // Update active conversation when data refreshes
    useEffect(() => {
        if (activeConv) {
            const updated = conversations.find(c => c.partner?.id === activeConv.partner?.id);
            if (updated) setActiveConv(updated);
        }
    }, [conversations]);

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Messages</h1>
                <p style={styles.subtitle}>Conversations avec les régions et sites</p>
            </div>
            {success && <div style={styles.alert}>{success}</div>}

            <div style={styles.layout}>
                {/* Left — Conversation list */}
                <div style={styles.sidebar}>
                    <button onClick={() => { setShowNew(true); setActiveConv(null); }} style={styles.newBtn}>
                        + Nouveau message
                    </button>
                    {loading ? <div style={styles.loadingSmall}>Chargement...</div> : (
                        <div style={styles.convList}>
                            {conversations.length === 0 && <div style={styles.emptySmall}>Aucune conversation.</div>}
                            {conversations.map(conv => (
                                <div key={conv.partner?.id}
                                    onClick={() => { setActiveConv(conv); setShowNew(false); }}
                                    style={{ ...styles.convItem, ...(activeConv?.partner?.id === conv.partner?.id ? styles.convItemActive : {}) }}>
                                    <div style={styles.convAvatar}>
                                        {conv.partner?.nom?.charAt(0).toUpperCase()}
                                    </div>
                                    <div style={styles.convInfo}>
                                        <div style={styles.convName}>{conv.partner?.nom}</div>
                                        <div style={styles.convRole}>{conv.partner?.role}</div>
                                        <div style={styles.convLast}>
                                            {conv.last_message?.contenu?.substring(0, 40)}...
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right — Chat window */}
                <div style={styles.chatBox}>
                    {showNew && (
                        <div style={styles.newMsgBox}>
                            <div style={styles.chatHeader}>
                                <div style={styles.chatHeaderName}>Nouveau message</div>
                            </div>
                            <form onSubmit={handleNewMessage} style={styles.newForm}>
                                <div style={styles.field}>
                                    <label style={styles.label}>Destinataire</label>
                                    <select value={newReceiverId} onChange={e => setNewReceiverId(e.target.value)} style={styles.input} required>
                                        <option value="">— Choisir —</option>
                                        {users.map(u => <option key={u.id} value={u.id}>{u.nom} ({u.role})</option>)}
                                    </select>
                                </div>
                                <div style={styles.field}>
                                    <label style={styles.label}>Message</label>
                                    <textarea value={newContenu} onChange={e => setNewContenu(e.target.value)}
                                        style={styles.textarea} placeholder="Rédigez votre message..." rows={4} required />
                                </div>
                                <div style={styles.newFormActions}>
                                    <button type="button" onClick={() => setShowNew(false)} style={styles.btnCancel}>Annuler</button>
                                    <button type="submit" style={styles.btnSend}>Envoyer</button>
                                </div>
                            </form>
                        </div>
                    )}

                    {activeConv && !showNew && (
                        <>
                            <div style={styles.chatHeader}>
                                <div style={styles.chatAvatar}>
                                    {activeConv.partner?.nom?.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div style={styles.chatHeaderName}>{activeConv.partner?.nom}</div>
                                    <div style={styles.chatHeaderRole}>{activeConv.partner?.role}</div>
                                </div>
                            </div>

                            <div style={styles.messages}>
                                {activeConv.messages?.map(m => (
                                    <div key={m.id} style={{ ...styles.msgRow, justifyContent: m.sender_id === user.id ? 'flex-end' : 'flex-start' }}>
                                        <div style={{ ...styles.bubble, background: m.sender_id === user.id ? '#0f1923' : 'white', color: m.sender_id === user.id ? 'white' : '#111' }}>
                                            {m.soumission && (
                                                <div style={{ ...styles.soumissionRef, color: m.sender_id === user.id ? 'rgba(255,255,255,0.7)' : '#0288d1' }}>
                                                    Réf: {m.soumission.site?.nom} — {m.soumission.type_ressource === 'eau' ? 'Eau' : 'Électricité'} — {m.soumission.mois}
                                                </div>
                                            )}
                                            <div style={styles.bubbleText}>{m.contenu}</div>
                                            <div style={{ ...styles.bubbleTime, color: m.sender_id === user.id ? 'rgba(255,255,255,0.5)' : '#aaa' }}>
                                                {new Date(m.date_envoi).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                                {' · '}
                                                {new Date(m.date_envoi).toLocaleDateString('fr-FR')}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form onSubmit={handleSend} style={styles.inputRow}>
                                <input 
                                    value={newMessage} 
                                    onChange={e => setNewMessage(e.target.value)}
                                    style={styles.chatInput} 
                                    placeholder="Écrire un message..." 
                                />
                                <button 
                                    type="button"
                                    onClick={handleSend}
                                    style={styles.sendBtn}
                                >
                                    Envoyer
                                </button>
                            </form>
                        </>
                    )}

                    {!activeConv && !showNew && (
                        <div style={styles.emptyChat}>
                            <div style={styles.emptyChatIcon}>✉</div>
                            <div style={styles.emptyChatText}>Sélectionnez une conversation</div>
                            <div style={styles.emptyChatSub}>ou créez un nouveau message</div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '28px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    alert: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    layout: { display: 'grid', gridTemplateColumns: '280px 1fr', gap: '0', background: 'white', borderRadius: '12px', boxShadow: '0 1px 8px rgba(0,0,0,0.08)', overflow: 'hidden', height: '600px' },
    sidebar: { borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column' },
    newBtn: { margin: '16px', padding: '10px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    loadingSmall: { padding: '20px', textAlign: 'center', color: '#aaa', fontSize: '13px' },
    emptySmall: { padding: '20px', textAlign: 'center', color: '#aaa', fontSize: '13px' },
    convList: { overflowY: 'auto', flex: 1 },
    convItem: { display: 'flex', gap: '12px', padding: '14px 16px', cursor: 'pointer', borderBottom: '1px solid #f8f8f8', alignItems: 'flex-start' },
    convItemActive: { background: '#f0f7ff', borderLeft: '3px solid #0288d1' },
    convAvatar: { width: '36px', height: '36px', borderRadius: '50%', background: '#0f1923', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px', flexShrink: 0 },
    convInfo: { flex: 1, minWidth: 0 },
    convName: { fontWeight: '600', fontSize: '13px', color: '#111', marginBottom: '2px' },
    convRole: { fontSize: '11px', color: '#0288d1', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.3px', marginBottom: '4px' },
    convLast: { fontSize: '12px', color: '#aaa', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
    chatBox: { display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    chatHeader: { display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 20px', borderBottom: '1px solid #f0f0f0', background: '#fafafa' },
    chatAvatar: { width: '36px', height: '36px', borderRadius: '50%', background: '#0f1923', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '14px' },
    chatHeaderName: { fontWeight: '700', fontSize: '15px', color: '#111' },
    chatHeaderRole: { fontSize: '12px', color: '#888' },
    messages: { flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px', background: '#f8f9fb' },
    msgRow: { display: 'flex' },
    bubble: { maxWidth: '70%', padding: '10px 14px', borderRadius: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
    soumissionRef: { fontSize: '11px', fontWeight: '600', marginBottom: '6px', padding: '4px 8px', background: 'rgba(0,0,0,0.06)', borderRadius: '4px' },
    bubbleText: { fontSize: '14px', lineHeight: 1.5 },
    bubbleTime: { fontSize: '11px', marginTop: '6px', textAlign: 'right' },
    inputRow: { display: 'flex', gap: '10px', padding: '14px 16px', borderTop: '1px solid #f0f0f0', background: 'white' },
    chatInput: { flex: 1, padding: '10px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', outline: 'none' },
    sendBtn: { padding: '10px 20px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    emptyChat: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#ccc' },
    emptyChatIcon: { fontSize: '48px', marginBottom: '16px' },
    emptyChatText: { fontSize: '16px', fontWeight: '600', color: '#aaa', marginBottom: '6px' },
    emptyChatSub: { fontSize: '13px', color: '#ccc' },
    newMsgBox: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' },
    newForm: { flex: 1, padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px', overflowY: 'auto' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px' },
    textarea: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' },
    newFormActions: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    btnCancel: { padding: '10px 16px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
    btnSend: { padding: '10px 20px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
};