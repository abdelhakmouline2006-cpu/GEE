import { useEffect, useState } from 'react';
import api from '../../api/axios';

export default function Soumissions() {
    const [soumissions, setSoumissions] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const [message, setMessage] = useState('');
    const [receiverId, setReceiverId] = useState('');
    const [sendingMessage, setSendingMessage] = useState(false);
    const [success, setSuccess] = useState('');
    const [zoomedImg, setZoomedImg] = useState(null);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState('');
    const [filterStatut, setFilterStatut] = useState('');
    const [printMode, setPrintMode] = useState(false);

    useEffect(() => { fetchData(); }, []);

    useEffect(() => {
        let result = soumissions;
        if (search) {
            result = result.filter(s =>
                s.site?.nom?.toLowerCase().includes(search.toLowerCase()) ||
                s.site?.region?.nom?.toLowerCase().includes(search.toLowerCase()) ||
                s.mois?.includes(search) ||
                s.societe?.toLowerCase().includes(search.toLowerCase())
            );
        }
        if (filterType) result = result.filter(s => s.type_ressource === filterType);
        if (filterStatut) result = result.filter(s => s.statut === filterStatut);
        setFiltered(result);
    }, [search, filterType, filterStatut, soumissions]);

    const fetchData = async () => {
        const [soumRes, usersRes] = await Promise.all([
            api.get('/admin/soumissions'),
            api.get('/admin/users')
        ]);
        setSoumissions(soumRes.data);
        setFiltered(soumRes.data);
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
    await api.post('/messages', { 
        receiver_id: parseInt(receiverId), 
        contenu: message,
        soumission_id: selected.id
    });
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

    const handlePrint = (s) => {
        setSelected(s);
        setPrintMode(true);
        setTimeout(() => window.print(), 300);
    };

    if (printMode && selected) {
        return (
            <div style={printStyles.page}>
                <div style={printStyles.header}>
                    <div style={printStyles.logo}>GEE</div>
                    <div style={printStyles.headerInfo}>
                        <div style={printStyles.headerTitle}>Gestion de l'Eau & Électricité</div>
                        <div style={printStyles.headerSub}>Bordereau de soumission</div>
                    </div>
                    <div style={printStyles.headerDate}>
                        Date: {new Date().toLocaleDateString('fr-FR')}
                    </div>
                </div>

                <div style={printStyles.divider} />

                <div style={printStyles.section}>
                    <div style={printStyles.sectionTitle}>Informations de la soumission</div>
                    <div style={printStyles.grid}>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Site</div>
                            <div style={printStyles.fieldValue}>{selected.site?.nom}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Région</div>
                            <div style={printStyles.fieldValue}>{selected.site?.region?.nom}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Type de ressource</div>
                            <div style={printStyles.fieldValue}>{selected.type_ressource === 'eau' ? 'Eau' : 'Électricité'}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Mois</div>
                            <div style={printStyles.fieldValue}>{selected.mois}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Société</div>
                            <div style={printStyles.fieldValue}>{selected.societe}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Montant</div>
                            <div style={printStyles.fieldValue}>{selected.montant} DH</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Date de soumission</div>
                            <div style={printStyles.fieldValue}>{new Date(selected.date_soumission).toLocaleDateString('fr-FR')}</div>
                        </div>
                        <div style={printStyles.field}>
                            <div style={printStyles.fieldLabel}>Statut</div>
                            <div style={printStyles.fieldValue}>{statutStyle(selected.statut).label}</div>
                        </div>
                    </div>
                </div>

                <div style={printStyles.divider} />

                <div style={printStyles.signatures}>
                    <div style={printStyles.signBox}>
                        <div style={printStyles.signLabel}>Responsable Site</div>
                        <div style={printStyles.signLine} />
                        <div style={printStyles.signName}>{selected.site?.nom}</div>
                    </div>
                    <div style={printStyles.signBox}>
                        <div style={printStyles.signLabel}>Responsable Région</div>
                        <div style={printStyles.signLine} />
                        <div style={printStyles.signName}>{selected.site?.region?.nom}</div>
                    </div>
                    <div style={printStyles.signBox}>
                        <div style={printStyles.signLabel}>Administrateur</div>
                        <div style={printStyles.signLine} />
                        <div style={printStyles.signName}>Direction Générale</div>
                    </div>
                </div>

                <div style={printStyles.footer}>
                    Document généré le {new Date().toLocaleDateString('fr-FR')} — GEE Système de Gestion
                </div>

                <button onClick={() => setPrintMode(false)} style={printStyles.backBtn}>
                    ← Retour
                </button>
            </div>
        );
    }

    return (
        <div style={styles.container}>
            <div style={styles.pageHeader}>
                <h1 style={styles.title}>Soumissions</h1>
                <p style={styles.subtitle}>Gestion des soumissions des sites</p>
            </div>

            {success && <div style={styles.alert}>{success}</div>}

            <div style={styles.filters}>
                <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={styles.searchInput}
                    placeholder="Rechercher par site, région, société, mois..."
                />
                <select value={filterType} onChange={e => setFilterType(e.target.value)} style={styles.select}>
                    <option value="">Tous les types</option>
                    <option value="eau">Eau</option>
                    <option value="electricite">Électricité</option>
                </select>
                <select value={filterStatut} onChange={e => setFilterStatut(e.target.value)} style={styles.select}>
                    <option value="">Tous les statuts</option>
                    <option value="en_attente">En attente</option>
                    <option value="validee">Validée</option>
                    <option value="questionnee">Questionnée</option>
                </select>
                {(search || filterType || filterStatut) && (
                    <button onClick={() => { setSearch(''); setFilterType(''); setFilterStatut(''); }} style={styles.clearBtn}>
                        Réinitialiser
                    </button>
                )}
            </div>

            {loading ? <div style={styles.loading}>Chargement...</div> : (
                <>
                    <div style={styles.sectionHeader}>{filtered.length} soumission(s)</div>
                    <div style={styles.table}>
                        <div style={styles.tableHead}>
                            <div style={styles.col}>Site</div>
                            <div style={styles.col}>Région</div>
                            <div style={styles.col}>Type</div>
                            <div style={styles.col}>Mois</div>
                            <div style={styles.col}>Montant</div>
                            <div style={styles.col}>Statut</div>
                        </div>
                        {filtered.length === 0 ? (
                            <div style={styles.empty}>Aucun résultat.</div>
                        ) : filtered.map(s => {
                            const st = statutStyle(s.statut);
                            return (
                                <div key={s.id} style={styles.tableRow}
                                    onClick={() => { setSelected(s); setReceiverId(''); setMessage(''); setPrintMode(false); }}>
                                    <div style={styles.col}><strong>{s.site?.nom}</strong></div>
                                    <div style={styles.col}>{s.site?.region?.nom}</div>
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

            {selected && !printMode && (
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
                                ['Statut', statutStyle(selected.statut).label],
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
                                    <img src={getFactureUrl(selected.facture)} alt="Facture"
                                        style={styles.factureImg}
                                        onClick={() => setZoomedImg(getFactureUrl(selected.facture))} />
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
                            <button onClick={() => handlePrint(selected)} style={styles.btnSecondary}>
                                Imprimer
                            </button>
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
    pageHeader: { marginBottom: '28px' },
    title: { fontSize: '26px', fontWeight: '700', color: '#111', margin: '0 0 6px 0' },
    subtitle: { color: '#888', fontSize: '14px', margin: 0 },
    alert: { background: '#e8f5e9', color: '#2e7d32', padding: '12px 16px', borderRadius: '8px', marginBottom: '20px', fontSize: '14px' },
    filters: { display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center', flexWrap: 'wrap' },
    searchInput: { padding: '10px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', flex: 1, minWidth: '240px' },
    select: { padding: '10px 14px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', background: 'white' },
    clearBtn: { padding: '10px 16px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#555' },
    loading: { textAlign: 'center', color: '#888', padding: '40px' },
    sectionHeader: { fontSize: '11px', fontWeight: '700', color: '#aaa', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: '12px' },
    table: { background: 'white', borderRadius: '10px', boxShadow: '0 1px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    tableHead: { display: 'grid', gridTemplateColumns: '1.5fr 1.2fr 1fr 1fr 1fr 1fr', padding: '12px 20px', background: '#f8f9fb', borderBottom: '1px solid #eee', gap: '12px' },
    tableRow: { display: 'grid', gridTemplateColumns: '1.5fr 1.2fr 1fr 1fr 1fr 1fr', padding: '14px 20px', borderBottom: '1px solid #f0f0f0', cursor: 'pointer', gap: '12px', alignItems: 'center' },
    col: { fontSize: '13.5px', color: '#333' },
    badge: { padding: '3px 10px', borderRadius: '4px', fontSize: '12px', fontWeight: '600' },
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
    textarea: { padding: '10px 12px', borderRadius: '6px', border: '1.5px solid #e0e0e0', fontSize: '14px', resize: 'vertical', fontFamily: 'inherit' },
    modalActions: { display: 'flex', gap: '10px', justifyContent: 'flex-end' },
    btnSecondary: { padding: '9px 18px', background: '#f0f0f0', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: '#444' },
    btnPrimary: { padding: '9px 18px', background: '#0f1923', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600', color: 'white' },
    zoomOverlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 2000, cursor: 'zoom-out' },
    zoomedImg: { maxWidth: '90vw', maxHeight: '85vh', borderRadius: '8px', objectFit: 'contain' },
    zoomClose: { color: 'rgba(255,255,255,0.5)', fontSize: '13px', marginTop: '16px' },
};

const printStyles = {
    page: { padding: '40px', fontFamily: "'Segoe UI', system-ui, sans-serif", maxWidth: '800px', margin: '0 auto', background: 'white' },
    header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' },
    logo: { fontSize: '32px', fontWeight: '800', color: '#0f1923', letterSpacing: '3px' },
    headerInfo: { textAlign: 'center' },
    headerTitle: { fontSize: '16px', fontWeight: '700', color: '#111' },
    headerSub: { fontSize: '13px', color: '#888', marginTop: '2px' },
    headerDate: { fontSize: '13px', color: '#888' },
    divider: { borderTop: '2px solid #0f1923', margin: '20px 0' },
    section: { marginBottom: '32px' },
    sectionTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1923', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' },
    grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' },
    field: { padding: '12px 16px', background: '#f8f9fb', borderRadius: '6px', borderLeft: '3px solid #0f1923' },
    fieldLabel: { fontSize: '10px', color: '#aaa', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '4px' },
    fieldValue: { fontSize: '14px', color: '#111', fontWeight: '600' },
    signatures: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '24px', marginTop: '40px', marginBottom: '40px' },
    signBox: { textAlign: 'center' },
    signLabel: { fontSize: '12px', fontWeight: '600', color: '#555', marginBottom: '40px' },
    signLine: { borderTop: '1px solid #333', marginBottom: '8px' },
    signName: { fontSize: '11px', color: '#888' },
    footer: { textAlign: 'center', fontSize: '11px', color: '#aaa', borderTop: '1px solid #eee', paddingTop: '16px' },
    backBtn: { position: 'fixed', top: '20px', right: '20px', padding: '10px 20px', background: '#0f1923', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: '600' },
};