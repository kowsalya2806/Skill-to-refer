import { COMPLAINT_STATUS, COMPLAINT_PRIORITY } from '../utils/constants';

export const initialComplaints = [
  {
    id: 'cmp-01',
    submittedBy: 'Alex Johnson',
    userEmail: 'candidate@skill2refer.com',
    userRole: 'candidate',
    category: 'Referral Process',
    subject: 'Follow-up on certificate verification turnaround',
    description:
      'I uploaded my Meta Certified Advanced React certificate 3 days ago. The application is waiting for referrer certificate approval so I can unlock the technical assessment.',
    priority: COMPLAINT_PRIORITY.MEDIUM,
    status: COMPLAINT_STATUS.OPEN,
    adminNotes: 'Contacted referrer to expedite credential inspection.',
    submittedAt: '2026-02-22T08:30:00Z',
    history: [
      {
        status: COMPLAINT_STATUS.OPEN,
        updatedBy: 'Alex Johnson (Candidate)',
        note: 'Complaint submitted regarding certificate verification queue.',
        date: '2026-02-22T08:30:00Z',
      },
    ],
  },
  {
    id: 'cmp-02',
    submittedBy: 'Sarah Chen',
    userEmail: 'referrer@google.com',
    userRole: 'referrer',
    category: 'Platform Usability',
    subject: 'Requesting bulk certificate verification tool',
    description:
      'When reviewing more than 10 applicants for high-demand senior vacancies, an option to batch-review external certificates would significantly improve referral turnaround speed.',
    priority: COMPLAINT_PRIORITY.LOW,
    status: COMPLAINT_STATUS.UNDER_REVIEW,
    adminNotes: 'Feature request forwarded to the product roadmap for next release.',
    submittedAt: '2026-02-20T14:10:00Z',
    history: [
      {
        status: COMPLAINT_STATUS.OPEN,
        updatedBy: 'Sarah Chen (Referrer)',
        note: 'Submitted feature usability ticket.',
        date: '2026-02-20T14:10:00Z',
      },
      {
        status: COMPLAINT_STATUS.UNDER_REVIEW,
        updatedBy: 'Admin Supervisor',
        note: 'Moved to review backlog. Contacted design team.',
        date: '2026-02-21T09:00:00Z',
      },
    ],
  },
  {
    id: 'cmp-03',
    submittedBy: 'Marcus Brody',
    userEmail: 'marcus@talentpartners.io',
    userRole: 'referrer',
    category: 'Referrer Verification',
    subject: 'Uploaded corporate authorization agreement status',
    description:
      'Inquiring regarding partner authorization agreement turnaround time. Our staffing organization submitted official agency accreditation paperwork.',
    priority: COMPLAINT_PRIORITY.HIGH,
    status: COMPLAINT_STATUS.RESOLVED,
    adminNotes: 'Agreement inspected by Admin Supervisor. Verification approved.',
    submittedAt: '2026-02-15T11:00:00Z',
    history: [
      {
        status: COMPLAINT_STATUS.OPEN,
        updatedBy: 'Marcus Brody (Referrer)',
        note: 'Verification inquiry ticket opened.',
        date: '2026-02-15T11:00:00Z',
      },
      {
        status: COMPLAINT_STATUS.RESOLVED,
        updatedBy: 'Admin Supervisor',
        note: 'Paperwork reviewed and marked approved.',
        date: '2026-02-16T15:20:00Z',
      },
    ],
  },
];
