// Fictional weekly fuel fills. Read-only source figures: USD per US gallon.
export type Fill = { week: string; truck: string; gallons: number; paid: number; wholesale: number }

export const weeks = ['Nov 2–8', 'Nov 9–15', 'Nov 16–22', 'Nov 23–29', 'Nov 30–Dec 6', 'Dec 7–13']
export const trucks = ['T-01', 'T-02', 'T-03']

export const fills: Fill[] = [
  { week: 'Nov 2–8', truck: 'T-01', gallons: 290, paid: 3.74, wholesale: 4.08 },
  { week: 'Nov 2–8', truck: 'T-02', gallons: 240, paid: 3.86, wholesale: 4.08 },
  { week: 'Nov 2–8', truck: 'T-03', gallons: 380, paid: 3.62, wholesale: 4.08 },
  { week: 'Nov 9–15', truck: 'T-01', gallons: 310, paid: 3.75, wholesale: 4.12 },
  { week: 'Nov 9–15', truck: 'T-02', gallons: 225, paid: 3.89, wholesale: 4.12 },
  { week: 'Nov 9–15', truck: 'T-03', gallons: 410, paid: 3.63, wholesale: 4.12 },
  { week: 'Nov 16–22', truck: 'T-01', gallons: 335, paid: 3.66, wholesale: 4.05 },
  { week: 'Nov 16–22', truck: 'T-02', gallons: 260, paid: 3.79, wholesale: 4.05 },
  { week: 'Nov 16–22', truck: 'T-03', gallons: 395, paid: 3.58, wholesale: 4.05 },
  { week: 'Nov 23–29', truck: 'T-01', gallons: 280, paid: 3.61, wholesale: 3.97 },
  { week: 'Nov 23–29', truck: 'T-02', gallons: 255, paid: 3.70, wholesale: 3.97 },
  { week: 'Nov 23–29', truck: 'T-03', gallons: 420, paid: 3.49, wholesale: 3.97 },
  { week: 'Nov 30–Dec 6', truck: 'T-01', gallons: 305, paid: 3.64, wholesale: 4.03 },
  { week: 'Nov 30–Dec 6', truck: 'T-02', gallons: 230, paid: 3.73, wholesale: 4.03 },
  { week: 'Nov 30–Dec 6', truck: 'T-03', gallons: 390, paid: 3.53, wholesale: 4.03 },
  { week: 'Dec 7–13', truck: 'T-01', gallons: 320, paid: 3.60, wholesale: 4.00 },
  { week: 'Dec 7–13', truck: 'T-02', gallons: 250, paid: 3.68, wholesale: 4.00 },
  { week: 'Dec 7–13', truck: 'T-03', gallons: 400, paid: 3.50, wholesale: 4.00 },
]
