import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Historique() {
    const [envois, setEnvois] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/historique').then(res => {
            setEnvois(res.data);
            setLoading(false);
        });
    }, []);

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>📜 Historique des envois</h1>
            <p style={styles.subtitle}>Tous les montants envoyés aux régions et sites</p>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.tableWrapper}>
                    {envois.length === 0 ? (
                        <div style={styles.empty}>Aucun envoi pour le moment.</div>
                    ) : (
                        <table style={styles.table}>
                            <thead>
                                <tr style={styles.thead}>
                                    <th style={styles.th}>Type</th>
                                    <th style={styles.th}>Envoyé à</th>
                                    <th style={styles.th}>Rôle</th>
                                    <th style={styles.th}>Mois</th>
                                    <th style={styles.th}>Montant</th>
                                    <th style={styles.th}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {envois.map(e => (
                                    <tr key={e.id} style={styles.tr}>
                                        <td style={styles.td}>
                                            {e.type_ressource === 'eau' ? '💧 Eau' : '⚡ Électricité'}
                                        </td>
                                        <td style={styles.td}>ID: {e.receiver_id}</td>
                                        <td style={styles.td}>
                                            <span style={{
                                                ...styles.badge,
                                                background: e.receiver_role === 'region' ? '#e3f2fd' : '#f3e5f5',
                                                color: e.receiver_role === 'region' ? '#1565c0' : '#6a1b9a'
                                            }}>
                                                {e.receiver_role}
                                            </span>
                                        </td>
                                        <td style={styles.td}>{e.mois}</td>
                                        <td style={{ ...styles.td, fontWeight: '700' }}>{e.montant} DH</td>
                                        <td style={styles.td}>
                                            {new Date(e.date_envoi).toLocaleDateString('fr-FR')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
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
    empty: { textAlign: 'center', color: '#666', padding: '40px' },
    tableWrapper: { background: 'white', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    thead: { background: '#f5f6fa' },
    th: { padding: '14px 16px', textAlign: 'left', fontWeight: '600', fontSize: '14px', color: '#333', borderBottom: '2px solid #eee' },
    tr: { borderBottom: '1px solid #f0f0f0' },
    td: { padding: '14px 16px', fontSize: '14px', color: '#333' },
    badge: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
};