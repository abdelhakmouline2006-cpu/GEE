import { useEffect, useState } from 'react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function RegionHome() {
    const [sites, setSites] = useState([]);
    const [envoisRecus, setEnvoisRecus] = useState([]);
    const [envoisEnvoyes, setEnvoisEnvoyes] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();

    useEffect(() => {
        Promise.all([
            api.get('/region/sites'),
            api.get('/region/envois'),
            api.get('/region/envois-envoyes'),
        ]).then(([sitesRes, recusRes, envoyesRes]) => {
            setSites(sitesRes.data);
            setEnvoisRecus(recusRes.data);
            setEnvoisEnvoyes(envoyesRes.data);
            setLoading(false);
        });
    }, []);

    const totalRecuEau = envoisRecus.filter(e => e.type_ressource === 'eau').reduce((s, e) => s + parseFloat(e.montant), 0);
    const totalRecuElec = envoisRecus.filter(e => e.type_ressource === 'electricite').reduce((s, e) => s + parseFloat(e.montant), 0);
    const totalEnvoyeEau = envoisEnvoyes.filter(e => e.type_ressource === 'eau').reduce((s, e) => s + parseFloat(e.montant), 0);
    const totalEnvoyeElec = envoisEnvoyes.filter(e => e.type_ressource === 'electricite').reduce((s, e) => s + parseFloat(e.montant), 0);

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Tableau de bord</h1>
                <p style={styles.subtitle}>Vue d'ensemble de votre région</p>
            </div>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.statsRow}>
                        <div style={styles.statBox}>
                            <div style={styles.statNum}>{sites.length}</div>
                            <div style={styles.statLabel}>Sites</div>
                        </div>
                        <div style={{ ...styles.statBox, borderTop: '3px solid #0288d1' }}>
                            <div style={styles.statLabel}>Eau — Reçu</div>
                            <div style={styles.statNum}>{totalRecuEau.toFixed(0)} DH</div>
                            <div style={styles.statSub}>Distribué: {totalEnvoyeEau.toFixed(0)} DH</div>
                            <div style={{ ...styles.statSub, color: (totalRecuEau - totalEnvoyeEau) >= 0 ? '#2e7d32' : '#c62828' }}>
                                Restant: {(totalRecuEau - totalEnvoyeEau).toFixed(0)} DH
                            </div>
                        </div>
                        <div style={{ ...styles.statBox, borderTop: '3px solid #f57f17' }}>
                            <div style={styles.statLabel}>Électricité — Reçu</div>
                            <div style={styles.statNum}>{totalRecuElec.toFixed(0)} DH</div>
                            <div style={styles.statSub}>Distribué: {totalEnvoyeElec.toFixed(0)} DH</div>
                            <div style={{ ...styles.statSub, color: (totalRecuElec - totalEnvoyeElec) >= 0 ? '#2e7d32' : '#c62828' }}>
                                Restant: {(totalRecuElec - totalEnvoyeElec).toFixed(0)} DH
                            </div>
                        </div>
                    </div>

                    <div style={styles.sectionHeader}>Sites de la région</div>
                    <div style={styles.grid}>
                        {sites.map(site => (
                            <div key={site.id} style={styles.card}>
                                <div style={styles.cardName}>{site.nom}</div>
                            </div>
                        ))}
                    </div>
                </>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '32px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    statsRow: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '36px' },
    statBox: { background: 'white', borderRadius: '10px', padding: '20px 24px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', borderTop: '3px solid #388e3c' },
    statNum: { fontSize: '28px', fontWeight: '700', color: '#111', margin: '6px 0 4px' },
    statLabel: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    statSub: { fontSize: '12px', color: '#888', marginTop: '4px' },
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '14px' },
    card: { background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    cardName: { fontWeight: '600', fontSize: '15px', color: '#111' },
};