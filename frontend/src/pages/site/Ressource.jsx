import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Ressource({ type }) {
    const [soumissions, setSoumissions] = useState([]);
    const [caisses, setCaisses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({ societe: '', montant: '', facture: null });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const isWater = type === 'eau';
    const accentColor = isWater ? '#0288d1' : '#f57f17';

    useEffect(() => { fetchData(); }, [type]);

    const fetchData = async () => {
        setLoading(true);
        const [soumRes, caisseRes] = await Promise.all([
            api.get('/site/soumissions'),
            api.get('/site/caisse'),
        ]);
        setSoumissions(soumRes.data.filter(s => s.type_ressource === type));
        setCaisses(Array.isArray(caisseRes.data) ? caisseRes.data : [caisseRes.data]);
        setLoading(false);
    };

    const getCaisseForType = () => {
        const c = caisses.find(c => c.type_ressource === type);
        return c?.solde || 0;
    };

    const getMonths = () => {
        const today = new Date();
        return Array.from({ length: 6 }, (_, i) => {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        });
    };

    const isSubmitted = (mois) => soumissions.some(s => s.mois === mois);

    const canSubmit = (mois) => {
        const [year, month] = mois.split('-').map(Number);
        const prevMonth = month === 1 ? `${year - 1}-12` : `${year}-${String(month - 1).padStart(2, '0')}`;
        return soumissions.length === 0 || soumissions.some(s => s.mois === prevMonth);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true); setError('');
        try {
            const formData = new FormData();
            formData.append('type_ressource', type);
            formData.append('societe', form.societe);
            formData.append('mois', selected.mois);
            formData.append('montant', form.montant);
            if (form.facture) formData.append('facture', form.facture);
            await api.post('/site/soumettre', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            setSuccess('Soumission envoyée avec succès.');
            setSelected(null);
            setForm({ societe: '', montant: '', facture: null });
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur.');
        } finally { setSubmitting(false); }
    };

    const months = getMonths();
    const solde = getCaisseForType();

    return (
        <div style={styles.container}>
            <div style={{ ...styles.topBar, borderBottom: `2px solid ${accentColor}` }}>
                <div>
                    <div style={styles.topBarLabel}>{isWater ? 'Eau' : 'Électricité'}</div>
                    <div style={styles.topBarSub}>Gestion des soumissions</div>
                </div>
                <div style={styles.caisseBox}>
                    <div style={styles.caisseLabel}>Solde disponible</div>
                    <div style={{ ...styles.caisseValue, color: accentColor }}>{solde} DH</div>
                </div>
            </div>

            <div style={styles.content}>
                {success && <div style={styles.alertSuccess}>{success}</div>}
                {error && <div style={styles.alertError}>{error}</div>}

                {loading ? <div style={styles.loading}>Chargement...</div> : (
                    <>
                        <div style={styles.sectionHeader}>Mois disponibles</div>
                        <div style={styles.grid}>
                            {months.map(mois => {
                                const submitted = isSubmitted(mois);
                                const submittable = canSubmit(mois);
                                return (
                                    <div key={mois} style={{ ...styles.card, borderTop: `3px solid ${submitted ? '#4caf50' : accentColor}`, opacity: submitted ? 0.75 : 1 }}>
                                        <div style={styles.cardMois}>{mois}</div>
                                        {submitted ? (
                                            <div style={styles.submittedTag}>Soumis</div>
                                        ) : (
                                            <button
                                                onClick={() => submittable && setSelected({ mois })}
                                                disabled={!submittable}
                                                style={{ ...styles.submitBtn, background: submittable ? accentColor : '#e0e0e0', color: submittable ? 'white' : '#aaa', cursor: submittable ? 'pointer' : 'not-allowed' }}>
                                                {submittable ? 'Soumettre' : 'Mois précédent requis'}
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        <div style={styles.sectionHeader}>Historique</div>
                        <div style={styles.histTable}>
                            {soumissions.length === 0 ? <div style={styles.empty}>Aucune soumission.</div>
                                : soumissions.map(s => (
                                    <div key={s.id} style={styles.histRow}>
                                        <div style={styles.histMois}>{s.mois}</div>
                                        <div style={styles.histSociete}>{s.societe}</div>
                                        <div style={styles.histMontant}>{s.montant} DH</div>
                                        <div style={{ ...styles.histStatut, color: s.statut === 'validee' ? '#2e7d32' : '#0288d1' }}>
                                            {s.statut === 'validee' ? 'Validée' : 'En attente'}
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </>
                )}
            </div>

            {selected && (
                <div style={styles.overlay} onClick={() => setSelected(null)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>Soumettre — {selected.mois}</h2>
                            <button onClick={() => setSelected(null)} style={styles.closeX}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.field}>
                                <label style={styles.label}>Société</label>
                                <input value={form.societe} onChange={e => setForm({ ...form, societe: e.target.value })}
                                    style={styles.input} placeholder="Nom de la société..." required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Montant utilisé (DH)</label>
                                <input type="number" value={form.montant} onChange={e => setForm({ ...form, montant: e.target.value })}
                                    style={styles.input} placeholder="0.00" min="1" required />
                            </div>
                            <div style={styles.field}>
                                <label style={styles.label}>Facture (image ou PDF)</label>
                                <input type="file" accept="image/*,application/pdf"
                                    onChange={e => setForm({ ...form, facture: e.target.files[0] })}
                                    style={styles.input} />
                            </div>
                            <button type="submit" style={{ ...styles.btn, background: accentColor }} disabled={submitting}>
                                {submitting ? 'Envoi...' : 'Confirmer la soumission'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { fontFamily: "'Segoe UI', system-ui, sans-serif" },
    topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px 40px', background: 'white', marginBottom: '0' },
    topBarLabel: { fontSize: '22px', fontWeight: '700', color: '#111' },
    topBarSub: { fontSize: '13px', color: '#888', marginTop: '2px' },
    caisseBox: { textAlign: 'right' },
    caisseLabel: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    caisseValue: { fontSize: '28px', fontWeight: '700', marginTop: '2px' },
    content: { padding: '32px 40px' },
    alertSuccess: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    alertError: { background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '14px', marginTop: '8px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '14px', marginBottom: '36px' },
    card: { background: 'white', borderRadius: '10px', padding: '20px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', textAlign: 'center' },
    cardMois: { fontWeight: '700', fontSize: '15px', color: '#111', marginBottom: '14px' },
    submittedTag: { fontSize: '12px', color: '#4caf50', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' },
    submitBtn: { border: 'none', borderRadius: '6px', padding: '9px 14px', fontWeight: '600', fontSize: '12px', width: '100%' },
    histTable: { background: 'white', borderRadius: '10px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    histRow: { display: 'grid', gridTemplateColumns: '1fr 1.5fr 1fr 1fr', padding: '14px 20px', borderBottom: '1px solid #f0f0f0', alignItems: 'center', gap: '12px' },
    histMois: { fontSize: '14px', fontWeight: '600', color: '#111' },
    histSociete: { fontSize: '13px', color: '#666' },
    histMontant: { fontSize: '14px', fontWeight: '700', color: '#111' },
    histStatut: { fontSize: '12px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.3px' },
    empty: { padding: '40px', textAlign: 'center', color: '#aaa' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '12px', padding: '32px', width: '440px', maxWidth: '90vw' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    modalTitle: { fontSize: '18px', fontWeight: '700', color: '#111', margin: 0 },
    closeX: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#aaa' },
    form: { display: 'flex', flexDirection: 'column', gap: '18px' },
    field: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px' },
    btn: { padding: '13px', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};