/*
 * Demonstration data: an invented studio with five products.
 * Dates are offsets in days from today, so the data never looks abandoned.
 */

export type Status = 'todo' | 'in_progress' | 'review' | 'done';
export type Priority = 'low' | 'medium' | 'high';

export const PROJECTS = [
  { id: 'p1', name: 'Ayaldama bus app', color: 1, prefix: 'BUS' },
  { id: 'p2', name: 'Dala farm sensors', color: 2, prefix: 'DALA' },
  { id: 'p3', name: 'Kitap bookshop', color: 3, prefix: 'SHOP' },
  { id: 'p4', name: 'Shipa clinic booking', color: 4, prefix: 'CLN' },
  { id: 'p5', name: 'Internal tools', color: 5, prefix: 'OPS' },
];

const ARUZHAN = 'Aruzhan Seitova';
const TIMUR = 'Timur Akhmetov';
const DIAS = 'Dias Omarov';
const MADINA = 'Madina Kairatova';
const ALIYA = 'Aliya Nurlanova';
const YERLAN = 'Yerlan Bekov';
const KAMILA = 'Kamila Ospanova';

/** Project, title, priority, assignee, days from today when the task was completed. */
export const COMPLETED: Array<[string, string, Priority, string, number]> = [
  ['p5', 'Set up the project repositories', 'high', TIMUR, -80],
  ['p1', 'Interview ten passengers at bus stops', 'high', ARUZHAN, -74],
  ['p2', 'Choose a soil moisture sensor', 'high', DIAS, -72],
  ['p5', 'Automate builds and releases', 'medium', TIMUR, -71],
  ['p1', 'Draw the route search flow', 'medium', ARUZHAN, -67],
  ['p4', 'List the steps of a visit with clinic staff', 'high', MADINA, -65],
  ['p2', 'Assemble the first field station', 'medium', YERLAN, -60],
  ['p3', 'Move the catalogue to the new database', 'high', DIAS, -59],
  ['p4', 'Agree on doctor schedule rules', 'medium', MADINA, -58],
  ['p1', 'Load bus stops and routes', 'high', TIMUR, -53],
  ['p3', 'Photograph the bestseller shelf', 'low', KAMILA, -52],
  ['p4', 'Design the appointment calendar', 'high', ARUZHAN, -51],
  ['p5', 'Configure nightly backups', 'high', TIMUR, -50],
  ['p2', 'Receive station data over LoRa', 'high', YERLAN, -45],
  ['p3', 'Rewrite the delivery terms', 'medium', KAMILA, -43],
  ['p1', 'Show buses on the map', 'high', TIMUR, -39],
  ['p4', 'Build the appointment form', 'high', ALIYA, -38],
  ['p2', 'Store readings by hour and field', 'medium', DIAS, -37],
  ['p3', 'Add search by author', 'medium', ALIYA, -36],
  ['p5', 'Write the onboarding guide for new colleagues', 'low', KAMILA, -36],
  ['p1', 'Cache routes for offline use', 'medium', TIMUR, -32],
  ['p4', 'Send a code to confirm the phone number', 'high', ALIYA, -30],
  ['p2', 'Detect a station that stopped reporting', 'high', YERLAN, -29],
  ['p3', 'Design the product page', 'medium', ARUZHAN, -23],
  ['p1', 'Translate the interface into Kazakh', 'high', KAMILA, -22],
  ['p4', 'Let reception move an appointment', 'medium', ALIYA, -20],
  ['p2', 'Draw the field map', 'medium', DIAS, -19],
  ['p5', 'Replace shared passwords with personal accounts', 'high', TIMUR, -18],
  ['p3', 'Build the shopping basket', 'high', ALIYA, -15],
  ['p1', 'Measure battery use during a trip', 'medium', YERLAN, -13],
  ['p4', 'Check the booking form with a screen reader', 'medium', MADINA, -12],
  ['p2', 'Compare readings with manual samples', 'high', DIAS, -11],
  ['p1', 'Show the next three departures', 'high', TIMUR, -9],
  ['p3', 'Write descriptions for children’s books', 'low', KAMILA, -8],
  ['p4', 'Design the visit reminder', 'medium', ARUZHAN, -7],
  ['p2', 'Export readings to a spreadsheet', 'medium', DIAS, -6],
  ['p5', 'Update the server certificates', 'high', TIMUR, -5],
  ['p3', 'Shorten the checkout to two steps', 'high', ALIYA, -5],
  ['p1', 'Test the app on older phones', 'medium', MADINA, -2],
  ['p4', 'Show free time slots by doctor', 'high', ALIYA, -1],
  ['p2', 'Calibrate the second field station', 'medium', YERLAN, 0],
];

/** Project, title, status, priority, assignee, days until the due date. */
export const OPEN: Array<[string, string, Status, Priority, string, number]> = [
  ['p1', 'Fix the map freezing on older Android phones', 'review', 'high', TIMUR, -2],
  ['p2', 'Replace the battery at the north station', 'in_progress', 'high', YERLAN, -1],
  ['p5', 'Review who can access the servers', 'todo', 'high', MADINA, -4],
  ['p4', 'Send reminders one day before a visit', 'in_progress', 'high', ALIYA, 1],
  ['p3', 'Test payment with a declined card', 'review', 'high', MADINA, 2],
  ['p1', 'Design the saved stops screen', 'in_progress', 'medium', ARUZHAN, 2],
  ['p2', 'Load weather forecasts into the warehouse', 'in_progress', 'high', DIAS, 3],
  ['p4', 'Prepare the demo for the clinic director', 'todo', 'high', KAMILA, 3],
  ['p3', 'Update the delivery prices', 'review', 'medium', KAMILA, 4],
  ['p1', 'Add push notifications', 'todo', 'medium', TIMUR, 6],
  ['p5', 'Schedule the weekly status report', 'review', 'medium', DIAS, 5],
  ['p3', 'Design gift cards', 'in_progress', 'medium', ARUZHAN, 7],
  ['p2', 'Warn farmers about frost by SMS', 'todo', 'high', YERLAN, 8],
  ['p4', 'Print a visit summary', 'todo', 'medium', ALIYA, 9],
  ['p1', 'Write the store page for the first release', 'todo', 'medium', KAMILA, 10],
  ['p3', 'Recommend books by past orders', 'todo', 'medium', DIAS, 12],
  ['p1', 'Announce stops aloud', 'todo', 'low', ARUZHAN, 14],
  ['p4', 'Let patients cancel a visit online', 'todo', 'medium', ALIYA, 15],
  ['p2', 'Describe the data quality rules', 'todo', 'low', DIAS, 16],
  ['p5', 'Compare prices of cloud storage', 'todo', 'low', TIMUR, 20],
];

/** Text, hours ago, whether it has been read. */
export const NOTIFICATIONS: Array<[string, number, boolean]> = [
  ['Yerlan Bekov completed Calibrate the second field station', 2, false],
  ['Review who can access the servers is overdue', 7, false],
  ['Madina Kairatova asked for a review: Test payment with a declined card', 22, false],
  ['Aliya Nurlanova completed Show free time slots by doctor', 26, true],
  ['Demo for the clinic director moved to this week', 49, true],
  ['Weekly report is ready', 74, true],
];

/** Person, action, title, hours ago. */
export const ACTIVITY: Array<[string, string, string, number]> = [
  [YERLAN, 'completed', 'Calibrate the second field station', 2],
  [DIAS, 'started', 'Load weather forecasts into the warehouse', 4],
  [MADINA, 'sent to review', 'Test payment with a declined card', 22],
  [ALIYA, 'completed', 'Show free time slots by doctor', 26],
  [ARUZHAN, 'started', 'Design gift cards', 30],
];
