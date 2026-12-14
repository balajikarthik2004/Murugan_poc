/** Realistic Tamil name pools for mock devotees, donors, staff and priests. */

export const MALE_FIRST_NAMES = [
  'Murugan', 'Karthikeyan', 'Senthil', 'Velmurugan', 'Arulmozhi', 'Saravanan',
  'Subramani', 'Anbarasu', 'Dhanasekar', 'Ezhilarasan', 'Gunasekaran', 'Hariharan',
  'Ilango', 'Jeyakumar', 'Kumaravel', 'Lakshmanan', 'Manikandan', 'Nandakumar',
  'Palanisamy', 'Ramalingam', 'Sivakumar', 'Thirumurugan', 'Udhayakumar', 'Vairamuthu',
  'Arjun', 'Balamurugan', 'Chandrasekar', 'Devanathan', 'Elangovan', 'Ganeshan',
  'Kannan', 'Mohanraj', 'Natarajan', 'Prabhakaran', 'Rajendran', 'Sundaram',
  'Thangavel', 'Vijayakumar', 'Yuvaraj', 'Ashwin', 'Bharath', 'Dinesh',
  'Gokul', 'Hemanth', 'Jagadeesan', 'Kathiresan', 'Logeswaran', 'Muthukumar',
];

export const FEMALE_FIRST_NAMES = [
  'Valarmathi', 'Kavitha', 'Lakshmi', 'Meenakshi', 'Nandhini', 'Priya',
  'Rajeswari', 'Saraswathi', 'Thenmozhi', 'Uma', 'Vasanthi', 'Yamuna',
  'Anitha', 'Bhuvaneswari', 'Chitra', 'Devi', 'Eswari', 'Gomathi',
  'Hemalatha', 'Indhumathi', 'Jayanthi', 'Kalaivani', 'Malathi', 'Nirmala',
  'Parvathi', 'Revathi', 'Shanthi', 'Tamilselvi', 'Vijayalakshmi', 'Amudha',
  'Deepa', 'Geetha', 'Janaki', 'Kamala', 'Mythili', 'Padmavathi',
  'Radhika', 'Sumathi', 'Vanitha', 'Abirami', 'Dharani', 'Keerthana',
  'Nithya', 'Pavithra', 'Sangeetha', 'Swathi', 'Vaishnavi', 'Yazhini',
];

export const SURNAME_INITIALS = [
  'R', 'S', 'K', 'M', 'P', 'V', 'A', 'N', 'T', 'G', 'D', 'B', 'C', 'J', 'L',
];

export const CITIES = [
  'Hosur', 'Hosur', 'Hosur', 'Hosur', 'Bangalore', 'Bangalore', 'Bangalore',
  'Krishnagiri', 'Dharmapuri', 'Salem', 'Chennai', 'Coimbatore', 'Vellore',
  'Electronic City', 'Attibele', 'Anekal', 'Denkanikottai', 'Bagalur',
];

export const AREAS = [
  'Thillai Nagar', 'Brindavan Nagar', 'TNHB Phase 7', 'Bagalur Road',
  'Sipcot', 'Mathigiri', 'Shanthi Nagar', 'Rayakottai Road', 'Zuzuvadi',
];

export const PRIESTS = [
  'Sivasri Ganesan Gurukkal',
  'Sivasri Muthukumaran Gurukkal',
  'Sivasri Velayutham Gurukkal',
  'Sivasri Arunachalam Gurukkal',
  'Sivasri Thirumalai Gurukkal',
  'Sivasri Balasubramanian Gurukkal',
];

export const RESPONSE_TEAMS = [
  'Security Team A',
  'Security Team B',
  'Medical Unit',
  'Volunteer Squad 1',
  'Volunteer Squad 2',
  'Fire Safety Unit',
];

export const DEPARTMENTS = [
  'Security',
  'Crowd Control',
  'Accounts',
  'Poojas & Rituals',
  'Annadanam',
  'Maintenance',
  'Visitor Services',
  'IT & CCTV',
];

export const GOTHRAMS = [
  'Bharadwaja', 'Kashyapa', 'Vasishta', 'Atri', 'Gautama', 'Jamadagni',
  'Vishwamitra', 'Agastya', 'Kaundinya', 'Srivatsa', 'Harita', 'Sandilya',
];

export const ANNADANAM_MENU = [
  ['Sambar Sadam', 'Rasam Sadam', 'Curd Rice', 'Appalam', 'Vadai'],
  ['Puliyodarai', 'Thayir Sadam', 'Kootu', 'Payasam'],
  ['Ven Pongal', 'Sambar', 'Chutney', 'Kesari'],
  ['Lemon Rice', 'Rasam Sadam', 'Poriyal', 'Curd Rice', 'Payasam'],
  ['Coconut Rice', 'Sambar Sadam', 'Aviyal', 'Appalam'],
];

export function fullName(first: string, initial: string): string {
  return `${initial}. ${first}`;
}

/** Generates a plausible Indian mobile number. */
export function phoneNumber(rng: () => number): string {
  const prefix = ['98', '94', '97', '99', '63', '73', '88', '90'][
    Math.floor(rng() * 8)
  ];
  let rest = '';
  for (let i = 0; i < 8; i += 1) rest += Math.floor(rng() * 10);
  return `+91 ${prefix}${rest.slice(0, 3)} ${rest.slice(3)}`;
}

/** Generates a plausible Tamil Nadu / Karnataka vehicle registration. */
export function vehicleNumber(rng: () => number): string {
  const state = ['TN', 'KA'][Math.floor(rng() * 2)];
  const district = String(Math.floor(rng() * 70) + 1).padStart(2, '0');
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const series =
    letters[Math.floor(rng() * letters.length)] +
    letters[Math.floor(rng() * letters.length)];
  const digits = String(Math.floor(rng() * 9000) + 1000);
  return `${state} ${district} ${series} ${digits}`;
}
