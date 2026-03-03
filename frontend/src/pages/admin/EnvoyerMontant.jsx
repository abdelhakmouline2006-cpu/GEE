import { useEffect, useState } from 'react';
import api from '../../api/axios';

const TRIMESTRES = [
    { value: 'T1', label: 'T1 (Janvier - Mars)' },
    { value: 'T2', label: 'T2 (Avril - Juin)' },
    { value: 'T3', label: 'T3 (Juillet - Septembre)' },
    { value: 'T4', label: 'T4 (Octobre - Décembre)' },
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
        setLoading(true);
        setError('');
        setSuccess('');
        try {
            await api.post('/admin/envoyer', {
                receiver_role: 'region',
                receiver_id: parseInt(regionId),
                type_ressource: type,
                mois: `${annee}-${trimestre}`,
                montant: parseFloat(montant)
            });
            setSuccess('Montant envoyé avec succès!');
            setMontant('');
            setRegionId('');
            setTrimestre('');
        } catch (err) {
            setError('Erreur lors de l\'envoi.');
        } finally {
            setLoading(false);
        }
    };

    if (!type) return (
        <div style={styles.container}>
            <h1 style={styles.title}>Envoyer un Montant</h1>
            <p style={styles.subtitle}>Choisissez le type de ressource à envoyer aux régions</p>
            <div style={styles.typeGrid}>
                <div style={styles.typeCardWater} onClick={() => setType('eau')}>
                    <div style={styles.typeIcon}>💧</div>
                    <div style={styles.typeLabel}>Eau</div>
                </div>
                <div style={styles.typeCardElec} onClick={() => setType('electricite')}>
                    <div style={styles.typeIcon}>⚡</div>
                    <div style={styles.typeLabel}>Électricité</div>
                </div>
            </div>
        </div>
    );

    return (
        <div style={styles.container}>
            <div style={styles.header}>
                <button onClick={() => setType('')} style={styles.back}>← Retour</button>
                <h1 style={styles.title}>
                    {type === 'eau' ? '💧 Envoyer Eau aux Régions' : '⚡ Envoyer Électricité aux Régions'}
                </h1>
            </div>

            {success && <div style={styles.success}>{success}</div>}
            {error && <div style={styles.error}>{error}</div>}

            <div style={styles.card}>
                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Région</label>
                        <select value={regionId} onChange={e => setRegionId(e.target.value)}
                            style={styles.input} required>
                            <option value="">-- Sélectionner une région --</option>
                            {regions.map(r => <option key={r.id} value={r.id}>{r.nom}</option>)}
                        </select>
                    </div>

                    <div style={styles.row}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Trimestre</label>
                            <select value={trimestre} onChange={e => setTrimestre(e.target.value)}
                                style={styles.input} required>
                                <option value="">-- Sélectionner --</option>
                                {TRIMESTRES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                            </select>
                        </div>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Année</label>
                            <input type="number" value={annee} onChange={e => setAnnee(e.target.value)}
                                style={styles.input} min="2020" max="2099" required />
                        </div>
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>Montant (DH)</label>
                        <input type="number" value={montant} onChange={e => setMontant(e.target.value)}
                            style={styles.input} placeholder="0.00" min="1" required />
                    </div>

                    <button type="submit" style={{
                        ...styles.button,
                        background: type === 'eau'
                            ? 'linear-gradient(135deg, #1a73e8, #0d47a1)'
                            : 'linear-gradient(135deg, #f9a825, #e65100)'
                    }} disabled={loading}>
                        {loading ? 'Envoi...' : '📤 Envoyer le montant'}
                    </button>
                </form>
            </div>
        </div>
    );
}

const styles = {
    container: { padding: '32px' },
    header: { display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '8px' },
    back: { background: 'none', border: '1px solid #ddd', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer' },
    title: { fontSize: '28px', fontWeight: '700', color: '#1a1a1a', margin: '0 0 8px 0' },
    subtitle: { color: '#666', marginBottom: '32px' },
    typeGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', maxWidth: '500px' },
    typeCardWater: { background: 'linear-gradient(135deg, #e3f2fd, #bbdefb)', border: '2px solid #1a73e8', borderRadius: '16px', padding: '40px', textAlign: 'center', cursor: 'pointer' },
    typeCardElec: { background: 'linear-gradient(135deg, #fff8e1, #ffecb3)', border: '2px solid #f9a825', borderRadius: '16px', padding: '40px', textAlign: 'center', cursor: 'pointer' },
    typeIcon: { fontSize: '48px', marginBottom: '12px' },
    typeLabel: { fontSize: '20px', fontWeight: '700', color: '#1a1a1a' },
    card: { background: 'white', borderRadius: '12px', padding: '32px', maxWidth: '500px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
    form: { display: 'flex', flexDirection: 'column', gap: '20px' },
    row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' },
    inputGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    label: { fontWeight: '600', fontSize: '14px', color: '#333' },
    input: { padding: '12px', borderRadius: '8px', border: '1.5px solid #ddd', fontSize: '15px' },
    button: { padding: '14px', color: 'white', border: 'none', borderRadius: '8px', fontSize: '16px', fontWeight: '600', cursor: 'pointer' },
    success: { background: '#e8f5e9', color: '#2e7d32', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
    error: { background: '#ffebee', color: '#c62828', padding: '12px', borderRadius: '8px', marginBottom: '16px' },
};