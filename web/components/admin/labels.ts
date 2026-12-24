import type { ApplicationStatus } from '@/lib/api';
export const STATUS_LABELS: Record<ApplicationStatus, string> = { new: 'New', reviewing: 'In review', offered: 'Place offered', active: 'Running', completed: 'Completed', declined: 'Declined', withdrawn: 'Withdrawn' };
/** Same rules as api/src/lib/status.js, which has the final say. */
export const NEXT: Record<ApplicationStatus, [ApplicationStatus, string][]> = {
  new: [['offered', 'Offer a place'], ['reviewing', 'Start review'], ['declined', 'Decline']], reviewing: [['offered', 'Offer a place'], ['declined', 'Decline']],
  offered: [['active', 'Fee received, start internship'], ['withdrawn', 'Mark withdrawn']], active: [['completed', 'Mark all work completed'], ['withdrawn', 'Mark withdrawn']],
  completed: [], declined: [['reviewing', 'Reopen review']], withdrawn: [],
};
