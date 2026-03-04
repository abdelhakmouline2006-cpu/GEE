import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Historique() {
    const [envois, setEnvois] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterAnnee, setFilterAnnee] = useState('');

    useEffect(() => {
        api.get('/admin/historique').then(res => {
            setEnvois(res.data);
            setFiltered(res.data);
            setLoading(false);
        });
    }, []);

    useEffect(() => {
        let result = envois;
        if (search) {
            result = result.filter(e =>
                e.receiver_nom?.toLowerCase().includes(search.toLowerCase()) ||
                e.sender?.nom?.toLowerCase().includes(search.toLowerCase()) ||
                e.mois?.includes(search)
            );
        }
        if (filterType) result = result.filter(e => e.type_ressource === filterType);
        if (filterAnnee) result = result.filter(e => e.mois?.startsWith(filterAnnee));
        setFiltered(result);
    }, [search, filterType, filterAnnee, envois]);

    const years = [...new Set(envois.map(e => e.mois?.substring(0, 4)))].filter(Boolean).sort().reverse();

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Historique des envois</h1>
                <p style={styles.subtitle}>Tous les montants envoyés aux régions</p>
            </div>

            <div style={styles.filters}>
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={styles.searchInput}
                    placeholder="Rechercher par destinataire, envoyeur, mois..."
                />
                <select value={filterType} onChange={e => setFilterType(e.target.value)} style={styles.select}>
                    <option value="">Tous les types</option>
                    <option value="eau">Eau</option>
                    <option value="electricite">Électricité</option>
                </select>
                <select value={filterAnnee} onChange={e => setFilterAnnee(e.target.value)} style={styles.select}>
                    <option value="">Toutes les années</option>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                {(search || filterType || filterAnnee) && (
                    <button onClick={() => { setSearch(''); setFilterType(''); setFilterAnnee(''); }} style={styles.clearBtn}>
                        Réinitialiser
                    </button>
                )}
            </div>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.sectionHeader}>{filtered.length} envoi(s)</div>
                    <div style={styles.table}>
                        <div style={styles.tableHead}>
                            <div style={styles.col}>Envoyé par</div>
                            <div style={styles.col}>Destinataire</div>
                            <div style={styles.col}>Type</div>
                            <div style={styles.col}>Période</div>
                            <div style={styles.col}>Montant</div>
                            <div style={styles.col}>Date</div>
                        </div>
                        {filtered.length === 0 ? (
                            <div style={styles.empty}>Aucun résultat.</div>
                        ) : filtered.map(e => (
                            <div key={e.id} style={styles.tableRow}>
                                <div style={styles.col}>{e.sender?.nom || 'Admin'}</div>
                                <div style={styles.col}>
                                    <span style={{ ...styles.badge, background: e.receiver_role === 'region' ? '#e3f2fd' : '#f3e5f5', color: e.receiver_role === 'region' ? '#0288d1' : '#7b1fa2' }}>
                                        {e.receiver_nom || '—'}
                                    </span>
                                </div>
                                <div style={styles.col}>
                                    <span style={{ ...styles.badge, background: e.type_ressource === 'eau' ? '#e3f2fd' : '#fff8e1', color: e.type_ressource === 'eau' ? '#0288d1' : '#f57f17' }}>
                                        {e.type_ressource === 'eau' ? 'Eau' : 'Électricité'}
                                    </span>
                                </div>
                                <div style={styles.col}>{e.mois}</div>
                                <div style={styles.col}><strong>{e.montant} DH</strong></div>
                                <div style={styles.col}>{new Date(e.date_envoi).toLocaleDateString('fr-FR')}</div>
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
    pageHeader: { marginBottom: '28px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    filters: { display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' },
    searchInput: { padding: '10px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', flex: 1, minWidth: '240px' },
    select: { padding: '10px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', background: 'white' },
    clearBtn: { padding: '10px 16px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#555' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '12px' },
    table: { background: 'white', borderRadius: '10px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    tableHead: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', padding: '12px 20px', background: '#f8f9fb', borderBottom: '1px solid #eee', gap: '12px' },
    tableRow: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', padding: '14px 20px', borderBottom: '1px solid #f0f0f0', gap: '12px', alignItems: 'center' },
    col: { fontSize: '13.5px', color: '#333' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    empty: { padding: '40px', textAlign: 'center', color: '#aaa' },
};