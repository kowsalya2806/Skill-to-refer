import React, { useState } from 'react';
import {
  FiUsers,
  FiSearch,
  FiFilter,
  FiEye,
  FiUserCheck,
  FiUserX,
  FiShield,
  FiAlertTriangle,
  FiCheckCircle,
  FiXCircle,
  FiCalendar,
  FiBriefcase,
  FiAward,
} from 'react-icons/fi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../hooks/useAuth';
import { ROLES, VERIFICATION_STATUS } from '../../utils/constants';

const ManageUsers = () => {
  const { users, currentUser, toggleUserStatus } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Modals state
  const [selectedUser, setSelectedUser] = useState(null);
  const [statusModalUser, setStatusModalUser] = useState(null);
  const [deactivationReason, setDeactivationReason] = useState('');
  const [actionMessage, setActionMessage] = useState(null);

  // Filtered users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.company && u.company.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesRole =
      roleFilter === 'All' || u.role.toLowerCase() === roleFilter.toLowerCase();

    const isDeactivated = u.status === 'deactivated';
    const matchesStatus =
      statusFilter === 'All' ||
      (statusFilter === 'Active' && !isDeactivated) ||
      (statusFilter === 'Deactivated' && isDeactivated);

    return matchesSearch && matchesRole && matchesStatus;
  });

  const handleConfirmStatusChange = async () => {
    if (!statusModalUser) return;

    const res = await toggleUserStatus(statusModalUser.id, deactivationReason);
    if (res.success) {
      setActionMessage({
        type: 'success',
        text: res.message,
      });
      setStatusModalUser(null);
      setDeactivationReason('');
      setTimeout(() => setActionMessage(null), 4000);
    } else {
      setActionMessage({
        type: 'error',
        text: res.error || res.message,
      });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header & Overview */}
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
            }}
          >
            User Account Management
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Inspect accounts, review candidate and referrer credentials, and manage platform access.
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '0.82rem',
            color: 'var(--text-secondary)',
          }}
        >
          <span className="badge badge-purple">{users.length} Total Users</span>
          <span className="badge badge-success">
            {users.filter((u) => u.status !== 'deactivated').length} Active
          </span>
          <span className="badge badge-error">
            {users.filter((u) => u.status === 'deactivated').length} Deactivated
          </span>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionMessage && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            backgroundColor:
              actionMessage.type === 'success'
                ? 'rgba(16, 185, 129, 0.15)'
                : 'rgba(239, 68, 68, 0.15)',
            border: `1px solid ${
              actionMessage.type === 'success'
                ? 'var(--color-success)'
                : 'var(--color-danger)'
            }`,
            color:
              actionMessage.type === 'success'
                ? 'var(--color-success)'
                : 'var(--color-danger)',
            fontSize: '0.85rem',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {actionMessage.type === 'success' ? <FiCheckCircle /> : <FiAlertTriangle />}
          <span>{actionMessage.text}</span>
        </div>
      )}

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
            placeholder="Search by name, email, or company..."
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

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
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
              <option value="All">All Roles</option>
              <option value="Candidate">Candidate</option>
              <option value="Referrer">Referrer</option>
              <option value="Admin">Admin</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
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
              <option value="All">All Statuses</option>
              <option value="Active">Active Only</option>
              <option value="Deactivated">Deactivated Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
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
                <th style={{ padding: '14px 20px' }}>User Details</th>
                <th style={{ padding: '14px 16px' }}>Role</th>
                <th style={{ padding: '14px 16px' }}>Affiliation / Title</th>
                <th style={{ padding: '14px 16px' }}>Verification Status</th>
                <th style={{ padding: '14px 16px' }}>Account Status</th>
                <th style={{ padding: '14px 16px' }}>Joined Date</th>
                <th style={{ padding: '14px 20px', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    No user accounts match your criteria.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isSelf = u.id === currentUser?.id;
                  const isDeactivated = u.status === 'deactivated';

                  return (
                    <tr
                      key={u.id}
                      style={{
                        borderBottom: '1px solid var(--border-color)',
                        transition: 'background var(--transition-fast)',
                      }}
                      className="table-row-hover"
                    >
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <img
                            src={u.avatar}
                            alt={u.name}
                            style={{
                              width: '38px',
                              height: '38px',
                              borderRadius: '50%',
                              objectFit: 'cover',
                              border:
                                u.role === 'admin'
                                  ? '1.5px solid #EF4444'
                                  : u.role === 'referrer'
                                  ? '1.5px solid #F59E0B'
                                  : '1.5px solid #8B5CF6',
                            }}
                          />
                          <div>
                            <div
                              style={{
                                fontWeight: '600',
                                color: 'var(--text-main)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                              }}
                            >
                              {u.name}
                              {isSelf && (
                                <span
                                  style={{
                                    fontSize: '0.68rem',
                                    padding: '1px 6px',
                                    borderRadius: '4px',
                                    backgroundColor: 'rgba(239, 68, 68, 0.2)',
                                    color: '#EF4444',
                                  }}
                                >
                                  You
                                </span>
                              )}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          className={`badge ${
                            u.role === 'admin'
                              ? 'badge-error'
                              : u.role === 'referrer'
                              ? 'badge-warning'
                              : 'badge-purple'
                          }`}
                          style={{ textTransform: 'capitalize' }}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        {u.role === 'referrer' ? (
                          <div>
                            <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>
                              {u.company || 'Independent'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {u.designation || u.referrerCategory}
                            </div>
                          </div>
                        ) : u.role === 'candidate' ? (
                          <div>
                            <div style={{ color: 'var(--text-main)' }}>
                              {u.title || 'Candidate'}
                            </div>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                              {u.skills?.slice(0, 2).join(', ') || 'General'}
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: '#EF4444' }}>System Administrator</span>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        {u.role === 'referrer' ? (
                          <span
                            className={`badge ${
                              u.verificationStatus === VERIFICATION_STATUS.APPROVED
                                ? 'badge-success'
                                : u.verificationStatus === VERIFICATION_STATUS.PENDING
                                ? 'badge-warning'
                                : 'badge-error'
                            }`}
                          >
                            {u.verificationStatus || 'Pending Verification'}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                            N/A
                          </span>
                        )}
                      </td>

                      <td style={{ padding: '14px 16px' }}>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '5px',
                            fontSize: '0.78rem',
                            fontWeight: '600',
                            color: isDeactivated
                              ? 'var(--color-danger)'
                              : 'var(--color-success)',
                          }}
                        >
                          {isDeactivated ? (
                            <>
                              <FiXCircle /> Deactivated
                            </>
                          ) : (
                            <>
                              <FiCheckCircle /> Active
                            </>
                          )}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: '14px 16px',
                          color: 'var(--text-secondary)',
                          fontSize: '0.8rem',
                        }}
                      >
                        {u.createdAt
                          ? new Date(u.createdAt).toLocaleDateString()
                          : 'Jan 2026'}
                      </td>

                      <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-end',
                            gap: '8px',
                          }}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            icon={FiEye}
                            onClick={() => setSelectedUser(u)}
                            title="View Full Profile Details"
                          >
                            View
                          </Button>

                          {isSelf ? (
                            <button
                              disabled
                              title="Administrators cannot deactivate their own account"
                              style={{
                                padding: '6px 10px',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.75rem',
                                border: '1px solid rgba(255, 255, 255, 0.1)',
                                background: 'rgba(255, 255, 255, 0.03)',
                                color: 'var(--text-muted)',
                                cursor: 'not-allowed',
                              }}
                            >
                              Locked
                            </button>
                          ) : (
                            <Button
                              variant={isDeactivated ? 'success' : 'danger'}
                              size="sm"
                              icon={isDeactivated ? FiUserCheck : FiUserX}
                              onClick={() => {
                                setStatusModalUser(u);
                                setDeactivationReason(u.deactivationReason || '');
                              }}
                            >
                              {isDeactivated ? 'Activate' : 'Deactivate'}
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* User Details Inspection Modal */}
      {selectedUser && (
        <Modal
          isOpen={Boolean(selectedUser)}
          onClose={() => setSelectedUser(null)}
          title={`User Profile: ${selectedUser.name}`}
          size="lg"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Header info */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                padding: '16px',
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border-color)',
              }}
            >
              <img
                src={selectedUser.avatar}
                alt={selectedUser.name}
                style={{
                  width: '64px',
                  height: '64px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--color-primary)',
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  <h3 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1.2rem' }}>
                    {selectedUser.name}
                  </h3>
                  <span
                    className={`badge ${
                      selectedUser.role === 'admin'
                        ? 'badge-error'
                        : selectedUser.role === 'referrer'
                        ? 'badge-warning'
                        : 'badge-purple'
                    }`}
                  >
                    {selectedUser.role}
                  </span>
                  <span
                    className={`badge ${
                      selectedUser.status === 'deactivated'
                        ? 'badge-error'
                        : 'badge-success'
                    }`}
                  >
                    {selectedUser.status === 'deactivated' ? 'Deactivated' : 'Active Account'}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  {selectedUser.email} &bull; Registered{' '}
                  {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleDateString()
                    : '2026'}
                </div>
              </div>
            </div>

            {/* Profile Bio */}
            {selectedUser.bio && (
              <div>
                <h4 style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Professional Summary / Bio
                </h4>
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                    fontSize: '0.88rem',
                    color: 'var(--text-secondary)',
                    lineHeight: '1.5',
                  }}
                >
                  {selectedUser.bio}
                </div>
              </div>
            )}

            {/* Candidate-specific attributes */}
            {selectedUser.role === 'candidate' && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '14px',
                }}
              >
                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Title / Position</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                    {selectedUser.title || 'Software Engineer Candidate'}
                  </div>
                </div>
                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Experience Level</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                    {selectedUser.experienceYears || '3'} Years Experience
                  </div>
                </div>
                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Education</div>
                  <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                    {selectedUser.education || 'B.S. in Computer Science'}
                  </div>
                </div>
              </div>
            )}

            {/* Referrer-specific attributes */}
            {selectedUser.role === 'referrer' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '14px',
                  }}
                >
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Company</div>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                      {selectedUser.company || 'Not Specified'}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Designation</div>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                      {selectedUser.designation || 'Staff Engineer'}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--bg-tertiary)',
                    }}
                  >
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Referrer Category</div>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)', marginTop: '4px' }}>
                      {selectedUser.referrerCategory || 'Company Employee'}
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    Uploaded Authorization Proof
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '8px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-main)' }}>
                      <FiAward color="var(--color-primary-light)" />
                      <span>{selectedUser.proofName || 'employment-proof.pdf'}</span>
                    </div>
                    <a
                      href={selectedUser.proofUrl || '#'}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: '0.8rem',
                        color: 'var(--color-primary-light)',
                        textDecoration: 'none',
                      }}
                    >
                      Inspect Document &rarr;
                    </a>
                  </div>
                </div>
              </div>
            )}

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                marginTop: '10px',
              }}
            >
              <Button variant="outline" size="sm" onClick={() => setSelectedUser(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Account Status Confirmation Modal */}
      {statusModalUser && (
        <Modal
          isOpen={Boolean(statusModalUser)}
          onClose={() => setStatusModalUser(null)}
          title={
            statusModalUser.status === 'deactivated'
              ? `Reactivate Account: ${statusModalUser.name}`
              : `Deactivate Account: ${statusModalUser.name}`
          }
          size="md"
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div
              style={{
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                backgroundColor:
                  statusModalUser.status === 'deactivated'
                    ? 'rgba(16, 185, 129, 0.1)'
                    : 'rgba(239, 68, 68, 0.1)',
                border: `1px solid ${
                  statusModalUser.status === 'deactivated'
                    ? 'rgba(16, 185, 129, 0.3)'
                    : 'rgba(239, 68, 68, 0.3)'
                }`,
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
              }}
            >
              <FiAlertTriangle
                size={22}
                color={
                  statusModalUser.status === 'deactivated'
                    ? 'var(--color-success)'
                    : 'var(--color-danger)'
                }
                style={{ flexShrink: 0, marginTop: '2px' }}
              />
              <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', lineHeight: '1.4' }}>
                {statusModalUser.status === 'deactivated' ? (
                  <span>
                    Reactivating <strong>{statusModalUser.name}</strong> will restore their ability to log in and access their role dashboard.
                  </span>
                ) : (
                  <span>
                    Deactivating <strong>{statusModalUser.name}</strong> will immediately revoke their access to the platform. They will be logged out and cannot access protected routes.
                  </span>
                )}
              </div>
            </div>

            <div>
              <label
                style={{
                  display: 'block',
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  color: 'var(--text-secondary)',
                  marginBottom: '6px',
                }}
              >
                Administrative Reason / Audit Note:
              </label>
              <textarea
                rows="3"
                placeholder="Specify the reason for this account status change..."
                value={deactivationReason}
                onChange={(e) => setDeactivationReason(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '10px',
              }}
            >
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setStatusModalUser(null);
                  setDeactivationReason('');
                }}
              >
                Cancel
              </Button>
              <Button
                variant={statusModalUser.status === 'deactivated' ? 'success' : 'danger'}
                size="sm"
                onClick={handleConfirmStatusChange}
              >
                {statusModalUser.status === 'deactivated'
                  ? 'Confirm Reactivation'
                  : 'Confirm Deactivation'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ManageUsers;
