// Calculate aggregates without starting the user interface.
import { readFileSync } from 'node:fs';
import { validateAll, totals, breakdown } from '../src/core.js';

const source = JSON.parse(readFileSync(new URL('./demo.json', import.meta.url), 'utf8'));
const reports = validateAll(source,'2026-12-29');
const summary = totals(reports);
console.log('Fictional example data');
console.table([{
  reviewed: summary.reviewed,
  attendance: summary.attendance,
  estimated: summary.estimatedTotal,
  serviceContacts: summary.services,
  reportsWithServiceCounts: summary.servicesKnown,
  volunteerShifts: summary.volunteers
}]);
console.table(breakdown(reports, 'region').map(({label, reviewed, attendance, estimates}) =>
  ({region: label, reviewed, attendance, estimates})));
