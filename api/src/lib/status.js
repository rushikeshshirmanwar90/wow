export const TRANSITIONS = {
  new: ['reviewing', 'offered', 'declined'],
  reviewing: ['offered', 'declined'],
  offered: ['active', 'withdrawn'],
  active: ['completed', 'withdrawn'],
  completed: [],
  declined: ['reviewing'],
  withdrawn: []
};

export const STATUSES = Object.keys(TRANSITIONS);

export const OPEN_STATUSES = ['new', 'reviewing', 'offered', 'active'];

export function canTransition(from, to) {
  if (!Object.hasOwn(TRANSITIONS, from)) {
    return false;
  }
  if (!Object.hasOwn(TRANSITIONS, to)) {
    return false;
  }
  return TRANSITIONS[from].includes(to);
}
