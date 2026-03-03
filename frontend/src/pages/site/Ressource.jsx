import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Ressource({ type }) {
    const [soumissions, setSoumissions] = useState([]);
    const [caisse, setCaisse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({ societe: '', montant: '', facture: null });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const isWater = type === 'eau';
    const color = isWater ? '#1a73e8' : '#f9a825';
    const bgColor = isWater ? '#e3f2fd' : '#fff8e1';

    useEffect(() => { fetchData(); }, [type]);

    const fetchData = async () => {
    setLoading(true);
    const [soumRes, caisseRes] = await Promise.all([
        api.get('/site/soumissions'),
        api.get('/site/caisse'),
    ]);
    setSoumissions(soumRes.data.filter(s => s.type_ressource === type));
    
    // Find caisse for this specific type
    const caisseData = Array.isArray(caisseRes.data) 
        ? caisseRes.data.find(c => c.type_ressource === type)
        : caisseRes.data;
    setCaisse(caisseData);
    setLoading(false);
};

    // Generate last 6 months based on calendar
    const getMonths = () => {
        const today = new Date();
        const months = [];
        for (let i = 0; i < 6; i++) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const mois = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            months.push(mois);
        }
        return months;
    };

    const isSubmitted = (mois) => soumissions.some(s => s.mois === mois);

    const canSubmit = (mois) => {
        const [year, month] = mois.split('-').map(Number);
        const prevMonth = month === 1
            ? `${year - 1}-12`
            : `${year}-${String(month - 1).padStart(2, '0')}`;
        const anyExists = soumissions.length > 0;
        const prevSubmitted = soumissions.some(s => s.mois === prevMonth);
        return !anyExists || prevSubmitted;
    };

    const getMontantForMois = (mois) => {
        const s = soumissions.find(s => s.mois === mois);
        return s ? s.montant : null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');
        try {
            const formData = new FormData();
            formData.append('type_ressource', type);
            formData.append('societe', form.societe);
            formData.append('mois', selected.mois);
            formData.append('montant', form.montant);
            if (form.facture) formData.append('facture', form.facture);

            await api.post('/site/soumettre', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setSuccess('Soumission envoyée!');
            setSelected(null);
            setForm({ societe: '', montant: '', facture: null });
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur.');
        } finally {
            setSubmitting(false);
        }
    };

    const months = getMonths();

    return (
        <div style={styles.container}>
            <div style={{ ...styles.header, background: bgColor, borderBottom: `3px solid ${color}` }}>
                <span style={styles.headerIcon}>{isWater ? '💧' : '⚡'}</span>
                <div>
                    <h1 style={{ ...styles.title, color }}>{isWater ? 'Eau' : 'Électricité'}</h1>
                    <div style={styles.caisse}>
                        Caisse: <strong>{caisse?.solde || 0} DH</strong>
                    </div>
                </div>
            </div>

            {success && <div style={styles.success}>{success}</div>}
            {error && <div style={styles.error}>{error}</div>}

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <h2 style={styles.sectionTitle}>Mois disponibles</h2>
                    <div style={styles.grid}>
                        {months.map(mois => {
                            const submitted = isSubmitted(mois);
                            const submittable = canSubmit(mois);
                            const montant = getMontantForMois(mois);

                            return (
                                <div key={mois} style={{
                                    ...styles.card,
                                    opacity: submitted ? 0.7 : 1,
                                    borderTop: `4px solid ${submitted ? '#4caf50' : color}`
                                }}>
                                    <div style={styles.cardMois}>{mois}</div>
                                    {montant && (
                                        <div style={styles.cardMontant}>{montant} DH</div>
                                    )}
                                    {submitted ? (
                                        <div style={styles.submittedBadge}>✅ Soumis</div>
                                    ) : (
                                        <button
                                            onClick={() => submittable && setSelected({ mois })}
                                            style={{
                                                ...styles.submitBtn,
                                                background: submittable ? color : '#ccc',
                                                cursor: submittable ? 'pointer' : 'not-allowed'
                                            }}
                                            disabled={!submittable}
                                        >
                                            {submittable ? 'Soumettre' : 'Mois précédent requis'}
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>

                    <h2 style={styles.sectionTitle}>Historique</h2>
                    <div style={styles.histList}>
                        {soumissions.length === 0 ? (
                            <div style={styles.empty}>Aucune soumission.</div>
                        ) : soumissions.map(s => (
                            <div key={s.id} style={styles.histItem}>
                                <div style={styles.histMois}>{s.mois}</div>
                                <div style={styles.histMontant}>{s.montant} DH</div>
                                <div style={{ ...styles.histStatut, color: s.statut === 'validee' ? '#2e7d32' : '#1565c0' }}>
                                    {s.statut === 'validee' ? '✅ Validée' : '⏳ En attente'}
                                </div>
                            </div>
                        ))}
                    </div>
                </>
            )}

            {selected && (
                <div style={styles.overlay} onClick={() => setSelected(null)}>
                    <div style={styles.modal} onClick={e => e.stopPropagation()}>
                        <h2 style={styles.modalTitle}>Soumettre - {selected.mois}</h2>
                        <form onSubmit={handleSubmit} style={styles.form}>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Société</label>
                                <input value={form.societe}
                                    onChange={e => setForm({ ...form, societe: e.target.value })}
                                    style={styles.input} placeholder="Nom de la société..." required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Montant utilisé (DH)</label>
                                <input type="number" value={form.montant}
                                    onChange={e => setForm({ ...form, montant: e.target.value })}
                                    style={styles.input} placeholder="0.00" min="1" required />
                            </div>
                            <div style={styles.inputGroup}>
                                <label style={styles.label}>Photo de facture</label>
                                <input type="file" accept="image/*,application/pdf"
                                    onChange={e => setForm({ ...form, facture: e.target.files[0] })}
                                    style={styles.input} />
                            </div>
                            <button type="submit"
                                style={{ ...styles.submitBtnModal, background: color }}
                                disabled={submitting}>
                                {submitting ? 'Envoi...' : '📤 Soumettre'}
                            </button>
                        </form>
                        <button onClick={() => setSelected(null)} style={styles.closeBtn}>✕ Fermer</button>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: { padding: '0' },
    header: { display: 'flex', alignItems: 'center', gap: '20px', padding: '32px', marginBottom: '32px' },
    headerIcon: { fontSize: '56px' },
    title: { fontSize: '32px', fontWeight: '700', margin: '0 0 4px 0' },
    caisse: { fontSize: '18px', color: '#333' },
    sectionTitle: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a', margin: '0 32px 16px' },
    loading: { textAlign: 'center', color: '#666', padding: '40px' },
    empty: { color: '#666', textAlign: 'center', padding: '20px 32px' },
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 32px', margin: '0 32px 16px', borderRadius: '8px' },
    error: { background: '#ffebee', color: '#c62828', padding: '12px 32px', margin: '0 32px 16px', borderRadius: '8px' },
    grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', padding: '0 32px', marginBottom: '32px' },
    card: { background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', textAlign: 'center' },
    cardMois: { fontWeight: '700', fontSize: '16px', color: '#1a1a1a', marginBottom: '8px' },
    cardMontant: { fontSize: '22px', fontWeight: '700', color: '#333', marginBottom: '16px' },
    submittedBadge: { color: '#2e7d32', fontWeight: '600', fontSize: '14px' },
    submitBtn: { color: 'white', border: 'none', borderRadius: '8px', padding: '10px 16px', fontWeight: '600', fontSize: '14px', width: '100%' },
    histList: { display: 'flex', flexDirection: 'column', gap: '8px', padding: '0 32px 32px' },
    histItem: { background: 'white', borderRadius: '8px', padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 6px rgba(0,0,0,0.06)' },
    histMois: { fontWeight: '600', color: '#333' },
    histMontant: { fontWeight: '700', color: '#1a1a1a' },
    histStatut: { fontWeight: '600', fontSize: '14px' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '16px', padding: '32px', width: '450px', maxWidth: '90vw' },
    modalTitle: { fontSize: '20px', fontWeight: '700', marginBottom: '20px' },
    form: { display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '12px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
    label: { fontWeight: '600', fontSize: '14px', color: '#333' },
    input: { padding: '10px 12px', borderRadius: '8px', border: '1.5px solid #ddd', fontSize: '14px' },
    submitBtnModal: { padding: '12px', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', fontSize: '15px', cursor: 'pointer' },
    closeBtn: { width: '100%', padding: '10px', background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600' },
};