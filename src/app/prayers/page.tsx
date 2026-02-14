"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Bell,
  BellOff,
  MapPin,
  Clock,
  Sun,
  Moon,
  Sunrise,
  Sunset,
  CloudSun,
  RefreshCw,
  Volume2,
  VolumeX,
  Compass,
  AlertTriangle,
  Navigation,
  Calendar,
  MoonStar,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PrayerTime {
  name: string;
  nameAr: string;
  time: string;
  icon: React.ReactNode;
  isActive: boolean;
  passed: boolean;
}

interface Location {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

interface PrayerData {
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
        holidays: string[];
      };
      gregorian: {
        date: string;
        day: string;
        weekday: {
          en: string;
        };
        month: {
          number: number;
          en: string;
        };
        year: string;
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

// Default location (Mecca)
const DEFAULT_LOCATION: Location = {
  latitude: 21.4225,
  longitude: 39.8262,
  city: 'Mecca',
  country: 'Saudi Arabia',
};

// Format time from 24h to 12h format
function formatTime12(timeStr: string): string {
  if (!timeStr) return '--:--';
  
  const [hours, minutes] = timeStr.split(':').map(Number);
  const period = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
}

// Parse time string to minutes
function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

// Check if current time is in prohibited period
function getProhibitedStatus(prohibitedTimes: PrayerData['data']['prohibited_times']): {
  isProhibited: boolean;
  reason: string | null;
  endsIn: number | null;
} {
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  // Check sunrise
  const sunriseStart = parseTimeToMinutes(prohibitedTimes.sunrise.start);
  const sunriseEnd = parseTimeToMinutes(prohibitedTimes.sunrise.end);
  if (currentMinutes >= sunriseStart && currentMinutes < sunriseEnd) {
    return { isProhibited: true, reason: 'Sunrise', endsIn: sunriseEnd - currentMinutes };
  }

  // Check noon
  const noonStart = parseTimeToMinutes(prohibitedTimes.noon.start);
  const noonEnd = parseTimeToMinutes(prohibitedTimes.noon.end);
  if (currentMinutes >= noonStart && currentMinutes < noonEnd) {
    return { isProhibited: true, reason: 'Noon (Zenith)', endsIn: noonEnd - currentMinutes };
  }

  // Check sunset
  const sunsetStart = parseTimeToMinutes(prohibitedTimes.sunset.start);
  const sunsetEnd = parseTimeToMinutes(prohibitedTimes.sunset.end);
  if (currentMinutes >= sunsetStart && currentMinutes < sunsetEnd) {
    return { isProhibited: true, reason: 'Sunset', endsIn: sunsetEnd - currentMinutes };
  }

  return { isProhibited: false, reason: null, endsIn: null };
}

export default function PrayersPage() {
  const [prayerData, setPrayerData] = useState<PrayerData | null>(null);
  const [location, setLocation] = useState<Location>(DEFAULT_LOCATION);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [reminders, setReminders] = useState<Record<string, boolean>>({
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  });
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [locationLoading, setLocationLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState<string>("3");

  // Calculate prayer times with current status
  const prayerTimes = useMemo((): PrayerTime[] => {
    if (!prayerData?.data?.times) {
      // Default prayer times
      return [
        { name: "Fajr", nameAr: "الفجر", time: "5:30 AM", icon: <Sunrise className="h-6 w-6" />, isActive: false, passed: false },
        { name: "Sunrise", nameAr: "الشروق", time: "6:45 AM", icon: <Sun className="h-6 w-6" />, isActive: false, passed: false },
        { name: "Dhuhr", nameAr: "الظهر", time: "12:15 PM", icon: <CloudSun className="h-6 w-6" />, isActive: false, passed: false },
        { name: "Asr", nameAr: "العصر", time: "3:45 PM", icon: <Sun className="h-6 w-6" />, isActive: false, passed: false },
        { name: "Maghrib", nameAr: "المغرب", time: "6:30 PM", icon: <Sunset className="h-6 w-6" />, isActive: false, passed: false },
        { name: "Isha", nameAr: "العشاء", time: "7:45 PM", icon: <Moon className="h-6 w-6" />, isActive: false, passed: false },
      ];
    }
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const times = prayerData.data.times;

    const prayerList = [
      { name: "Fajr", nameAr: "الفجر", time: times.Fajr, icon: <Sunrise className="h-6 w-6" /> },
      { name: "Sunrise", nameAr: "الشروق", time: times.Sunrise, icon: <Sun className="h-6 w-6" /> },
      { name: "Dhuhr", nameAr: "الظهر", time: times.Dhuhr, icon: <CloudSun className="h-6 w-6" /> },
      { name: "Asr", nameAr: "العصر", time: times.Asr, icon: <Sun className="h-6 w-6" /> },
      { name: "Maghrib", nameAr: "المغرب", time: times.Maghrib, icon: <Sunset className="h-6 w-6" /> },
      { name: "Isha", nameAr: "العشاء", time: times.Isha, icon: <Moon className="h-6 w-6" /> },
    ];

    return prayerList.map((prayer, index) => {
      const prayerMinutes = parseTimeToMinutes(prayer.time);
      const nextPrayerMinutes = index < prayerList.length - 1 
        ? parseTimeToMinutes(prayerList[index + 1].time) 
        : parseTimeToMinutes(times.Fajr) + 24 * 60;

      const isActive = currentMinutes >= prayerMinutes && currentMinutes < nextPrayerMinutes;
      const passed = currentMinutes > prayerMinutes;

      return {
        ...prayer,
        time: formatTime12(prayer.time),
        isActive,
        passed,
      };
    });
  }, [prayerData, currentTime]);

  // Get prohibited prayer status
  const prohibitedStatus = useMemo(() => {
    if (!prayerData?.data?.prohibited_times) return { isProhibited: false, reason: null, endsIn: null };
    return getProhibitedStatus(prayerData.data.prohibited_times);
  }, [prayerData, currentTime]);

  const fetchPrayerTimes = useCallback(async (latitude: number, longitude: number) => {
    try {
      setError(null);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(
        `/api/prayers?lat=${latitude}&lon=${longitude}&method=${selectedMethod}`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) throw new Error('Failed to fetch');
      
      const data = await response.json();
      if (data.code === 200 && data.status === 'success') {
        setPrayerData(data);
      } else {
        throw new Error(data.message || 'API error');
      }
    } catch (err) {
      console.error("Error fetching prayer times:", err);
      setError("Unable to fetch prayer times. Using estimated times.");
    }
  }, [selectedMethod]);

  const requestLocation = useCallback(() => {
    setIsLoading(true);
    
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Fetch city name in background
          fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
            .then(res => res.json())
            .then(data => {
              setLocation({
                latitude,
                longitude,
                city: data.address?.city || data.address?.town || data.address?.village || 'Your Location',
                country: data.address?.country || '',
              });
            })
            .catch(() => {
              setLocation({ latitude, longitude, city: 'Your Location', country: '' });
            });
          
          await fetchPrayerTimes(latitude, longitude);
          setIsLoading(false);
          setLocationLoading(false);
        },
        () => {
          // Location denied - use defaults
          fetchPrayerTimes(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
          setIsLoading(false);
          setLocationLoading(false);
          setError("Location access denied. Showing Mecca times.");
        },
        { timeout: 10000 }
      );
    } else {
      fetchPrayerTimes(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude);
      setIsLoading(false);
      setLocationLoading(false);
    }
  }, [fetchPrayerTimes]);

  const toggleReminder = async (prayerName: string) => {
    const newValue = !reminders[prayerName];
    setReminders(prev => ({ ...prev, [prayerName]: newValue }));
    localStorage.setItem('prayer-reminders', JSON.stringify({ ...reminders, [prayerName]: newValue }));

    if (newValue && notificationPermission !== 'granted') {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        setNotificationPermission(permission);
      }
    }
  };

  // Initial load
  useEffect(() => {
    // Load saved settings
    const savedReminders = localStorage.getItem('prayer-reminders');
    if (savedReminders) setReminders(JSON.parse(savedReminders));
    
    const savedSound = localStorage.getItem('reminder-sound');
    if (savedSound !== null) setSoundEnabled(savedSound === 'true');
    
    const savedMethod = localStorage.getItem('prayer-method');
    if (savedMethod) setSelectedMethod(savedMethod);
    
    if ('Notification' in window) {
      setNotificationPermission(Notification.permission);
    }

    requestLocation();
  }, [requestLocation]);

  // Update time every second
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <Clock className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">Prayer Times</h1>
          <p className="text-gray-600">Accurate prayer times with Qibla direction & prohibited times</p>
        </div>

        {/* Prohibited Prayer Times Warning */}
        <AnimatePresence>
          {prohibitedStatus.isProhibited && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="mb-6 bg-amber-50 border-amber-300">
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="h-6 w-6 text-amber-600" />
                    <div>
                      <div className="font-semibold text-amber-800">
                        Prayer Prohibited - {prohibitedStatus.reason}
                      </div>
                      <div className="text-sm text-amber-700">
                        It&apos;s makruh (disliked) to pray during this time. 
                        {prohibitedStatus.endsIn && ` Ends in ${prohibitedStatus.endsIn} minutes.`}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Current Time, Location & Hijri Date */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <div className="text-2xl font-bold text-primary">{formatTime(currentTime)}</div>
                <div className="text-sm text-gray-600">{currentTime.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}</div>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="h-4 w-4" />
                <div className="text-right">
                  <div className="font-medium">{location.city}</div>
                  {location.country && <div className="text-xs">{location.country}</div>}
                </div>
              </div>
            </div>
            
            {/* Hijri Date */}
            {prayerData?.data?.date?.hijri && (
              <div className="mt-3 pt-3 border-t flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-gray-600">
                  <MoonStar className="h-4 w-4" />
                  <span className="text-sm">Hijri Date</span>
                </div>
                <div className="text-right">
                  <span className="font-medium">
                    {prayerData.data.date.hijri.day} {prayerData.data.date.hijri.month.en} {prayerData.data.date.hijri.year}
                  </span>
                  <span className="text-sm text-gray-500 ml-2 font-arabic" dir="rtl">
                    ({prayerData.data.date.hijri.month.ar})
                  </span>
                </div>
              </div>
            )}

            {/* Timezone */}
            {prayerData?.data?.timezone && (
              <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  <span>Timezone</span>
                </div>
                <span>{prayerData.data.timezone.name} ({prayerData.data.timezone.abbreviation}, UTC{prayerData.data.timezone.utc_offset})</span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Qibla Direction Card */}
        {prayerData?.data?.qibla && (
          <Card className="mb-6 bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Compass className="h-6 w-6 text-emerald-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-emerald-800">Qibla Direction</div>
                    <div className="text-sm text-emerald-600">Facing the Kaaba in Mecca</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-emerald-700">
                    {Math.round(prayerData.data.qibla.direction.degrees)}°
                  </div>
                  <div className="text-xs text-emerald-600">from North (clockwise)</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-emerald-200 flex items-center justify-between text-sm">
                <div className="flex items-center gap-1 text-emerald-600">
                  <Navigation className="h-4 w-4" />
                  <span>Distance to Mecca</span>
                </div>
                <span className="font-medium text-emerald-700">
                  {prayerData.data.qibla.distance.value.toLocaleString()} {prayerData.data.qibla.distance.unit}
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Error Message */}
        {error && (
          <Card className="mb-6 bg-amber-50 border-amber-200">
            <CardContent className="p-3">
              <p className="text-sm text-amber-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Reminder Settings */}
        <Card className="mb-6 bg-gradient-to-r from-primary/5 to-primary/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                {notificationPermission === 'granted' ? (
                  <Bell className="h-5 w-5 text-primary" />
                ) : (
                  <BellOff className="h-5 w-5 text-gray-400" />
                )}
                <div>
                  <div className="font-medium">Prayer Reminders</div>
                  <div className="text-xs text-gray-500">
                    {notificationPermission === 'granted' ? 'Notifications enabled' : 'Tap to enable'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  {soundEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4 text-gray-400" />}
                  <Switch
                    checked={soundEnabled}
                    onCheckedChange={(checked) => {
                      setSoundEnabled(checked);
                      localStorage.setItem('reminder-sound', String(checked));
                    }}
                  />
                </div>
                <Switch
                  checked={Object.values(reminders).some(v => v)}
                  onCheckedChange={(enabled) => {
                    const newReminders = Object.keys(reminders).reduce((acc, key) => {
                      acc[key] = enabled;
                      return acc;
                    }, {} as Record<string, boolean>);
                    setReminders(newReminders);
                    localStorage.setItem('prayer-reminders', JSON.stringify(newReminders));
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Times Card */}
        {prayerData?.data?.times && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="text-sm font-medium text-gray-600 mb-3">Additional Times</div>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-lg font-bold text-primary">{formatTime12(prayerData.data.times.Imsak)}</div>
                  <div className="text-xs text-gray-500">Imsak (Stop Eating)</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-primary">{formatTime12(prayerData.data.times.Midnight)}</div>
                  <div className="text-xs text-gray-500">Midnight</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-primary">{formatTime12(prayerData.data.times.Lastthird)}</div>
                  <div className="text-xs text-gray-500">Last Third (Tahajjud)</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Prayer Times List */}
        <div className="space-y-3">
          <AnimatePresence>
            {prayerTimes.map((prayer, index) => (
              <motion.div
                key={prayer.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card
                  className={`transition-all ${
                    prayer.isActive
                      ? 'border-primary border-2 shadow-lg bg-primary/5'
                      : prayer.passed
                      ? 'opacity-60'
                      : ''
                  }`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            prayer.isActive
                              ? 'bg-primary text-white'
                              : prayer.passed
                              ? 'bg-gray-100 text-gray-400'
                              : 'bg-primary/10 text-primary'
                          }`}
                        >
                          {prayer.icon}
                        </div>
                        <div>
                          <div className="font-semibold text-lg flex items-center gap-2">
                            {prayer.name}
                            {prayer.isActive && (
                              <Badge className="bg-primary animate-pulse">Current</Badge>
                            )}
                          </div>
                          <div className="text-sm text-gray-500 font-arabic" dir="rtl">
                            {prayer.nameAr}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <div className="text-xl font-bold">{prayer.time}</div>
                          {prayer.name !== 'Sunrise' && (
                            <div className="flex items-center gap-1 justify-end">
                              <Label className="text-xs text-gray-500 cursor-pointer">Reminder</Label>
                              <Switch
                                checked={reminders[prayer.name.toLowerCase()] || false}
                                onCheckedChange={() => toggleReminder(prayer.name.toLowerCase())}
                                disabled={notificationPermission !== 'granted'}
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Prohibited Times Info */}
        {prayerData?.data?.prohibited_times && (
          <Card className="mt-6 bg-slate-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span className="text-sm font-medium text-gray-700">Prohibited Prayer Times</span>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center text-sm">
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium">{formatTime12(prayerData.data.prohibited_times.sunrise.start)} - {formatTime12(prayerData.data.prohibited_times.sunrise.end)}</div>
                  <div className="text-xs text-gray-500">Sunrise</div>
                </div>
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium">{formatTime12(prayerData.data.prohibited_times.noon.start)} - {formatTime12(prayerData.data.prohibited_times.noon.end)}</div>
                  <div className="text-xs text-gray-500">Noon (Zenith)</div>
                </div>
                <div className="bg-white p-2 rounded border">
                  <div className="font-medium">{formatTime12(prayerData.data.prohibited_times.sunset.start)} - {formatTime12(prayerData.data.prohibited_times.sunset.end)}</div>
                  <div className="text-xs text-gray-500">Sunset</div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Button variant="outline" className="w-full mt-6" onClick={requestLocation} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Location
        </Button>

        {/* Info Card */}
        <Card className="mt-8 bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <p className="text-sm text-blue-800">
              <strong>Prayer Times Source:</strong> Times are fetched from IslamicAPI.com using the Muslim World League calculation method. 
              Times include Hijri dates, Qibla direction, and prohibited prayer times for comprehensive guidance.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
