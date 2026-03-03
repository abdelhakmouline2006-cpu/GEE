import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Soumissions() {
    const [soumissions, setSoumissions] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState('');
    const [receiverId, setReceiverId] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const [success, setSuccess] = useState('');
    const [zoomedImg, setZoomedImg] = useState(null);

    useEffect(() => { fetchData(); }, []);

    const fetchData = async () => {
        const [soumRes, usersRes] = await Promise.all([
            api.get('/admin/soumissions'),
            api.get('/admin/users')
        ]);
        setSoumissions(soumRes.data);
        setUsers(usersRes.data);
        setLoading(false);
    };

    const handleValider = async (id) => {
        await api.put(`/admin/soumissions/${id}/valider`);
        setSuccess('Soumission validée.');
        setSelected(null);
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
    };

    const handleSendMessage = async () => {
        if (!message.trim() || !receiverId) return;
        setSendingMessage(true);
        await api.post('/messages', { receiver_id: parseInt(receiverId), contenu: message });
        setMessage(''); setReceiverId('');
        setSendingMessage(false);
        setSuccess('Message envoyé.');
        setTimeout(() => setSuccess(''), 3000);
    };

    const statutStyle = (statut) => {
        if (statut === 'validee') return { bg: '#e8f5e9', color: '#2e7d32', label: 'Validée' };
        if (statut === 'questionnee') return { bg: '#fff8e1', color: '#f57f17', label: 'Questionnée' };
        return { bg: '#e3f2fd', color: '#0288d1', label: 'En attente' };
    };

    const getFactureUrl = (f) => f ? `http://127.0.0.1:8000/storage/${f}` : null;

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Soumissions</h1>
                <p style={styles.subtitle}>Gestion des soumissions des sites</p>
            </div>

            {success && <div style={styles.alert}>{success}</div>}

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.sectionHeader}>
                        {soumissions.length} soumission(s) au total
                    </div>
                    <div style={styles.table}>
                        <div style={styles.tableHead}>
                            <div style={styles.col}>Site</div>
                            <div style={styles.col}>Région</div>
                            <div style={styles.col}>Type</div>
                            <div style={styles.col}>Mois</div>
                            <div style={styles.col}>Montant</div>
                            <div style={styles.col}>Statut</div>
                        </div>
                        {soumissions.length === 0 ? (
                            <div style={styles.empty}>Aucune soumission.</div>
                        ) : soumissions.map(s => {
                            const st = statutStyle(s.statut);
                            return (
                                <div key={s.id} style={styles.tableRow} onClick={() => { setSelected(s); setReceiverId(''); setMessage(''); }}>
                                    <div style={styles.col}><strong>{s.site?.nom}</strong></div>
                                    <div style={styles.col}>{s.site?.region?.nom}</div>
                                    <div style={styles.col}>
                                        <span style={{ ...styles.typeBadge, background: s.type_ressource === 'eau' ? '#e3f2fd' : '#fff8e1', color: s.type_ressource === 'eau' ? '#0288d1' : '#f57f17' }}>
                                            {s.type_ressource === 'eau' ? 'Eau' : 'Électricité'}
                                        </span>
                                    </div>
                                    <div style={styles.col}>{s.mois}</div>
                                    <div style={styles.col}><strong>{s.montant} DH</strong></div>
                                    <div style={styles.col}>
                                        <span style={{ ...styles.statutBadge, background: st.bg, color: st.color }}>{st.label}</span>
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
                            <h2 style={styles.modalTitle}>Détail de la soumission</h2>
                            <button onClick={() => setSelected(null)} style={styles.closeX}>✕</button>
                        </div>

                        <div style={styles.detailGrid}>
                            {[
                                ['Site', selected.site?.nom],
                                ['Région', selected.site?.region?.nom],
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

                        {selected.facture && (
                            <div style={styles.factureBox}>
                                <div style={styles.factureLabel}>Facture jointe</div>
                                {selected.facture.endsWith('.pdf') ? (
                                    <a href={getFactureUrl(selected.facture)} target="_blank" rel="noreferrer" style={styles.pdfLink}>
                                        Ouvrir le PDF
                                    </a>
                                ) : (
                                    <img
                                        src={getFactureUrl(selected.facture)}
                                        alt="Facture"
                                        style={styles.factureImg}
                                        onClick={() => setZoomedImg(getFactureUrl(selected.facture))}
                                    />
                                )}
                                <div style={styles.zoomHint}>Cliquez sur l'image pour agrandir</div>
                            </div>
                        )}

                        <div style={styles.msgSection}>
                            <div style={styles.msgLabel}>Envoyer un message</div>
                            <select value={receiverId} onChange={e => setReceiverId(e.target.value)} style={styles.select}>
                                <option value="">— Choisir le destinataire —</option>
                                {users.map(u => <option key={u.id} value={u.id}>{u.nom} ({u.role})</option>)}
                            </select>
                            <textarea value={message} onChange={e => setMessage(e.target.value)}
                                style={styles.textarea} placeholder="Votre message..." rows={3} />
                        </div>

                        <div style={styles.modalActions}>
                            <button onClick={() => window.print()} style={styles.btnSecondary}>Imprimer</button>
                            <button onClick={handleSendMessage} style={styles.btnSecondary}
                                disabled={sendingMessage || !receiverId || !message}>
                                {sendingMessage ? 'Envoi...' : 'Envoyer message'}
                            </button>
                            {selected.statut !== 'validee' && (
                                <button onClick={() => handleValider(selected.id)} style={styles.btnPrimary}>
                                    Valider
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {zoomedImg && (
                <div style={styles.zoomOverlay} onClick={() => setZoomedImg(null)}>
                    <img src={zoomedImg} alt="Facture" style={styles.zoomedImg} />
                    <div style={styles.zoomClose}>Cliquez pour fermer</div>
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
    tableHead: { display: 'grid', gridTemplateColumns: '1.5fr 1.2fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: '#f8f9fb', borderBottom: '1px solid #eee', gap: '12px' },
    tableRow: { display: 'grid', gridTemplateColumns: '1.5fr 1.2fr 1fr 1fr 1fr 1fr', padding: '14px 20px', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', gap: '12px', alignItems: 'center', transition: 'background 0.15s' },
    col: { fontSize: '13.5px', color: '#333' },
    typeBadge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    statutBadge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
    empty: { padding: '40px', textAlign: 'center', color: '#aaa' },
    overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
    modal: { background: 'white', borderRadius: '12px', padding: '32px', width: '540px', maxWidth: '90vw', maxHeight: '90vh', overflowY: 'auto' },
    modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' },
    modalTitle: { fontSize: '18px', fontWeight: '700', color: '#111', margin: 0 },
    closeX: { background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#aaa', padding: '4px 8px' },
    detailGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '20px' },
    detailRow: { padding: '10px 12px', background: '#f8f9fb', borderRadius: '6px' },
    detailLabel: { display: 'block', fontSize: '11px', color: '#aaa', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '3px' },
    detailVal: { fontSize: '14px', color: '#111', fontWeight: '500' },
    factureBox: { background: '#f8f9fb', borderRadius: '8px', padding: '16px', marginBottom: '20px' },
    factureLabel: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '10px' },
    factureImg: { width: '100%', borderRadius: '6px', maxHeight: '180px', objectFit: 'cover', cursor: 'zoom-in' },
    pdfLink: { color: '#0288d1', fontWeight: '600', textDecoration: 'none', fontSize: '14px' },
    zoomHint: { fontSize: '11px', color: '#aaa', marginTop: '6px', textAlign: 'center' },
    msgSection: { display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' },
    msgLabel: { fontSize: '11px', fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.5px' },
    select: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', background: 'white' },
    textarea: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' },
    modalActions: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    btnSecondary: { padding: '9px 18px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#444' },
    btnPrimary: { padding: '9px 18px', background: '#0f1923', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'white' },
    zoomOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 2000, cursor: 'zoom-out' },
    zoomedImg: { maxWidth: '90vw', maxHeight: '85vh', borderRadius: '8px', objectFit: 'contain' },
    zoomClose: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '16px' },
};