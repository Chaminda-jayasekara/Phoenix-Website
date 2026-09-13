// A university registration alone doesn't uniquely identify who's
// registering, since some universities have more than one media club.
// Everywhere an institution is shown — the search picker, admin
// tables, confirmation screens, exports — should use this so a
// university always reads as "Club Name — University Name" while a
// school just shows its name.
export function formatInstitutionLabel(inst) {
  if (!inst) return "";
  if (inst.type === "university" && inst.club_name) {
    return `${inst.club_name} — ${inst.name}`;
  }
  return inst.name;
}
