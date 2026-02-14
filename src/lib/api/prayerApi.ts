// Islamic API Integration
// API Documentation: https://islamicapi.com/docs

const API_KEY = process.env.NEXT_PUBLIC_PRAYER_API_KEY || "pk_live_DfzpKjgqXGvjvThGwGscKlQszMZJpSqK";

const BASE_URL = "https://islamicapi.com/api/v1";

// Prayer calculation methods
export const PRAYER_METHODS = {
  1: "University of Islamic Sciences, Karachi",
  2: "Islamic Society of North America (ISNA)",
  3: "Muslim World League",
  4: "Umm Al-Qura University, Makkah",
  5: "Egyptian General Authority of Survey",
  7: "Institute of Geophysics, Tehran",
  8: "Gulf Region",
  9: "Kuwait",
  10: "Qatar",
  11: "MUIS, Singapore",
  12: "UOIF, France",
  13: "Diyanet, Turkey",
  14: "Russia",
  15: "Moonsighting Committee Worldwide",
  16: "Dubai (experimental)",
  17: "JAKIM, Malaysia",
  18: "Tunisia",
  19: "Algeria",
  20: "KEMENAG, Indonesia",
  21: "Morocco",
  22: "Lisbon, Portugal",
  23: "Jordan",
  0: "Jafari / Shia Ithna-Ashari",
} as const;

export type PrayerMethod = keyof typeof PRAYER_METHODS;

// School of thought for Asr
export const SCHOOLS = {
  1: "Shafi",
  2: "Hanafi",
} as const;

export type School = keyof typeof SCHOOLS;

export interface PrayerTimesResponse {
  code: number;
  status: string;
  data: {
    times: {
      Fajr: string;
      Sunrise: string;
      Dhuhr: string;
      Asr: string;
      Sunset: string;
      Maghrib: string;
      Isha: string;
      Imsak: string;
      Midnight: string;
      Firstthird: string;
      Lastthird: string;
    };
    date: {
      readable: string;
      timestamp: string;
      hijri: {
        date: string;
        format: string;
        day: string;
        weekday: {
          en: string;
          ar: string;
        };
        month: {
          number: number;
          en: string;
          ar: string;
          days: number;
        };
        year: string;
        designation: {
          abbreviated: string;
          expanded: string;
        };
        holidays: string[];
        adjustedHolidays: string[];
        method: string;
      };
      gregorian: {
        date: string;
        format: string;
        day: string;
        weekday: {
          en: string;
        };
        month: {
          number: number;
          en: string;
        };
        year: string;
        designation: {
          abbreviated: string;
          expanded: string;
        };
      };
    };
    qibla: {
      direction: {
        degrees: number;
        from: string;
        clockwise: boolean;
      };
      distance: {
        value: number;
        unit: string;
      };
    };
    prohibited_times: {
      sunrise: {
        start: string;
        end: string;
      };
      noon: {
        start: string;
        end: string;
      };
      sunset: {
        start: string;
        end: string;
      };
    };
    timezone: {
      name: string;
      utc_offset: string;
      abbreviation: string;
    };
  };
}

export interface FastingDay {
  date: string;
  hijri: string;
  hijri_readable: string;
  time: {
    sahur: string;
    iftar: string;
    duration: string;
  };
}

export interface WhiteDays {
  status: string;
  days: {
    "13th": string;
    "14th": string;
    "15th": string;
  };
}

export interface FastingTimesResponse {
  code: number;
  status: string;
  range: string;
  data: {
    fasting: FastingDay[];
    white_days: WhiteDays;
  };
}

export interface NisabThresholds {
  gold: {
    weight: number;
    unit_price: number;
    nisab_amount: number;
  };
  silver: {
    weight: number;
    unit_price: number;
    nisab_amount: number;
  };
}

export interface ZakatNisabResponse {
  code: number;
  status: string;
  calculation_standard: string;
  currency: string;
  weight_unit: string;
  updated_at: string;
  data: {
    nisab_thresholds: NisabThresholds;
    zakat_rate: string;
    notes: string;
  };
}

export interface AsmaUlHusnaName {
  id: number;
  name: string;
  transliteration: string;
  meaning: string;
  description: string;
}

export interface AsmaUlHusnaResponse {
  total: number;
  names: AsmaUlHusnaName[];
}

// Fetch prayer times for a location
export async function getPrayerTimes(
  latitude: number,
  longitude: number,
  method: PrayerMethod = 3, // Muslim World League default
  school: School = 1 // Shafi default
): Promise<PrayerTimesResponse> {
  const response = await fetch(
    `${BASE_URL}/prayer-time/?lat=${latitude}&lon=${longitude}&method=${method}&school=${school}&api_key=${API_KEY}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Prayer API error: ${response.status}`);
  }

  return response.json();
}

// Fetch fasting times (Sahur and Iftar)
export async function getFastingTimes(
  latitude: number,
  longitude: number,
  method: PrayerMethod = 3,
  date?: string
): Promise<FastingTimesResponse> {
  let url = `${BASE_URL}/fasting/?lat=${latitude}&lon=${longitude}&api_key=${API_KEY}&method=${method}`;
  
  if (date) {
    url += `&date=${date}`;
  }
  
  const response = await fetch(
    url,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Fasting API error: ${response.status}`);
  }

  return response.json();
}

// Fetch Zakat Nisab values
export async function getZakatNisab(
  standard: 'classical' | 'common' = 'classical',
  currency: string = 'usd',
  unit: 'g' | 'oz' = 'g'
): Promise<ZakatNisabResponse> {
  const response = await fetch(
    `${BASE_URL}/zakat-nisab/?standard=${standard}&currency=${currency}&unit=${unit}&api_key=${API_KEY}`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Zakat API error: ${response.status}`);
  }

  return response.json();
}

// Fetch Asma ul Husna (99 Names of Allah)
export async function getAsmaUlHusna(): Promise<AsmaUlHusnaResponse> {
  const response = await fetch(
    `${BASE_URL}/asma-ul-husna`,
    {
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`Asma API error: ${response.status}`);
  }

  return response.json();
}

// Calculate current prayer based on time
export function getCurrentPrayer(times: PrayerTimesResponse['data']['times']): {
  current: string;
  next: string;
  remaining: string;
  remainingMinutes: number;
} {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  const prayerTimes = [
    { name: 'Fajr', time: times.Fajr },
    { name: 'Sunrise', time: times.Sunrise },
    { name: 'Dhuhr', time: times.Dhuhr },
    { name: 'Asr', time: times.Asr },
    { name: 'Maghrib', time: times.Maghrib },
    { name: 'Isha', time: times.Isha },
  ];

  let currentPrayer = 'Isha';
  let nextPrayer = 'Fajr';
  let remainingMinutes = 0;

  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  for (let i = 0; i < prayerTimes.length; i++) {
    const prayerMinutes = parseTime(prayerTimes[i].time);
    const nextPrayerMinutes = i < prayerTimes.length - 1 
      ? parseTime(prayerTimes[i + 1].time) 
      : parseTime(prayerTimes[0].time) + 24 * 60;

    if (currentMinutes >= prayerMinutes && currentMinutes < nextPrayerMinutes) {
      currentPrayer = prayerTimes[i].name;
      nextPrayer = i < prayerTimes.length - 1 ? prayerTimes[i + 1].name : prayerTimes[0].name;
      remainingMinutes = nextPrayerMinutes - currentMinutes;
      break;
    }
  }

  // Handle after Isha
  const ishaMinutes = parseTime(times.Isha);
  const fajrMinutes = parseTime(times.Fajr) + 24 * 60;
  if (currentMinutes >= ishaMinutes) {
    currentPrayer = 'Isha';
    nextPrayer = 'Fajr';
    remainingMinutes = fajrMinutes - currentMinutes;
  }

  const hours = Math.floor(remainingMinutes / 60);
  const mins = remainingMinutes % 60;
  const remaining = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  return { current: currentPrayer, next: nextPrayer, remaining, remainingMinutes };
}

// Format time from 24h to 12h format
export function formatTime12(timeStr: string): string {
  if (!timeStr) return '--:--';
  
  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// Check if current time is in prohibited prayer times
export function getProhibitedStatus(prohibitedTimes: PrayerTimesResponse['data']['prohibited_times']): {
  isProhibited: boolean;
  reason: string | null;
  endsIn: string | null;
} {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  
  const parseTime = (timeStr: string): number => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  };

  // Check sunrise prohibited time
  const sunriseStart = parseTime(prohibitedTimes.sunrise.start);
  const sunriseEnd = parseTime(prohibitedTimes.sunrise.end);
  if (currentMinutes >= sunriseStart && currentMinutes < sunriseEnd) {
    const remaining = sunriseEnd - currentMinutes;
    return { isProhibited: true, reason: 'Sunrise', endsIn: `${remaining}m` };
  }

  // Check noon prohibited time
  const noonStart = parseTime(prohibitedTimes.noon.start);
  const noonEnd = parseTime(prohibitedTimes.noon.end);
  if (currentMinutes >= noonStart && currentMinutes < noonEnd) {
    const remaining = noonEnd - currentMinutes;
    return { isProhibited: true, reason: 'Noon (Zenith)', endsIn: `${remaining}m` };
  }

  // Check sunset prohibited time
  const sunsetStart = parseTime(prohibitedTimes.sunset.start);
  const sunsetEnd = parseTime(prohibitedTimes.sunset.end);
  if (currentMinutes >= sunsetStart && currentMinutes < sunsetEnd) {
    const remaining = sunsetEnd - currentMinutes;
    return { isProhibited: true, reason: 'Sunset', endsIn: `${remaining}m` };
  }

  return { isProhibited: false, reason: null, endsIn: null };
}
