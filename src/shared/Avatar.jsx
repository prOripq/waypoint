import { ASSIGNEES } from '../core/tasks.js';

export function Avatar({ name, showName = false }) {
  const member = ASSIGNEES.find((option) => option.name === name);
  const initials = member?.initials ?? name.split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase();
  return <span className="avatar-wrap"><span className={`avatar ${member?.color ?? 'purple'}`} aria-hidden="true">{initials}</span>{showName && name}</span>;
}
