
import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function AdminHome() {
    const [regions, setRegions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/regions').then(res => {
            setRegions(res.data);
            setLoading(false);
        });
    }, []);

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Tableau de bord</h1>
                <p style={styles.subtitle}>Vue d'ensemble des régions et sites</p>
            </div>

            <div style={styles.statsRow}>
                <div style={styles.statBox}>
                    <div style={styles.statNum}>{regions.length}</div>
                    <div style={styles.statLabel}>Régions</div>
                </div>
                <div style={styles.statBox}>
                    <div style={styles.statNum}>{regions.reduce((s, r) => s + (r.sites?.length || 0), 0)}</div>
                    <div style={styles.statLabel}>Sites</div>
                </div>
            </div>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.section}>
                    <div style={styles.sectionHeader}>Régions actives</div>
                    <div style={styles.grid}>
                        {regions.map(region => (
                            <div key={region.id} style={styles.card}>
                                <div style={styles.cardHeader}>
                                    <div style={styles.cardTitle}>{region.nom}</div>
                                    <div style={styles.cardBadge}>{region.sites?.length || 0} sites</div>
                                </div>
                                <div style={styles.siteList}>
                                    {region.sites?.map(site => (
                                        <div key={site.id} style={styles.siteItem}>
                                            <div style={styles.siteDot} />
                                            {site.nom}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '32px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    statsRow: { display: 'flex', gap: '16px', marginBottom: '36px' },
    statBox: { background: 'white', borderRadius: '10px', padding: '20px 28px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', minWidth: '140px', borderTop: '3px solid #0288d1' },
    statNum: { fontSize: '32px', fontWeight: '700', color: '#111' },
    statLabel: { fontSize: '12px', color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginTop: '4px' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    section: {},
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' },
    card: { background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
    cardTitle: { fontSize: '15px', fontWeight: '700', color: '#111' },
    cardBadge: { background: '#e3f2fd', color: '#0288d1', padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
    siteList: { display: 'flex', flexDirection: 'column', gap: '8px' },
    siteItem: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '13px', color: '#555', padding: '6px 10px', background: '#f8f9fb', borderRadius: '6px' },
    siteDot: { width: '5px', height: '5px', borderRadius: '50%', background: '#0288d1', flexShrink: 0 },
};