import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';

export default function Dashboard() {
    const router = useRouter();
    const [cards, setCards] = useState([]);
    const [colorPresets, setColorPresets] = useState([]);
    const [newCard, setNewCard] = useState({
        cardholderName: '',
        cardNumber: '',
        expiryDate: '',
        cvv: '',
        cardType: 'Visa',
        color: '#1e40af',
        gradient: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
        balance: 0,
        cardStatus: 'active'
    });
    const [editingCard, setEditingCard] = useState(null);

    const fetchCards = useCallback(async () => {
        const res = await fetch('http://localhost:3000/api/cards', { credentials: 'include' });
        if (res.ok) {
            const data = await res.json();
            setCards(data);
        } else {
            router.push('/');
        }
    }, [router]);

    const fetchColorPresets = useCallback(async () => {
        const res = await fetch('http://localhost:3000/api/colorPresets', { credentials: 'include' });
        if (res.ok) {
            const data = await res.json();
            setColorPresets(data);
        }
    }, []);

    useEffect(() => {
        fetchCards();
        fetchColorPresets();
    }, [fetchCards, fetchColorPresets]);

    const handleCreate = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:3000/api/cards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newCard),
            credentials: 'include'
        });
        if (res.ok) {
            setNewCard({
                cardholderName: '',
                cardNumber: '',
                expiryDate: '',
                cvv: '',
                cardType: 'Visa',
                color: '#1e40af',
                gradient: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                balance: 0,
                cardStatus: 'active'
            });
            fetchCards();
        }
    };

    const handleDelete = async (id) => {
        if (confirm('¿Estás seguro de eliminar esta tarjeta?')) {
            await fetch(`http://localhost:3000/api/cards/${id}`, {
                method: 'DELETE',
                credentials: 'include'
            });
            fetchCards();
        }
    };

    const handleUpdate = async (id, updatedData) => {
        await fetch(`http://localhost:3000/api/cards/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData),
            credentials: 'include'
        });
        fetchCards();
        setEditingCard(null);
    };

    const handleLogout = async () => {
        await fetch('http://localhost:3000/api/logout', {
            method: 'POST',
            credentials: 'include'
        });
        router.push('/');
    };

    const formatCardNumber = (number) => {
        return number.replace(/\s/g, '').replace(/(\d{4})/g, '$1 ').trim();
    };

    return (
        <div style={styles.container}>
            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .card-enter {
                    animation: fadeIn 0.3s ease-out;
                }
            `}</style>

            {/* Header */}
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>💳 Gestión de Tarjetas Bancarias</h1>
                    <p style={styles.subtitle}>Administra tus tarjetas de forma segura</p>
                </div>
                <button onClick={handleLogout} style={styles.logoutBtn}>
                    🚪 Cerrar Sesión
                </button>
            </div>

            {/* Formulario de nueva tarjeta */}
            <div style={styles.formCard}>
                <h2 style={styles.formTitle}>➕ Agregar Nueva Tarjeta</h2>
                <form onSubmit={handleCreate} style={styles.form}>
                    <div style={styles.formRow}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Titular de la Tarjeta</label>
                            <input
                                type="text"
                                placeholder="NOMBRE COMPLETO"
                                value={newCard.cardholderName}
                                onChange={e => setNewCard({ ...newCard, cardholderName: e.target.value.toUpperCase() })}
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Tipo de Tarjeta</label>
                            <select
                                value={newCard.cardType}
                                onChange={e => setNewCard({ ...newCard, cardType: e.target.value })}
                                style={styles.select}
                            >
                                <option value="Visa">Visa</option>
                                <option value="Mastercard">Mastercard</option>
                                <option value="American Express">American Express</option>
                                <option value="Discover">Discover</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.formRow}>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Número de Tarjeta</label>
                            <input
                                type="text"
                                placeholder="1234 5678 9012 3456"
                                value={newCard.cardNumber}
                                onChange={e => setNewCard({ ...newCard, cardNumber: formatCardNumber(e.target.value) })}
                                maxLength="19"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Fecha de Expiración</label>
                            <input
                                type="text"
                                placeholder="MM/AA"
                                value={newCard.expiryDate}
                                onChange={e => setNewCard({ ...newCard, expiryDate: e.target.value })}
                                maxLength="5"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>CVV</label>
                            <input
                                type="text"
                                placeholder="123"
                                value={newCard.cvv}
                                onChange={e => setNewCard({ ...newCard, cvv: e.target.value })}
                                maxLength="4"
                                style={styles.input}
                                required
                            />
                        </div>
                        <div style={styles.formGroup}>
                            <label style={styles.label}>Saldo Inicial</label>
                            <input
                                type="number"
                                placeholder="0.00"
                                value={newCard.balance}
                                onChange={e => setNewCard({ ...newCard, balance: parseFloat(e.target.value) })}
                                step="0.01"
                                style={styles.input}
                            />
                        </div>
                    </div>

                    <div style={styles.formGroup}>
                        <label style={styles.label}>Selecciona un Color</label>
                        <div style={styles.colorGrid}>
                            {colorPresets.map(preset => (
                                <div
                                    key={preset.id}
                                    onClick={() => setNewCard({ ...newCard, color: preset.color, gradient: preset.gradient })}
                                    style={{
                                        ...styles.colorOption,
                                        background: preset.gradient,
                                        border: newCard.gradient === preset.gradient ? '3px solid #fff' : 'none',
                                        boxShadow: newCard.gradient === preset.gradient ? '0 0 0 2px #3b82f6' : '0 2px 4px rgba(0,0,0,0.1)'
                                    }}
                                    title={preset.name}
                                />
                            ))}
                        </div>
                    </div>

                    <button type="submit" style={styles.submitBtn}>
                        ✨ Crear Tarjeta
                    </button>
                </form>
            </div>

            {/* Lista de tarjetas */}
            <div style={styles.cardsSection}>
                <h2 style={styles.sectionTitle}>📋 Mis Tarjetas ({cards.length})</h2>
                <div style={styles.cardsGrid}>
                    {cards.map(card => (
                        <div key={card.id} className="card-enter" style={styles.cardContainer}>
                            {editingCard === card.id ? (
                                // Modo edición
                                <div style={{ ...styles.bankCard, background: card.gradient }}>
                                    <div style={styles.cardHeader}>
                                        <input
                                            type="text"
                                            value={card.cardholderName}
                                            onChange={e => setCards(cards.map(c => c.id === card.id ? { ...c, cardholderName: e.target.value.toUpperCase() } : c))}
                                            style={styles.editInput}
                                        />
                                    </div>
                                    <div style={styles.cardNumber}>
                                        <input
                                            type="text"
                                            value={card.cardNumber}
                                            onChange={e => setCards(cards.map(c => c.id === card.id ? { ...c, cardNumber: formatCardNumber(e.target.value) } : c))}
                                            style={styles.editInput}
                                            maxLength="19"
                                        />
                                    </div>
                                    <div style={styles.cardFooter}>
                                        <div>
                                            <input
                                                type="text"
                                                value={card.expiryDate}
                                                onChange={e => setCards(cards.map(c => c.id === card.id ? { ...c, expiryDate: e.target.value } : c))}
                                                style={{ ...styles.editInput, width: '60px' }}
                                                maxLength="5"
                                            />
                                        </div>
                                        <div style={styles.cardType}>{card.cardType}</div>
                                    </div>
                                    <div style={styles.editActions}>
                                        <button
                                            onClick={() => handleUpdate(card.id, cards.find(c => c.id === card.id))}
                                            style={styles.saveBtn}
                                        >
                                            💾 Guardar
                                        </button>
                                        <button
                                            onClick={() => {
                                                setEditingCard(null);
                                                fetchCards();
                                            }}
                                            style={styles.cancelBtn}
                                        >
                                            ✖️ Cancelar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // Modo vista
                                <div style={{ ...styles.bankCard, background: card.gradient }}>
                                    <div style={styles.cardHeader}>
                                        <div style={styles.cardChip}>💳</div>
                                        <div style={styles.cardStatus}>
                                            {card.cardStatus === 'active' ? '🟢' : '🔴'}
                                        </div>
                                    </div>
                                    <div style={styles.cardNumber}>{card.cardNumber}</div>
                                    <div style={styles.cardFooter}>
                                        <div>
                                            <div style={styles.cardLabel}>TITULAR</div>
                                            <div style={styles.cardHolder}>{card.cardholderName}</div>
                                        </div>
                                        <div>
                                            <div style={styles.cardLabel}>VÁLIDA HASTA</div>
                                            <div style={styles.cardExpiry}>{card.expiryDate}</div>
                                        </div>
                                        <div style={styles.cardType}>{card.cardType}</div>
                                    </div>
                                    <div style={styles.cardBalance}>
                                        Saldo: ${card.balance?.toFixed(2) || '0.00'}
                                    </div>
                                    <div style={styles.cardActions}>
                                        <button
                                            onClick={() => setEditingCard(card.id)}
                                            style={styles.editBtn}
                                        >
                                            ✏️ Editar
                                        </button>
                                        <button
                                            onClick={() => handleDelete(card.id)}
                                            style={styles.deleteBtn}
                                        >
                                            🗑️ Eliminar
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '20px',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px',
        flexWrap: 'wrap',
        gap: '20px'
    },
    title: {
        fontSize: '32px',
        fontWeight: 'bold',
        color: '#fff',
        margin: '0'
    },
    subtitle: {
        fontSize: '16px',
        color: 'rgba(255,255,255,0.8)',
        margin: '5px 0 0 0'
    },
    logoutBtn: {
        background: 'rgba(255,255,255,0.2)',
        color: '#fff',
        border: 'none',
        padding: '12px 24px',
        borderRadius: '10px',
        cursor: 'pointer',
        fontSize: '16px',
        fontWeight: '600',
        backdropFilter: 'blur(10px)',
        transition: 'all 0.3s ease'
    },
    formCard: {
        background: '#fff',
        borderRadius: '20px',
        padding: '30px',
        marginBottom: '30px',
        boxShadow: '0 10px 40px rgba(0,0,0,0.1)'
    },
    formTitle: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: '20px'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
    },
    formRow: {
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap'
    },
    formGroup: {
        flex: '1',
        minWidth: '200px',
        display: 'flex',
        flexDirection: 'column'
    },
    label: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#374151',
        marginBottom: '8px'
    },
    input: {
        padding: '12px 16px',
        fontSize: '16px',
        border: '2px solid #e5e7eb',
        borderRadius: '10px',
        outline: 'none',
        transition: 'border 0.3s ease',
        color: '#9B5DE0'
    },
    select: {
        padding: '12px 16px',
        fontSize: '16px',
        border: '2px solid #e5e7eb',
        borderRadius: '10px',
        outline: 'none',
        background: '#fff',
        cursor: 'pointer'
    },
    colorGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
        gap: '10px'
    },
    colorOption: {
        width: '60px',
        height: '60px',
        borderRadius: '12px',
        cursor: 'pointer',
        transition: 'transform 0.2s ease',
        ':hover': {
            transform: 'scale(1.1)'
        }
    },
    submitBtn: {
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: '#fff',
        border: 'none',
        padding: '16px',
        borderRadius: '12px',
        fontSize: '18px',
        fontWeight: 'bold',
        cursor: 'pointer',
        transition: 'transform 0.2s ease',
        marginTop: '10px'
    },
    cardsSection: {
        marginTop: '30px'
    },
    sectionTitle: {
        fontSize: '24px',
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: '20px'
    },
    cardsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
        gap: '20px'
    },
    cardContainer: {
        perspective: '1000px'
    },
    bankCard: {
        padding: '25px',
        borderRadius: '20px',
        color: '#fff',
        boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
        minHeight: '220px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 0.3s ease'
    },
    cardHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px'
    },
    cardChip: {
        fontSize: '40px'
    },
    cardStatus: {
        fontSize: '20px'
    },
    cardNumber: {
        fontSize: '24px',
        fontWeight: 'bold',
        letterSpacing: '2px',
        marginBottom: '20px',
        textShadow: '0 2px 4px rgba(0,0,0,0.2)'
    },
    cardFooter: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        gap: '15px'
    },
    cardLabel: {
        fontSize: '10px',
        opacity: '0.8',
        marginBottom: '4px',
        textTransform: 'uppercase',
        letterSpacing: '1px'
    },
    cardHolder: {
        fontSize: '14px',
        fontWeight: '600',
        textTransform: 'uppercase'
    },
    cardExpiry: {
        fontSize: '14px',
        fontWeight: '600'
    },
    cardType: {
        fontSize: '16px',
        fontWeight: 'bold',
        textTransform: 'uppercase'
    },
    cardBalance: {
        fontSize: '20px',
        fontWeight: 'bold',
        marginTop: '15px',
        textAlign: 'right',
        textShadow: '0 2px 4px rgba(0,0,0,0.2)'
    },
    cardActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '15px'
    },
    editBtn: {
        flex: '1',
        background: 'rgba(255,255,255,0.2)',
        border: 'none',
        padding: '10px',
        borderRadius: '8px',
        color: '#fff',
        fontWeight: '600',
        cursor: 'pointer',
        backdropFilter: 'blur(10px)',
        fontSize: '14px'
    },
    deleteBtn: {
        flex: '1',
        background: 'rgba(239,68,68,0.8)',
        border: 'none',
        padding: '10px',
        borderRadius: '8px',
        color: '#fff',
        fontWeight: '600',
        cursor: 'pointer',
        fontSize: '14px'
    },
    editInput: {
        background: 'rgba(255,255,255,0.9)',
        border: 'none',
        padding: '8px',
        borderRadius: '6px',
        fontSize: '14px',
        color: '#9B5DE0',
        width: '100%'
    },
    editActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '15px'
    },
    saveBtn: {
        flex: '1',
        background: 'rgba(16,185,129,0.9)',
        border: 'none',
        padding: '10px',
        borderRadius: '8px',
        color: '#fff',
        fontWeight: '600',
        cursor: 'pointer',
        fontSize: '14px'
    },
    cancelBtn: {
        flex: '1',
        background: 'rgba(107,114,128,0.9)',
        border: 'none',
        padding: '10px',
        borderRadius: '8px',
        color: '#fff',
        fontWeight: '600',
        cursor: 'pointer',
        fontSize: '14px'
    }
};