import React, { useState } from 'react';
import { 
  FiCreditCard, 
  FiCheckCircle, 
  FiShield, 
  FiDownload, 
  FiAlertCircle, 
  FiDollarSign, 
  FiCalendar, 
  FiLock 
} from 'react-icons/fi';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { toast } from 'react-toastify';

const Payments = () => {
  const { applications, payments, processSimulatedPayment } = useApp();
  const { currentUser } = useAuth();

  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('Credit Card (Simulated)');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');
  const [processing, setProcessing] = useState(false);

  // Applications approved and ready for simulated payment
  const payableApplications = applications.filter(
    (app) =>
      app.candidateId === currentUser?.id &&
      (app.status === 'Approved' || app.status === 'Payment Pending')
  );

  const myPayments = payments.filter((p) => p.candidateId === currentUser?.id);

  const handleOpenCheckout = (app) => {
    setSelectedApp(app);
    setCheckoutModalOpen(true);
  };

  const handleSimulatePayment = async () => {
    if (!selectedApp) return;
    setProcessing(true);

    const res = await processSimulatedPayment(selectedApp.id, {
      method: paymentMethod,
      cardNumber,
    });

    setProcessing(false);
    setCheckoutModalOpen(false);

    if (res.success) {
      toast.success(`Payment of $${res.transaction.amount} successful! Receipt generated.`);
      setActiveReceipt(res.transaction);
      setReceiptModalOpen(true);
    } else {
      toast.error(res.error || res.message || 'Payment failed.');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '1.8rem', color: 'var(--text-main)', margin: '0 0 6px 0' }}>
          Simulated Referral Payments
        </h1>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0 }}>
          Complete simulated referral fees for applications approved by your verified referrer.
        </p>
      </div>

      {/* Strict Disclaimer Banner */}
      <div style={{
        backgroundColor: 'rgba(245, 158, 11, 0.1)',
        border: '1px solid rgba(245, 158, 11, 0.3)',
        borderRadius: 'var(--radius-md)',
        padding: '16px 20px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px',
      }}>
        <FiAlertCircle color="var(--color-warning)" size={24} style={{ flexShrink: 0, marginTop: '2px' }} />
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
          <strong style={{ color: 'var(--text-main)', display: 'block', marginBottom: '2px' }}>
            Simulated Sandbox Payment Notice
          </strong>
          This platform utilizes simulated mock payment workflows only. No real money or financial transaction occurs. Payment of a referral fee compensates the employee for reviewing credentials and does NOT guarantee an interview or job offer.
        </div>
      </div>

      {/* Pending Payment Invoices Section */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
          Pending Referral Invoices
        </h3>

        {payableApplications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 16px', color: 'var(--text-muted)' }}>
            <FiCheckCircle size={36} style={{ color: 'var(--color-success)', marginBottom: '10px' }} />
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              No pending invoices! Referral fees become payable once your referrer approves your application.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {payableApplications.map((app) => (
              <div
                key={app.id}
                style={{
                  padding: '20px',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-primary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '16px',
                }}
              >
                <div>
                  <span className="badge badge-success" style={{ marginBottom: '6px' }}>
                    Referrer Approved
                  </span>
                  <h4 style={{ fontSize: '1.15rem', color: 'var(--text-main)', margin: '4px 0' }}>
                    {app.jobTitle}
                  </h4>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    Company: <strong>{app.company}</strong> • Verified Referrer: <strong>{app.referrerName}</strong>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Referral Fee</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                      ${app.referralFee}
                    </div>
                  </div>
                  <Button
                    variant="primary"
                    onClick={() => handleOpenCheckout(app)}
                  >
                    Pay Referral Fee
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction History Table */}
      <div className="card" style={{ padding: '24px' }}>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '16px' }}>
          Payment & Receipt History
        </h3>

        {myPayments.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            No simulated transactions recorded yet.
          </div>
        ) : (
          <div className="table-responsive">
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left', color: 'var(--text-muted)' }}>
                  <th style={{ padding: '12px' }}>Transaction ID</th>
                  <th style={{ padding: '12px' }}>Job Opening</th>
                  <th style={{ padding: '12px' }}>Amount</th>
                  <th style={{ padding: '12px' }}>Method</th>
                  <th style={{ padding: '12px' }}>Status</th>
                  <th style={{ padding: '12px' }}>Date</th>
                  <th style={{ padding: '12px' }}>Receipt</th>
                </tr>
              </thead>
              <tbody>
                {myPayments.map((p) => (
                  <tr key={p.id} style={{ borderBottom: '1px solid var(--border-color)' }}>
                    <td style={{ padding: '12px', fontWeight: 600, color: 'var(--text-main)' }}>
                      <code>{p.id}</code>
                    </td>
                    <td style={{ padding: '12px' }}>{p.jobTitle} ({p.company})</td>
                    <td style={{ padding: '12px', fontWeight: 700, color: 'var(--color-success)' }}>
                      ${p.amount}
                    </td>
                    <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>
                      {p.paymentMethod}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span className="badge badge-success">Paid</span>
                    </td>
                    <td style={{ padding: '12px', color: 'var(--text-muted)' }}>
                      {new Date(p.paidAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => { setActiveReceipt(p); setReceiptModalOpen(true); }}
                        style={{ color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer' }}
                      >
                        View Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Simulated Checkout Modal */}
      <Modal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        title="Simulated Referral Payment"
        maxWidth="480px"
      >
        {selectedApp && (
          <div>
            <div style={{
              padding: '16px',
              backgroundColor: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-md)',
              marginBottom: '20px',
              border: '1px solid var(--border-color)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Referral for:</span>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-main)' }}>
                  {selectedApp.jobTitle}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Employee Referrer:</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                  {selectedApp.referrerName} ({selectedApp.referrerCompany})
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '8px', borderTop: '1px solid var(--border-color)' }}>
                <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>Total Fee:</span>
                <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                  ${selectedApp.referralFee}.00 USD
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Payment Method (Simulated)
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="Credit Card (Simulated)">Credit Card / Debit Card (Simulated)</option>
                <option value="UPI / Instant Transfer (Simulated)">UPI / Instant Transfer (Simulated)</option>
                <option value="Corporate NetBanking (Simulated)">Corporate NetBanking (Simulated)</option>
              </select>
            </div>

            {/* Card Inputs */}
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Card Number
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', marginBottom: '20px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Expires
                </label>
                <input
                  type="text"
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  placeholder="MM/YY"
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  CVC
                </label>
                <input
                  type="text"
                  value={cardCvc}
                  onChange={(e) => setCardCvc(e.target.value)}
                  placeholder="123"
                />
              </div>
            </div>

            <Button
              variant="primary"
              size="lg"
              loading={processing}
              onClick={handleSimulatePayment}
              style={{ width: '100%' }}
            >
              Pay ${selectedApp.referralFee} (Sandbox Test)
            </Button>
          </div>
        )}
      </Modal>

      {/* Demo Printable Receipt Modal */}
      <Modal
        isOpen={receiptModalOpen && Boolean(activeReceipt)}
        onClose={() => setReceiptModalOpen(false)}
        title="Simulated Payment Receipt"
        maxWidth="520px"
        footer={
          <Button variant="primary" onClick={() => setReceiptModalOpen(false)}>
            Close Receipt
          </Button>
        }
      >
        {activeReceipt && (
          <div style={{
            padding: '20px',
            backgroundColor: 'var(--bg-secondary)',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
          }}>
            <div style={{ textAlign: 'center', marginBottom: '20px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '16px' }}>
              <FiCheckCircle size={40} color="var(--color-success)" style={{ marginBottom: '8px' }} />
              <h3 style={{ fontSize: '1.3rem', color: 'var(--text-main)', margin: '0 0 4px 0' }}>
                Payment Confirmed
              </h3>
              <span className="badge badge-success" style={{ fontSize: '0.72rem' }}>
                Transaction ID: {activeReceipt.id}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Date & Time:</span>
                <span style={{ color: 'var(--text-main)' }}>{new Date(activeReceipt.paidAt).toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Position:</span>
                <span style={{ color: 'var(--text-main)' }}>{activeReceipt.jobTitle}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Target Company:</span>
                <span style={{ color: 'var(--text-main)' }}>{activeReceipt.company}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Employee Referrer:</span>
                <span style={{ color: 'var(--text-main)' }}>{activeReceipt.referrerName}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Payment Method:</span>
                <span style={{ color: 'var(--text-main)' }}>{activeReceipt.paymentMethod}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid var(--border-color)', fontWeight: 700 }}>
                <span style={{ color: 'var(--text-main)' }}>Amount Paid:</span>
                <span style={{ color: 'var(--color-success)', fontSize: '1.1rem' }}>${activeReceipt.amount}.00 USD</span>
              </div>
            </div>

            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.4 }}>
              * Demo simulated receipt generated for Skill2Refer test environment.
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default Payments;
