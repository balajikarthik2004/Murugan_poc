export const HOSUR_TIME_ZONE = 'Asia/Kolkata';
export const MUHURTHAM_SOURCE = 'https://zingastro.com/muhurat/marriage/hosur';

// Selected Hosur marriage windows published by ZingAstro, checked 2 December 2026.
// Times are local to Hosur. These are reference windows, not venue availability.
export const MUHURTHAM_DAYS: Record<string, ReadonlyArray<readonly [string, string]>> = {
  '2026-12-03': [['06:25', '07:51'], ['11:45', '12:31']],
  '2026-12-04': [['07:51', '09:17'], ['11:45', '12:31']],
  '2027-01-15': [['08:10', '09:36'], ['12:05', '12:50']],
  '2027-01-20': [['06:44', '08:11'], ['12:06', '12:52']],
  '2027-01-27': [['06:45', '08:11'], ['12:08', '12:54']],
  '2027-02-03': [['06:44', '08:11'], ['12:09', '12:55']],
  '2027-02-11': [['06:42', '08:10'], ['12:09', '12:56']],
  '2027-02-26': [['08:05', '09:33'], ['12:08', '12:55']],
  '2027-03-04': [['06:33', '08:02'], ['12:06', '12:54']],
  '2027-03-10': [['06:29', '07:59'], ['12:05', '12:53']],
  '2027-03-11': [['06:28', '07:58'], ['12:04', '12:52']],
  '2027-03-15': [['06:26', '07:56'], ['12:03', '12:51']],
};

const dayKeys = Object.keys(MUHURTHAM_DAYS);
export const MUHURTHAM_MONTHS = [...new Set(dayKeys.map(day => day.slice(0, 7)))];

export function hosurDateTime(day: string, time = '00:00') {
  return new Date(`${day}T${time}:00+05:30`);
}

