import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function RegionSoumissions() {
    const [soumissions, setSoumissions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [success, setSuccess] = useState('');

    useEffect(() => { fetchSoumissions(); }, []);

    const fetchSoumissions = async () => {
        const res = await api.get('/region/soumissions');
        setSoumissions(res.data);
        setLoading(false);
    };

    const handleValider = async (id) => {
        await api.put(`/region/soumissions/${id}/valider`);
        setSuccess('Soumission validée!');
        setSelected(null);
        fetchSoumissions();
        setTimeout(() => setSuccess(''), 3000);
    };

    const statutColor = (statut) => {
        if (statut === 'validee') return { bg: '#e8f5e9', color: '#2e7d32' };
        if (statut === 'questionnee') return { bg: '#fff8e1', color: '#f57f17' };
        return { bg: '#e3f2fd', color: '#1565c0' };
    };

    const statutLabel = (statut) => {
        if (statut === 'validee') return '✅ Validée';
        if (statut === 'questionnee') return '❓ Questionnée';
        return '⏳ En attente';
    };

    return (
        <div style={styles.container}>
            <h1 style={styles.title}>📋 Soumissions</h1>
            <p style={styles.subtitle}>Soumissions des sites de votre région</p>

            {success && <div style={styles.success}>{success}</div>}

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <div style={styles.grid}>
                    {soumissions.length === 0 && <div style={styles.empty}>Aucune soumission.</div>}
                    {soumissions.map(s => {
                        const sc = statutColor(s.statut);
                        return (
                            <div key={s.id} style={styles.card} onClick={() => setSelected(s)}>
                                <div style={styles.cardTop}>
                                    <span style={styles.typeIcon}>{s.type_ressource === 'eau' ? '💧' : '⚡'}</span>
                                    <span style={{ ...styles.statut, background: sc.bg, color: sc.color }}>
                                        {statutLabel(s.statut)}
                                    </span>
                                </div>
                                <div style={styles.cardSite}>{s.site?.nom}</div>
                                <div style={styles.cardMois}>{s.mois}</div>
                                <div style={styles.cardMontant}>{s.montant} DH</div>
                            </div>
                        );
                    })}
                </div>
            )}

            {selected && (
                <div style={styles.overlay} onClick={() => setSelected(null)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>Détails</h2>
                        <div style={styles.modalGrid}>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Site:</span> {selected.site?.nom}</div>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Type:</span> {selected.type_ressource === 'eau' ? '💧 Eau' : '⚡ Électricité'}</div>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Mois:</span> {selected.mois}</div>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Montant:</span> {selected.montant} DH</div>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Société:</span> {selected.societe}</div>
                            <div style={styles.modalRow}><span style={styles.modalLabel}>Statut:</span> {statutLabel(selected.statut)}</div>
                        </div>
                        <div style={styles.modalButtons}>
                            <button onClick={() => window.print()} style={styles.btnPrint}>🖨️ Imprimer</button>
                            {selected.statut !== 'validee' && (
                                <button onClick={() => handleValider(selected.id)} style={styles.btnValider}>✅ Valider</button>
                            )}
                        </div>
                        <button onClick={() => setSelected(null)} style={styles.closeBtn}>✕ Fermer</button>
                    </div>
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
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' },
    card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', cursor: 'pointer' },
    cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' },
    typeIcon: { fontSize: '24px' },
    statut: { padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
    cardSite: { fontWeight: '700', fontSize: '16px', color: '#1a1a1a' },
    cardMois: { color: '#1a73e8', fontWeight: '600', fontSize: '14px' },
    cardMontant: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a', marginTop: '4px' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '16px', padding: '32px', width: '500px', maxWidth: '90vw' },
    modalTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '20px' },
    modalGrid: { display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' },
    modalRow: { fontSize: '14px', color: '#333', padding: '8px', background: '#f5f6fa', borderRadius: '6px' },
    modalLabel: { fontWeight: '600', marginRight: '8px' },
    modalButtons: { display: 'flex', gap: '10px', marginBottom: '12px' },
    btnPrint: { padding: '10px 16px', background: '#f5f6fa', border: '1px solid #ddd', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    btnValider: { padding: '10px 16px', background: '#e8f5e9', color: '#2e7d32', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
    closeBtn: { width: '100%', padding: '10px', background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
};