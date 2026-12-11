import React from 'react';
import { Link } from 'react-router-dom';
import {
  FiUsers,
  FiBriefcase,
  FiFileText,
  FiDollarSign,
  FiShield,
  FiCheckCircle,
  FiClock,
  FiXCircle,
  FiAlertTriangle,
  FiArrowRight,
  FiActivity,
  FiTrendingUp,
  FiAlertCircle,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import StatCard from '../../components/cards/StatCard';
import Button from '../../components/common/Button';
import { useAuth } from '../../hooks/useAuth';
import { useApp } from '../../context/AppContext';
import { VERIFICATION_STATUS, ROLES, COMPLAINT_STATUS } from '../../utils/constants';

const AdminDashboard = () => {
  const { users } = useAuth();
  const { jobs, applications, payments, complaints } = useApp();

  // Dynamic user calculations
  const totalUsers = users.length;
  const candidates = users.filter((u) => u.role === ROLES.CANDIDATE);
  const referrers = users.filter((u) => u.role === ROLES.REFERRER);
  const verifiedReferrers = referrers.filter(
    (r) => r.verificationStatus === VERIFICATION_STATUS.APPROVED
  );
  const pendingReferrers = referrers.filter(
    (r) => r.verificationStatus === VERIFICATION_STATUS.PENDING
  );
  const rejectedRevokedReferrers = referrers.filter(
    (r) =>
      r.verificationStatus === VERIFICATION_STATUS.REJECTED ||
      r.verificationStatus === VERIFICATION_STATUS.REVOKED
  );

  // Dynamic job calculations
  const totalJobs = jobs.length;
  const activeJobs = jobs.filter(
    (j) => j.status?.toLowerCase() === 'active'
  ).length;

  // Dynamic application & referral calculations
  const totalApps = applications.length;
  const pendingReferralRequests = applications.filter(
    (a) =>
      a.status === 'Referral Requested' ||
      a.status === 'Under Referrer Review' ||
      a.status === 'Approved'
  ).length;
  const completedReferrals = applications.filter(
    (a) => a.status === 'Referral Submitted'
  ).length;

  // Dynamic payment calculations
  const successfulPayments = payments.filter((p) => p.status === 'Successful');
  const totalPaymentAmount = successfulPayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  // Open complaints
  const openComplaints = complaints.filter(
    (c) =>
      c.status === COMPLAINT_STATUS.OPEN ||
      c.status === COMPLAINT_STATUS.UNDER_REVIEW
  );

  // Chart 1: User Distribution (Pie Chart)
  const userDistributionData = [
    { name: 'Candidates', value: candidates.length, color: '#8B5CF6' },
    { name: 'Verified Referrers', value: verifiedReferrers.length, color: '#10B981' },
    { name: 'Pending Referrers', value: pendingReferrers.length, color: '#F59E0B' },
    { name: 'Admins', value: users.filter((u) => u.role === ROLES.ADMIN).length, color: '#EF4444' },
  ];

  // Chart 2: Application Pipeline (Bar Chart)
  const statusCounts = applications.reduce((acc, app) => {
    const st = app.status || 'Applied';
    acc[st] = (acc[st] || 0) + 1;
    return acc;
  }, {});

  const applicationPipelineData = [
    { stage: 'Applied', count: statusCounts['Applied'] || 0 },
    { stage: 'Under Review', count: statusCounts['Under Referrer Review'] || 0 },
    { stage: 'Approved', count: statusCounts['Approved'] || 0 },
    { stage: 'Paid', count: statusCounts['Payment Successful'] || 0 },
    { stage: 'Submitted', count: statusCounts['Referral Submitted'] || 0 },
  ];

  // Chart 3: Referrer Verification Statuses
  const verificationBreakdownData = [
    { name: 'Verified', count: verifiedReferrers.length, fill: '#10B981' },
    { name: 'Pending', count: pendingReferrers.length, fill: '#F59E0B' },
    { name: 'Rejected / Revoked', count: rejectedRevokedReferrers.length, fill: '#EF4444' },
  ];

  // Recent 5 registrations
  const recentUsers = [...users]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 5);

  // Recent 5 applications
  const recentApps = [...applications]
    .sort((a, b) => new Date(b.applicationDate || 0) - new Date(a.applicationDate || 0))
    .slice(0, 5);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {/* Pending Referrers Warning Banner */}
      {pendingReferrers.length > 0 && (
        <div
          style={{
            padding: '16px 20px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'rgba(245, 158, 11, 0.1)',
            border: '1px solid rgba(245, 158, 11, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: 'rgba(245, 158, 11, 0.2)',
                color: '#F59E0B',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <FiClock size={20} />
            </div>
            <div>
              <div
                style={{
                  fontSize: '0.95rem',
                  fontWeight: '700',
                  color: 'var(--text-main)',
                }}
              >
                {pendingReferrers.length} Referrer Verification{' '}
                {pendingReferrers.length === 1 ? 'Request' : 'Requests'} Awaiting Review
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                New corporate employees and partners cannot post jobs until verified.
              </div>
            </div>
          </div>
          <Link to="/admin/verify-referrers">
            <Button variant="primary" size="sm" icon={FiShield}>
              Inspect & Verify Queue
            </Button>
          </Link>
        </div>
      )}

      {/* Row 1: Primary Metrics Grid */}
      <div>
        <h3
          style={{
            fontSize: '1.05rem',
            color: 'var(--text-main)',
            marginBottom: '14px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          <FiActivity color="var(--color-primary)" />
          Platform KPI Summary
        </h3>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '16px',
          }}
        >
          <StatCard
            title="Total Registered Users"
            value={totalUsers}
            icon={FiUsers}
            change={`${candidates.length} cand / ${referrers.length} ref`}
            isPositive={true}
          />
          <StatCard
            title="Verified Referrers"
            value={verifiedReferrers.length}
            icon={FiCheckCircle}
            change={`${pendingReferrers.length} pending approval`}
            isPositive={verifiedReferrers.length > 0}
          />
          <StatCard
            title="Total Vacancies"
            value={totalJobs}
            icon={FiBriefcase}
            change={`${activeJobs} active vacancies`}
            isPositive={true}
          />
          <StatCard
            title="Candidate Applications"
            value={totalApps}
            icon={FiFileText}
            change={`${completedReferrals} referrals submitted`}
            isPositive={true}
          />
          <StatCard
            title="Simulated Volume ($)"
            value={`$${totalPaymentAmount.toLocaleString()}`}
            icon={FiDollarSign}
            change={`${successfulPayments.length} successful tx`}
            isPositive={true}
          />
          <StatCard
            title="Open Complaints"
            value={openComplaints.length}
            icon={FiAlertCircle}
            change={`${complaints.length} total logged`}
            isPositive={openComplaints.length === 0}
          />
        </div>
      </div>

      {/* Row 2: Secondary Detail Metrics */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '12px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(139, 92, 246, 0.15)',
              color: '#8B5CF6',
            }}
          >
            <FiUsers size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Candidates</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {candidates.length}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(245, 158, 11, 0.15)',
              color: '#F59E0B',
            }}
          >
            <FiClock size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Verifications</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#F59E0B' }}>
              {pendingReferrers.length}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(239, 68, 68, 0.15)',
              color: '#EF4444',
            }}
          >
            <FiXCircle size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Rejected / Revoked</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#EF4444' }}>
              {rejectedRevokedReferrers.length}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(16, 185, 129, 0.15)',
              color: '#10B981',
            }}
          >
            <FiBriefcase size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active Vacancies</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: '#10B981' }}>
              {activeJobs}
            </div>
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              padding: '10px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'rgba(99, 102, 241, 0.15)',
              color: '#6366F1',
            }}
          >
            <FiTrendingUp size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pending Referrals</div>
            <div style={{ fontSize: '1.2rem', fontWeight: '700', color: 'var(--text-main)' }}>
              {pendingReferralRequests}
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Visual Analytics Charts */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: '20px',
        }}
      >
        {/* User Distribution Donut Chart */}
        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
                User Role Distribution
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Composition of active platform accounts
              </span>
            </div>
            <span className="badge badge-primary">{totalUsers} Users</span>
          </div>

          <div style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={userDistributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {userDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-main)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                  }}
                />
                <Legend
                  formatter={(val) => (
                    <span style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                      {val}
                    </span>
                  )}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Pipeline Bar Chart */}
        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
                Application Pipeline Activity
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Candidate distribution across 6 referral milestones
              </span>
            </div>
            <span className="badge badge-success">{totalApps} Applications</span>
          </div>

          <div style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicationPipelineData}>
                <XAxis
                  dataKey="stage"
                  stroke="var(--text-muted)"
                  fontSize={11}
                  tickLine={false}
                />
                <YAxis
                  stroke="var(--text-muted)"
                  fontSize={11}
                  allowDecimals={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-main)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                  }}
                />
                <Bar dataKey="count" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 4: Tables - Pending Verifications & Recent Registrations */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(420px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Pending Referrers Quick Table */}
        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
                Referrer Verification Queue
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Pending employment & partner credential submissions
              </span>
            </div>
            <Link to="/admin/verify-referrers">
              <Button variant="ghost" size="sm" icon={FiArrowRight}>
                View All
              </Button>
            </Link>
          </div>

          {pendingReferrers.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '36px 16px',
                color: 'var(--text-muted)',
              }}
            >
              <FiCheckCircle size={32} color="var(--color-success)" style={{ marginBottom: '8px' }} />
              <div style={{ color: 'var(--text-main)', fontWeight: '600' }}>Queue Clean</div>
              <p style={{ fontSize: '0.82rem', marginTop: '4px' }}>
                All registered referrers have been reviewed.
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {pendingReferrers.map((ref) => (
                <div
                  key={ref.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--bg-tertiary)',
                    border: '1px solid var(--border-color)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <img
                      src={ref.avatar}
                      alt={ref.name}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1.5px solid #F59E0B',
                      }}
                    />
                    <div>
                      <div
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: '600',
                          color: 'var(--text-main)',
                        }}
                      >
                        {ref.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {ref.company} &bull; {ref.referrerCategory}
                      </div>
                    </div>
                  </div>

                  <Link to="/admin/verify-referrers">
                    <Button variant="outline" size="sm">
                      Inspect
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Registrations Table */}
        <div className="card" style={{ padding: '24px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
            }}
          >
            <div>
              <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
                Recent User Registrations
              </h4>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                Latest accounts created on the platform
              </span>
            </div>
            <Link to="/admin/users">
              <Button variant="ghost" size="sm" icon={FiArrowRight}>
                Manage Users
              </Button>
            </Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {recentUsers.map((u) => (
              <div
                key={u.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-sm)',
                  backgroundColor: 'var(--bg-tertiary)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <img
                    src={u.avatar}
                    alt={u.name}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      objectFit: 'cover',
                    }}
                  />
                  <div>
                    <div
                      style={{
                        fontSize: '0.85rem',
                        fontWeight: '600',
                        color: 'var(--text-main)',
                      }}
                    >
                      {u.name}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {u.email}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span
                    className={`badge ${
                      u.role === 'admin'
                        ? 'badge-error'
                        : u.role === 'referrer'
                        ? 'badge-warning'
                        : 'badge-primary'
                    }`}
                    style={{ textTransform: 'capitalize', fontSize: '0.72rem' }}
                  >
                    {u.role}
                  </span>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color:
                        u.status === 'deactivated'
                          ? 'var(--color-danger)'
                          : 'var(--color-success)',
                    }}
                  >
                    {u.status === 'deactivated' ? 'Inactive' : 'Active'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
