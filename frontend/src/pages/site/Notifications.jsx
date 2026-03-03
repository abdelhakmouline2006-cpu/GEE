import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function SiteNotifications() {
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/notifications').then(res => { setNotifications(res.data); setLoading(false); });
    }, []);

    const handleLu = async (id) => {
        await api.put(`/notifications/${id}/lu`);
        setNotifications(notifications.map(n => n.id === id ? { ...n, lu: 1 } : n));
    };

    const unread = notifications.filter(n => !n.lu).length;

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Notifications</h1>
                <p style={styles.subtitle}>{unread > 0 ? `${unread} non lue(s)` : 'Tout est à jour'}</p>
            </div>
            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.list}>
                    {notifications.length === 0 ? <div style={styles.empty}>Aucune notification.</div>
                        : notifications.map(n => (
                            <div key={n.id} style={{ ...styles.card, opacity: n.lu ? 0.6 : 1, borderLeft: n.lu ? '3px solid #e0e0e0' : '3px solid #0288d1' }}>
                                <div style={styles.cardTop}>
                                    <span style={{ ...styles.tag, background: n.lu ? '#f0f0f0' : '#e3f2fd', color: n.lu ? '#aaa' : '#0288d1' }}>
                                        {n.lu ? 'Lu' : 'Nouveau'}
                                    </span>
                                    <span style={styles.date}>{new Date(n.date_creation).toLocaleDateString('fr-FR')}</span>
                                </div>
                                <div style={styles.body}>{n.contenu}</div>
                                {!n.lu && (
                                    <button onClick={() => handleLu(n.id)} style={styles.luBtn}>
                                        Marquer comme lu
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
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    empty: { textAlign: 'center', color: '#aaa', padding: '40px' },
    list: { display: 'flex', flexDirection: 'column', gap: '12px' },
    card: { background: 'white', borderRadius: '10px', padding: '18px 20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
    tag: { padding: '3px 10px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' },
    date: { fontSize: '12px', color: '#bbb' },
    body: { fontSize: '14px', color: '#444', lineHeight: 1.6, marginBottom: '10px' },
    luBtn: { background: 'none', border: '1px solid #e0e0e0', borderRadius: '4px', padding: '5px 14px', cursor: 'pointer', fontSize: '12px', color: '#555', fontWeight: '500' },
};