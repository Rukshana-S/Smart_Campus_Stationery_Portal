import { useEffect } from 'react';

const InsufficientBalanceModal = ({ show, onClose, balance, required }) => {
    useEffect(() => {
        if (show) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [show]);

    if (!show) return null;

    const shortage = required - balance;

    return (
        <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
        }}>
            <div style={{
                backgroundColor: 'white',
                borderRadius: '12px',
                padding: '30px',
                maxWidth: '450px',
                width: '90%',
                boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                    <div style={{
                        fontSize: '3rem',
                        marginBottom: '10px'
                    }}>⚠️</div>
                    <h2 style={{ color: '#dc2626', marginBottom: '10px' }}>Insufficient Balance</h2>
                </div>

                <div style={{
                    backgroundColor: '#fef2f2',
                    border: '1px solid #fecaca',
                    borderRadius: '8px',
                    padding: '20px',
                    marginBottom: '20px'
                }}>
                    <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#6b7280' }}>Your Current Balance:</span>
                        <span style={{ fontWeight: 'bold', color: '#1f2937' }}>₹{balance}</span>
                    </div>
                    <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: '#6b7280' }}>Order Total:</span>
                        <span style={{ fontWeight: 'bold', color: '#1f2937' }}>₹{required}</span>
                    </div>
                    <div style={{ 
                        borderTop: '1px solid #fecaca', 
                        paddingTop: '12px', 
                        marginTop: '12px',
                        display: 'flex', 
                        justifyContent: 'space-between' 
                    }}>
                        <span style={{ color: '#dc2626', fontWeight: '600' }}>Shortage:</span>
                        <span style={{ fontWeight: 'bold', color: '#dc2626', fontSize: '1.1rem' }}>₹{shortage}</span>
                    </div>
                </div>

                <p style={{ 
                    textAlign: 'center', 
                    color: '#6b7280', 
                    marginBottom: '20px',
                    lineHeight: '1.5'
                }}>
                    Please recharge your wallet before placing the order.
                </p>

                <button
                    onClick={onClose}
                    style={{
                        width: '100%',
                        padding: '12px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        fontSize: '1rem',
                        fontWeight: '600',
                        cursor: 'pointer'
                    }}
                >
                    Got it
                </button>
            </div>
        </div>
    );
};

export default InsufficientBalanceModal;
