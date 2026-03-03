import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function RegionSoumissions() {
    const [soumissions, setSoumissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [success, setSuccess] = useState('');

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const res = await api.get('/region/soumissions');
        setSoumissions(res.data);
        setLoading(false);
    };

    const handleValider = async (id) => {
        await api.put(`/region/soumissions/${id}/valider`);
        setSuccess('Soumission validée.');
        setSelected(null);
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    const statutStyle = (statut) => {
        if (statut === 'validee') return { bg: '#e8f5e9', color: '#2e7d32', label: 'Validée' };
        if (statut === 'questionnee') return { bg: '#fff8e1', color: '#f57f17', label: 'Questionnée' };
        return { bg: '#e3f2fd', color: '#0288d1', label: 'En attente' };
    };

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Soumissions</h1>
                <p style={styles.subtitle}>Soumissions des sites de votre région</p>
            </div>
            {success && <div style={styles.alert}>{success}</div>}
            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.sectionHeader}>{soumissions.length} soumission(s)</div>
                    <div style={styles.table}>
                        <div style={styles.tableHead}>
                            <div style={styles.col}>Site</div>
                            <div style={styles.col}>Type</div>
                            <div style={styles.col}>Mois</div>
                            <div style={styles.col}>Montant</div>
                            <div style={styles.col}>Statut</div>
                        </div>
                        {soumissions.length === 0 ? <div style={styles.empty}>Aucune soumission.</div>
                            : soumissions.map(s => {
                                const st = statutStyle(s.statut);
                                return (
                                    <div key={s.id} style={styles.tableRow} onClick={() => setSelected(s)}>
                                        <div style={styles.col}><strong>{s.site?.nom}</strong></div>
                                        <div style={styles.col}>
                                            <span style={{ ...styles.badge, background: s.type_ressource === 'eau' ? '#e3f2fd' : '#fff8e1', color: s.type_ressource === 'eau' ? '#0288d1' : '#f57f17' }}>
                                                {s.type_ressource === 'eau' ? 'Eau' : 'Électricité'}
                                            </span>
                                        </div>
                                        <div style={styles.col}>{s.mois}</div>
                                        <div style={styles.col}><strong>{s.montant} DH</strong></div>
                                        <div style={styles.col}>
                                            <span style={{ ...styles.badge, background: st.bg, color: st.color }}>{st.label}</span>
                                        </div>
                                    </div>
                                );
                            })}
                    </div>
                </>
            )}

            {selected && (
                <div style={styles.overlay} onClick={() => setSelected(null)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Détail</h2>
                            <button onClick={() => setSelected(null)} style={styles.closeX}>✕</button>
                        </div>
                        <div style={styles.detailGrid}>
                            {[
                                ['Site', selected.site?.nom],
                                ['Type', selected.type_ressource === 'eau' ? 'Eau' : 'Électricité'],
                                ['Mois', selected.mois],
                                ['Montant', `${selected.montant} DH`],
                                ['Société', selected.societe],
                                ['Date', new Date(selected.date_soumission).toLocaleDateString('fr-FR')],
                            ].map(([label, val]) => (
                                <div key={label} style={styles.detailRow}>
                                    <span style={styles.detailLabel}>{label}</span>
                                    <span style={styles.detailVal}>{val}</span>
                                </div>
                            ))}
                        </div>
                        <div style={styles.modalActions}>
    <button onClick={() => window.print()} style={styles.btnSecondary}>Imprimer</button>
</div>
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
    alert: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '12px' },
    table: { background: 'white', borderRadius: '10px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    tableHead: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '12px 20px', background: '#f8f9fb', borderBottom: '1px solid #eee', gap: '12px' },
    tableRow: { display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', padding: '14px 20px', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', gap: '12px', alignItems: 'center' },
    col: { fontSize: '13.5px', color: '#333' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    empty: { padding: '40px', textAlign: 'center', color: '#aaa' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '12px', padding: '32px', width: '480px', maxWidth: '90vw' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    modalTitle: { fontSize: '18px', fontWeight: '700', color: '#111', margin: 0 },
    closeX: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#aaa' },
    detailGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '24px' },
    detailRow: { padding: '10px 12px', background: '#f8f9fb', borderRadius: '6px' },
    detailLabel: { display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' },
    detailVal: { fontSize: '14px', color: '#111', fontWeight: '500' },
    modalActions: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    btnSecondary: { padding: '9px 18px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#444' },
    btnPrimary: { padding: '9px 18px', background: '#0f1923', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'white' },
};