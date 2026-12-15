/** Everything the "Summary" widget shows, already translated and formatted by the app. */
export type SummaryWidgetProps = {
  /** "Daewoo Lacetti · 8008CSK" */
  vehicle: string;
  /** "Next" */
  label: string;
  /** "ITV" or "All up to date" */
  title: string;
  /** "in 3 weeks (5 Jan 2027)" */
  when: string;
  /** Colour of `when`: green, amber or red. */
  color: string;
  /** "6,8 L/100 km · 1,599 €/L" */
  footer: string;
};

export const EMPTY_SUMMARY: SummaryWidgetProps = {
  vehicle: 'Car-Check',
  label: '',
  title: 'Car-Check',
  when: '',
  color: '#4ADE80',
  footer: '',
};
