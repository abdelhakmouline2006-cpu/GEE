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
            <h1 style={styles.title}>Tableau de bord</h1>
            <p style={styles.subtitle}>Vue d'ensemble de votre région</p>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.statsGrid}>
                        <div style={styles.statCard}>
                            <div style={styles.statLabel}>Sites</div>
                            <div style={styles.statValue}>{sites.length}</div>
                        </div>
                        <div style={{ ...styles.statCard, borderTop: '4px solid #1a73e8' }}>
                            <div style={styles.statLabel}>Reçu Eau</div>
                            <div style={styles.statValue}>{totalRecuEau.toFixed(2)} DH</div>
                            <div style={styles.statSub}>Distribué: {totalEnvoyeEau.toFixed(2)} DH</div>
                            <div style={styles.statSub}>Restant: {(totalRecuEau - totalEnvoyeEau).toFixed(2)} DH</div>
                        </div>
                        <div style={{ ...styles.statCard, borderTop: '4px solid #f9a825' }}>
                            <div style={styles.statLabel}>Reçu Électricité</div>
                            <div style={styles.statValue}>{totalRecuElec.toFixed(2)} DH</div>
                            <div style={styles.statSub}>Distribué: {totalEnvoyeElec.toFixed(2)} DH</div>
                            <div style={styles.statSub}>Restant: {(totalRecuElec - totalEnvoyeElec).toFixed(2)} DH</div>
                        </div>
                    </div>

                    <h2 style={styles.sectionTitle}>Sites de ma région</h2>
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
    container: { padding: '32px' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '32px' },
    loading: { textAlign: 'center', color: '#666', padding: '40px' },
    statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginBottom: '32px' },
    statCard: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', borderTop: '4px solid #2e7d32' },
    statLabel: { color: '#666', fontSize: '13px', fontWeight: '600', marginBottom: '8px', textTransform: 'uppercase' },
    statValue: { fontSize: '24px', fontWeight: '700', color: '#1a1a1a', marginBottom: '4px' },
    statSub: { fontSize: '12px', color: '#888', marginTop: '2px' },
    sectionTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '16px', color: '#1a1a1a' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' },
    card: { background: 'white', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', textAlign: 'center' },
    cardName: { fontWeight: '600', fontSize: '16px', color: '#1a1a1a' },
};