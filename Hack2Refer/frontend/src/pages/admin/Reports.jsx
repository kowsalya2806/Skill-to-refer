import React, { useState } from 'react';
import {
  FiBarChart2,
  FiDownload,
  FiTrendingUp,
  FiUsers,
  FiBriefcase,
  FiCheckCircle,
  FiXCircle,
  FiDollarSign,
  FiAward,
  FiFilter,
  FiCalendar,
} from 'react-icons/fi';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import Button from '../../components/common/Button';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../hooks/useAuth';
import { VERIFICATION_STATUS, ROLES } from '../../utils/constants';

const Reports = () => {
  const { users } = useAuth();
  const { jobs, applications, assessmentResults, payments } = useApp();

  const [dateFilter, setDateFilter] = useState('All');

  // Aggregates
  const totalUsers = users.length;
  const candidates = users.filter((u) => u.role === ROLES.CANDIDATE);
  const referrers = users.filter((u) => u.role === ROLES.REFERRER);
  const verifiedReferrers = referrers.filter(
    (r) => r.verificationStatus === VERIFICATION_STATUS.APPROVED
  );

  // Applications & Referral Decisions
  const approvedApps = applications.filter(
    (a) => a.status === 'Approved' || a.status === 'Referral Submitted' || a.status === 'Payment Pending'
  );
  const rejectedApps = applications.filter((a) => a.status === 'Rejected');
  const totalDecided = approvedApps.length + rejectedApps.length;
  const approvalRate = totalDecided > 0 ? Math.round((approvedApps.length / totalDecided) * 100) : 0;

  // Assessments
  const passedAssessments = assessmentResults.filter((r) => r.passed);
  const failedAssessments = assessmentResults.filter((r) => !r.passed);
  const passRate =
    assessmentResults.length > 0
      ? Math.round((passedAssessments.length / assessmentResults.length) * 100)
      : 100;
  const avgAssessmentScore =
    assessmentResults.length > 0
      ? Math.round(
          assessmentResults.reduce((acc, r) => acc + (r.score || 0), 0) /
            assessmentResults.length
        )
      : 0;

  // Payments
  const successfulPayments = payments.filter((p) => p.status === 'Successful');
  const totalRevenue = successfulPayments.reduce(
    (sum, p) => sum + (Number(p.amount) || 0),
    0
  );

  // Chart 1: Application Funnel
  const funnelData = [
    { name: 'Applied', count: applications.length, fill: '#8B5CF6' },
    {
      name: 'Under Review',
      count: applications.filter((a) => a.status === 'Under Referrer Review').length,
      fill: '#6366F1',
    },
    { name: 'Approved', count: approvedApps.length, fill: '#10B981' },
    {
      name: 'Submitted',
      count: applications.filter((a) => a.status === 'Referral Submitted').length,
      fill: '#06B6D4',
    },
    { name: 'Rejected', count: rejectedApps.length, fill: '#EF4444' },
  ];

  // Chart 2: Referral Decision vs Assessment Rate
  const decisionData = [
    { name: 'Approved Referrals', value: approvedApps.length, fill: '#10B981' },
    { name: 'Rejected Referrals', value: rejectedApps.length, fill: '#EF4444' },
    { name: 'Pending Decisions', value: applications.length - totalDecided, fill: '#F59E0B' },
  ];

  // Chart 3: Workplace Type Distribution
  const workplaceData = [
    {
      name: 'Remote',
      count: jobs.filter((j) => (j.location || '').toLowerCase().includes('remote')).length || 1,
      fill: '#8B5CF6',
    },
    {
      name: 'Hybrid',
      count: jobs.filter((j) => (j.workplaceType || '').toLowerCase().includes('hybrid')).length || 1,
      fill: '#3B82F6',
    },
    {
      name: 'On-site',
      count: jobs.filter((j) => (j.workplaceType || '').toLowerCase().includes('onsite')).length || 1,
      fill: '#10B981',
    },
  ];

  // Export Report to CSV
  const handleExportReportCSV = () => {
    const summaryRows = [
      ['Metric', 'Value'],
      ['Total Registered Users', totalUsers],
      ['Total Candidates', candidates.length],
      ['Total Referrers', referrers.length],
      ['Verified Referrers', verifiedReferrers.length],
      ['Total Job Vacancies', jobs.length],
      ['Active Vacancies', jobs.filter((j) => j.status === 'Active').length],
      ['Total Applications', applications.length],
      ['Approved Referrals', approvedApps.length],
      ['Rejected Referrals', rejectedApps.length],
      ['Referral Approval Rate (%)', `${approvalRate}%`],
      ['Assessment Pass Rate (%)', `${passRate}%`],
      ['Average Assessment Score (%)', `${avgAssessmentScore}%`],
      ['Total Simulated Fee Revenue ($)', `$${totalRevenue}`],
      ['Successful Transactions', successfulPayments.length],
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      summaryRows.map((e) => `"${e[0]}","${e[1]}"`).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `skill2refer-platform-report-${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '26px' }}>
      {/* Title & Actions */}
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
            <FiBarChart2 color="var(--color-primary-light)" />
            Platform Analytics & Executive Reports
          </h2>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-secondary)',
              margin: 0,
            }}
          >
            Comprehensive metrics on user growth, vacancy pipelines, referral conversion, and test pass rates.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={FiDownload}
          onClick={handleExportReportCSV}
        >
          Export Summary CSV
        </Button>
      </div>

      {/* Summary KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '14px',
        }}
      >
        <div
          className="card"
          style={{
            padding: '18px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Referral Approval Rate
            </span>
            <FiTrendingUp color="var(--color-success)" />
          </div>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: '800',
              color: 'var(--color-success)',
              margin: '8px 0 4px 0',
            }}
          >
            {approvalRate}%
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            {approvedApps.length} approved out of {totalDecided} decided
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Assessment Pass Rate
            </span>
            <FiAward color="var(--color-primary-light)" />
          </div>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: '800',
              color: 'var(--color-primary-light)',
              margin: '8px 0 4px 0',
            }}
          >
            {passRate}%
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            Average test score: {avgAssessmentScore}%
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Referrer Verification Rate
            </span>
            <FiCheckCircle color="#F59E0B" />
          </div>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: '800',
              color: '#F59E0B',
              margin: '8px 0 4px 0',
            }}
          >
            {referrers.length > 0
              ? Math.round((verifiedReferrers.length / referrers.length) * 100)
              : 0}
            %
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            {verifiedReferrers.length} of {referrers.length} referrers verified
          </div>
        </div>

        <div
          className="card"
          style={{
            padding: '18px',
            backgroundColor: 'var(--bg-secondary)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              Simulated Platform Fee
            </span>
            <FiDollarSign color="var(--color-success)" />
          </div>
          <div
            style={{
              fontSize: '1.6rem',
              fontWeight: '800',
              color: 'var(--color-success)',
              margin: '8px 0 4px 0',
            }}
          >
            ${totalRevenue.toLocaleString()}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
            {successfulPayments.length} successful payments
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
          gap: '20px',
        }}
      >
        {/* Application Stage Funnel */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
              Candidate Milestone Funnel
            </h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Progression from job application to final company referral submission
            </span>
          </div>

          <div style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} allowDecimals={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--bg-tertiary)',
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-main)',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {funnelData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Referral Decision Distribution */}
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ margin: 0, color: 'var(--text-main)', fontSize: '1rem' }}>
              Referral Decision Breakdown
            </h4>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Decisions rendered by verified company referrers
            </span>
          </div>

          <div style={{ height: '240px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={decisionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {decisionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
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
      </div>

      {/* Detailed Vacancy Performance Table */}
      <div className="card" style={{ padding: '24px' }}>
        <h4 style={{ margin: '0 0 14px 0', color: 'var(--text-main)', fontSize: '1.05rem' }}>
          Job Vacancy Recruitment Statistics
        </h4>

        <div style={{ overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              fontSize: '0.85rem',
            }}
          >
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border-color)',
                  color: 'var(--text-muted)',
                  fontSize: '0.75rem',
                  textTransform: 'uppercase',
                }}
              >
                <th style={{ padding: '10px 14px' }}>Job Vacancy</th>
                <th style={{ padding: '10px 14px' }}>Hiring Company</th>
                <th style={{ padding: '10px 14px' }}>Posting Referrer</th>
                <th style={{ padding: '10px 14px' }}>Applicants</th>
                <th style={{ padding: '10px 14px' }}>Referral Fee</th>
                <th style={{ padding: '10px 14px' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((j) => {
                const appsCount = applications.filter((a) => a.jobId === j.id).length;
                return (
                  <tr
                    key={j.id}
                    style={{ borderBottom: '1px solid var(--border-color)' }}
                    className="table-row-hover"
                  >
                    <td style={{ padding: '12px 14px', fontWeight: '600', color: 'var(--text-main)' }}>
                      {j.title}
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                      {j.company}
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--text-secondary)' }}>
                      {j.referrerName || 'Staff Referrer'}
                    </td>
                    <td style={{ padding: '12px 14px', fontWeight: '600', color: 'var(--color-primary-light)' }}>
                      {appsCount}
                    </td>
                    <td style={{ padding: '12px 14px', color: 'var(--color-success)', fontWeight: '600' }}>
                      ${j.referralFee || 100}
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span
                        className={`badge ${
                          j.status === 'Active'
                            ? 'badge-success'
                            : j.status === 'Closed'
                            ? 'badge-error'
                            : 'badge-warning'
                        }`}
                        style={{ fontSize: '0.72rem' }}
                      >
                        {j.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
