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

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>🔔 Notifications</h1>
            <p style={styles.subtitle}>Vos notifications de validation</p>
            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.list}>
                    {notifications.length === 0 ? <div style={styles.empty}>Aucune notification.</div>
                        : notifications.map(n => (
                            <div key={n.id} style={{ ...styles.card, opacity: n.lu ? 0.6 : 1 }}>
                                <div style={styles.cardTop}>
                                    <span style={styles.icon}>{n.lu ? '🔕' : '🔔'}</span>
                                    <span style={styles.date}>{new Date(n.date_creation).toLocaleDateString('fr-FR')}</span>
                                </div>
                                <div style={styles.content}>{n.contenu}</div>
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
    container: { padding: '32px' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '32px' },
    loading: { textAlign: 'center', color: '#666', padding: '40px' },
    empty: { color: '#666', textAlign: 'center', padding: '40px' },
    list: { display: 'flex', flexDirection: 'column', gap: '12px' },
    card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    cardTop: { display: 'flex', justifyContent: 'space-between', marginBottom: '10px' },
    icon: { fontSize: '20px' },
    date: { fontSize: '12px', color: '#999' },
    content: { fontSize: '15px', color: '#333', marginBottom: '12px' },
    luBtn: { background: '#e3f2fd', color: '#1565c0', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' },
};