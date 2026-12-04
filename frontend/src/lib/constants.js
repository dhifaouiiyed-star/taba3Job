export const STATUSES = ['wishlist', 'applied', 'interview', 'offer', 'rejected'];

/** The main line, in travel order. "rejected" is a branch off it. */
export const LINE = ['wishlist', 'applied', 'interview', 'offer'];

export const STATUS_META = {
  wishlist: { label: 'Wishlist', code: 'WSH', hint: 'Saved, not sent', color: 'var(--color-st-wishlist)', fg: 'var(--color-paper-light)' },
  applied: { label: 'Applied', code: 'APL', hint: 'Sent and waiting', color: 'var(--color-st-applied)', fg: 'var(--color-paper-light)' },
  interview: { label: 'Interview', code: 'INT', hint: 'In conversation', color: 'var(--color-st-interview)', fg: 'var(--color-ink)' },
  offer: { label: 'Offer', code: 'OFR', hint: 'Final stop', color: 'var(--color-st-offer)', fg: 'var(--color-paper-light)' },
  rejected: { label: 'Rejected', code: 'REJ', hint: 'Off the line', color: 'var(--color-st-rejected)', fg: 'var(--color-paper-light)' },
};

export const TYPES = ['job', 'internship'];

export const TYPE_META = {
  job: { label: 'Job', code: 'JB' },
  internship: { label: 'Internship', code: 'IN' },
};

export const WORK_MODES = ['onsite', 'remote', 'hybrid'];

export const WORK_MODE_LABEL = { onsite: 'On-site', remote: 'Remote', hybrid: 'Hybrid' };

export const SORTS = [
  { value: 'recent', label: 'Recently moved' },
  { value: 'applied', label: 'Applied date' },
  { value: 'company', label: 'Company A-Z' },
  { value: 'oldest', label: 'Oldest first' },
];

export const PAGE_SIZE = 24;

export const statusStyle = (status) => ({
  '--st': STATUS_META[status]?.color,
  '--st-fg': STATUS_META[status]?.fg,
});
