import React, { useState } from 'react';
import {
  FiDollarSign,
  FiSearch,
  FiFilter,
  FiDownload,
  FiEye,
  FiCheckCircle,
  FiXCircle,
  FiClock,
  FiAlertTriangle,
  FiFileText,
  FiCreditCard,
  FiExternalLink,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useApp } from '../../context/AppContext';

const ManagePayments = () => {
  const { payments } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  // Filter logic
  const filteredPayments = payments.filter((p) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      p.id.toLowerCase().includes(term) ||
      p.candidateName?.toLowerCase().includes(term) ||
      p.jobTitle?.toLowerCase().includes(term) ||
      p.company?.toLowerCase().includes(term) ||
      p.referrerName?.toLowerCase().includes(term) ||
      (p.transactionHash && p.transactionHash.toLowerCase().includes(term));

    const matchesStatus =
      statusFilter === 'All' ||
      p.status?.toLowerCase() === statusFilter.toLowerCase();

    return matchesSearch && matchesStatus;
  });

  // Calculate aggregates
  const successfulPayments = payments.filter((p) => p.status === 'Successful');
  const totalVolume = successfulPayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );
  const pendingCount = payments.filter((p) => p.status === 'Pending').length;
  const failedCount = payments.filter((p) => p.status === 'Failed').length;

  // Export CSV function
  const handleExportCSV = () => {
    if (filteredPayments.length === 0) {
      alert('No payment records to export.');
      return;
    }

    const headers = [
      'Payment ID',
      'Candidate Name',
      'Job Title',
      'Company',
      'Referrer Name',
      'Amount (USD)',
      'Status',
      'Transaction Reference',
      'Payment Date',
    ];

    const rows = filteredPayments.map((p) => [
      `"${p.id}"`,
      `"${p.candidateName || 'N/A'}"`,
      `"${p.jobTitle || 'N/A'}"`,
      `"${p.company || 'N/A'}"`,
      `"${p.referrerName || 'N/A'}"`,
      p.amount || 0,
      `"${p.status}"`,
      `"${p.transactionHash || p.id}"`,
      `"${p.paidAt ? new Date(p.paidAt).toISOString() : 'N/A'}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `skill2refer-payments-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Title & Stats */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '12px',
        }}
      >
        <div>
          <h2
            style={{
              fontSize: '1.4rem',
              color: 'var(--text-main)',
              margin: '0 0 4px 0',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
            }}
          >
            <FiDollarSign color="var(--color-primary-light)" />
            Simulated Payment Ledger
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Monitor simulated candidate referral fee deposits, escrow records, and transaction receipts.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={FiDownload}
          onClick={handleExportCSV}
        >
          Export CSV Ledger
        </Button>
      </div>

      {/* Demo Warning Notice */}
      <div
        style={{
          padding: '14px 18px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          border: '1px solid rgba(99, 102, 241, 0.3)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <FiCreditCard color="var(--color-primary-light)" size={22} style={{ flexShrink: 0 }} />
        <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
          <strong style={{ color: 'var(--text-main)' }}>Demonstration Environment Notice:</strong>{' '}
          All transaction records, fee balances, and cryptographic references shown here are simulated client-side mock data. No actual bank transfers or payment gateway APIs are processed.
        </div>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: 'var(--color-success)',
            }}
          >
            <FiDollarSign size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Total Successful Volume
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--color-success)' }}>
              ${totalVolume.toLocaleString()}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(139, 92, 246, 0.15)',
              color: 'var(--color-primary-light)',
            }}
          >
            <FiCheckCircle size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Successful Payments
            </div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--text-main)' }}>
              {successfulPayments.length} tx
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
            }}
          >
            <FiClock size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Escrow</div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#F59E0B' }}>
              {pendingCount} tx
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
            }}
          >
            <FiXCircle size={20} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Failed Attempts</div>
            <div style={{ fontSize: '1.3rem', fontWeight: '800', color: '#EF4444' }}>
              {failedCount} tx
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div
        className="card"
        style={{
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '14px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flex: 1,
            minWidth: '260px',
            backgroundColor: 'var(--bg-tertiary)',
            padding: '8px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border-color)',
          }}
        >
          <FiSearch color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by Payment ID, candidate, company, referrer, or hash..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              fontSize: '0.88rem',
              width: '100%',
              outline: 'none',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            style={{
              backgroundColor: 'var(--bg-tertiary)',
              color: 'var(--text-main)',
              border: '1px solid var(--border-color)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 12px',
              fontSize: '0.85rem',
              outline: 'none',
            }}
          >
            <option value="All">All Transactions ({payments.length})</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending Escrow</option>
            <option value="Failed">Failed</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.88rem',
            }}
          >
            <thead>
              <tr
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  borderBottom: '1px solid var(--border-color)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.78rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}
              >
                <th style={{ padding: '14px 20px' }}>Payment Reference</th>
                <th style={{ padding: '14px 16px' }}>Candidate Name</th>
                <th style={{ padding: '14px 16px' }}>Target Vacancy</th>
                <th style={{ padding: '14px 16px' }}>Referrer</th>
                <th style={{ padding: '14px 16px' }}>Fee Amount</th>
                <th style={{ padding: '14px 16px' }}>Status</th>
                <th style={{ padding: '14px 16px' }}>Timestamp</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Receipt</th>
              </tr>
            </thead>
            <tbody>
              {filteredPayments.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No payment records match your filters.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => {
                  const isSuccess = p.status === 'Successful';
                  const isPending = p.status === 'Pending';

                  return (
                    <tr
                      key={p.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                          {p.id}
                        </div>
                        <div
                          style={{
                            fontSize: '0.72rem',
                            color: 'var(--text-muted)',
                            fontFamily: 'monospace',
                          }}
                        >
                          {p.transactionHash || 'tx_sim_demo'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                          {p.candidateName || 'Alex Johnson'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {p.candidateEmail || 'candidate@skill2refer.com'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: 'var(--text-main)' }}>{p.jobTitle}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {p.company}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ color: 'var(--text-main)' }}>{p.referrerName}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {p.paymentMethod || 'Credit Card'}
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            fontWeight: '700',
                            color: isSuccess
                              ? 'var(--color-success)'
                              : 'var(--text-main)',
                            fontSize: '0.92rem',
                          }}
                        >
                          ${p.amount}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            isSuccess
                              ? 'badge-success'
                              : isPending
                              ? 'badge-warning'
                              : 'badge-error'
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: '14px 16px',
                          color: 'var(--text-secondary)',
                          fontSize: '0.78rem',
                        }}
                      >
                        {p.paidAt
                          ? new Date(p.paidAt).toLocaleString()
                          : 'Recent'}
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <Button
                          variant="ghost"
                          size="sm"
                          icon={FiEye}
                          onClick={() => setSelectedReceipt(p)}
                        >
                          Invoice
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Simulated Receipt / Invoice Modal */}
      {selectedReceipt && (
        <Modal
          isOpen={Boolean(selectedReceipt)}
          onClose={() => setSelectedReceipt(null)}
          title={`Simulated Invoice: #${selectedReceipt.id}`}
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div
              style={{
                backgroundColor: 'var(--bg-tertiary)',
                padding: '20px',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <span
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: '800',
                    color: 'var(--text-main)',
                  }}
                >
                  Skill2Refer
                </span>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Platform Referral Fee Escrow
                </div>
              </div>
              <span
                className={`badge ${
                  selectedReceipt.status === 'Successful'
                    ? 'badge-success'
                    : selectedReceipt.status === 'Pending'
                    ? 'badge-warning'
                    : 'badge-error'
                }`}
              >
                {selectedReceipt.status}
              </span>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '14px',
                fontSize: '0.85rem',
              }}
            >
              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Billed To</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {selectedReceipt.candidateName}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {selectedReceipt.candidateEmail}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Referrer Beneficiary</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {selectedReceipt.referrerName}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                  {selectedReceipt.company}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Associated Job</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {selectedReceipt.jobTitle}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Payment Channel</div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '2px' }}>
                  {selectedReceipt.paymentMethod || 'Credit Card (Simulated)'}
                </div>
              </div>
            </div>

            <div
              style={{
                borderTop: '1px solid var(--border-color)',
                paddingTop: '14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <div>
                <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>Total Fee</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Simulated Platform Escrow
                </div>
              </div>
              <div
                style={{
                  fontSize: '1.4rem',
                  fontWeight: '800',
                  color: 'var(--color-success)',
                }}
              >
                ${selectedReceipt.amount} USD
              </div>
            </div>

            <div
              style={{
                fontSize: '0.75rem',
                color: 'var(--text-muted)',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                padding: '10px',
                borderRadius: 'var(--radius-sm)',
                textAlign: 'center',
              }}
            >
              Tx Reference: {selectedReceipt.transactionHash || selectedReceipt.id} &bull; Generated on{' '}
              {new Date().toLocaleDateString()}
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <Button variant="outline" size="sm" onClick={() => setSelectedReceipt(null)}>
                Close Invoice
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ManagePayments;
