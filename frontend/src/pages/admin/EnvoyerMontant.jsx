import { useEffect, useState } from 'react';
import api from '../../api/axios';

const TRIMESTRES = [
    { value: 'T1', label: 'T1 — Janvier à Mars' },
    { value: 'T2', label: 'T2 — Avril à Juin' },
    { value: 'T3', label: 'T3 — Juillet à Septembre' },
    { value: 'T4', label: 'T4 — Octobre à Décembre' },
];

export default function EnvoyerMontant() {
    const [regions, setRegions] = useState([]);
    const [type, setType] = useState('');
    const [regionId, setRegionId] = useState('');
    const [trimestre, setTrimestre] = useState('');
    const [annee, setAnnee] = useState(new Date().getFullYear().toString());
    const [montant, setMontant] = useState('');
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api.get('/admin/regions').then(res => setRegions(res.data));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true); setError(''); setSuccess('');
        try {
            await api.post('/admin/envoyer', {
                receiver_role: 'region',
                receiver_id: parseInt(regionId),
                type_ressource: type,
                mois: `${annee}-${trimestre}`,
                montant: parseFloat(montant)
            });
            setSuccess('Montant envoyé avec succès.');
            setMontant(''); setRegionId(''); setTrimestre('');
        } catch {
            setError('Erreur lors de l\'envoi.');
        } finally {
            setLoading(false);
        }
    };

    if (!type) return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Envoyer un montant</h1>
                <p style={styles.subtitle}>Sélectionnez le type de ressource à envoyer aux régions</p>
            </div>
            <div style={styles.typeGrid}>
                <div style={styles.typeCard} onClick={() => setType('eau')}>
                    <div style={styles.typeAccent} />
                    <div style={styles.typeLabel}>Eau</div>
                    <div style={styles.typeDesc}>Envoi trimestriel aux régions</div>
                    <div style={styles.typeArrow}>→</div>
                </div>
                <div style={{ ...styles.typeCard, ...styles.typeCardElec }} onClick={() => setType('electricite')}>
                    <div style={{ ...styles.typeAccent, background: '#f57f17' }} />
                    <div style={styles.typeLabel}>Électricité</div>
                    <div style={styles.typeDesc}>Envoi trimestriel aux régions</div>
                    <div style={styles.typeArrow}>→</div>
                </div>
            </div>
        </div>
    );

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <button onClick={() => setType('')} style={styles.back}>← Retour</button>
                <h1 style={styles.title}>
                    Envoi — {type === 'eau' ? 'Eau' : 'Électricité'}
                </h1>
                <p style={styles.subtitle}>Renseignez les informations d'envoi trimestriel</p>
            </div>

            {success && <div style={styles.alertSuccess}>{success}</div>}
            {error && <div style={styles.alertError}>{error}</div>}

            <div style={styles.formCard}>
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.field}>
                        <label style={styles.label}>Région destinataire</label>
                        <select value={regionId} onChange={e => setRegionId(e.target.value)} style={styles.input} required>
                            <option value="">— Sélectionner une région —</option>
                            {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                        </select>
                    </div>
                    <div style={styles.row}>
                        <div style={styles.field}>
                            <label style={styles.label}>Trimestre</label>
                            <select value={trimestre} onChange={e => setTrimestre(e.target.value)} style={styles.input} required>
                                <option value="">— Sélectionner —</option>
                                {TRIMESTRES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                        <div style={styles.field}>
                            <label style={styles.label}>Année</label>
                            <input type="number" value={annee} onChange={e => setAnnee(e.target.value)}
                                style={styles.input} min="2020" max="2099" required />
                        </div>
                    </div>
                    <div style={styles.field}>
                        <label style={styles.label}>Montant (DH)</label>
                        <input type="number" value={montant} onChange={e => setMontant(e.target.value)}
                            style={styles.input} placeholder="0.00" min="1" required />
                    </div>
                    <button type="submit" style={styles.btn} disabled={loading}>
                        {loading ? 'Envoi en cours...' : 'Confirmer l\'envoi'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif" },
    pageHeader: { marginBottom: '32px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    back: { background: 'none', border: '1px solid #e0e0e0', padding: '7px 14px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', color: '#555', marginBottom: '16px', display: 'block' },
    typeGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', maxWidth: '560px' },
    typeCard: { background: 'white', borderRadius: '10px', padding: '28px', cursor: 'pointer', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', position: 'relative', overflow: 'hidden', transition: 'box-shadow 0.2s' },
    typeCardElec: {},
    typeAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: '#0288d1' },
    typeLabel: { fontSize: '20px', fontWeight: '700', color: '#111', marginBottom: '6px', marginTop: '8px' },
    typeDesc: { fontSize: '13px', color: '#888', marginBottom: '20px' },
    typeArrow: { fontSize: '20px', color: '#ccc' },
    alertSuccess: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    alertError: { background: '#ffebee', color: '#c62828', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    formCard: { background: 'white', borderRadius: '10px', padding: '32px', maxWidth: '520px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    field: { display: 'flex', flexDirection: 'column', gap: '8px' },
    label: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    input: { padding: '11px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', background: 'white', color: '#111' },
    btn: { padding: '13px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', fontSize: '14px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' },
};