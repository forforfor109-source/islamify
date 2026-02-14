"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Bell,
  BellOff,
  MapPin,
  Moon,
  Sun,
  Clock,
  Utensils,
  Coffee,
  Calendar,
  Volume2,
  VolumeX,
  RefreshCw,
  AlertCircle,
  MoonStar,
  Sunrise,
  Sunset,
  Star,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface FastingDay {
  date: string;
  hijri: string;
  hijri_readable: string;
  time: {
    sahur: string;
    iftar: string;
    duration: string;
  };
}

interface WhiteDays {
  status: string;
  days: {
    "13th": string;
    "14th": string;
    "15th": string;
  };
}

interface FastingData {
  code: number;
  status: string;
  range: string;
  data: {
    fasting: FastingDay[];
    white_days: WhiteDays;
  };
}

interface Location {
  latitude: number;
  longitude: number;
  city: string;
  country: string;
}

// Default location (Mecca)
const DEFAULT_LOCATION: Location = {
  latitude: 21.4225,
  longitude: 39.8262,
  city: 'Mecca',
  country: 'Saudi Arabia',
};

// Format time from AM/PM format
function formatDisplayTime(timeStr: string): string {
  if (!timeStr) return '--:--';
  // API returns format like "4:04 AM" or "6:53 PM"
  return timeStr;
}

// Parse AM/PM time to minutes
function parseTimeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  
  // Handle format like "4:04 AM" or "6:53 PM"
  const match = timeStr.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) {
    // Try 24h format as fallback
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
  }
  
  let hours = parseInt(match[1]);
  const minutes = parseInt(match[2]);
  const period = match[3].toUpperCase();
  
  if (period === 'PM' && hours !== 12) {
    hours += 12;
  } else if (period === 'AM' && hours === 12) {
    hours = 0;
  }
  
  return hours * 60 + minutes;
}

// Calculate Ramadan dates for current year
function getRamadanDates() {
  const now = new Date();
  const year = now.getFullYear();

  // Approximate Ramadan dates (adjust based on moon sighting)
  let ramadanStart = new Date(year, 2, 1);
  let ramadanEnd = new Date(year, 2, 30);

  if (now > ramadanEnd) {
    ramadanStart = new Date(year + 1, 2, 1);
    ramadanEnd = new Date(year + 1, 2, 30);
  }

  let currentDay = 0;
  let isRamadan = false;
  if (now >= ramadanStart && now <= ramadanEnd) {
    currentDay = Math.floor((now.getTime() - ramadanStart.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    isRamadan = true;
  }

  return {
    start: ramadanStart,
    end: ramadanEnd,
    current: currentDay,
    total: 29,
    isRamadan,
  };
}

// Check if date is today
function isToday(dateStr: string): boolean {
  const today = new Date().toISOString().split('T')[0];
  return dateStr === today;
}

// Format date for display
function formatDateShort(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export default function RamadanPage() {
  const [fastingData, setFastingData] = useState<FastingData | null>(null);
  const [location, setLocation] = useState<Location>(DEFAULT_LOCATION);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [seharReminder, setSeharReminder] = useState(true);
  const [iftarReminder, setIftarReminder] = useState(true);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'today' | 'month'>('today');

  const ramadanInfo = useMemo(() => getRamadanDates(), []);

  // Get today's fasting data
  const todayFasting = useMemo(() => {
    if (!fastingData?.data?.fasting) return null;
    
    if (fastingData.range === 'day') {
      return fastingData.data.fasting[0];
    }
    
    // Find today in monthly data
    const today = new Date().toISOString().split('T')[0];
    return fastingData.data.fasting.find(f => f.date === today) || fastingData.data.fasting[0];
  }, [fastingData]);

  // Calculate fasting status
  const fastingStatus = useMemo(() => {
    if (!todayFasting?.time) return { isFasting: false, timeRemaining: null as string | null, progress: 0, isBeforeFajr: false, isAfterIftar: false };
    
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    
    const fajrMinutes = parseTimeToMinutes(todayFasting.time.sahur);
    const iftarMinutes = parseTimeToMinutes(todayFasting.time.iftar);
    
    // Fasting is from after Sahur to Iftar
    const isFasting = currentMinutes >= fajrMinutes && currentMinutes < iftarMinutes;
    const isBeforeFajr = currentMinutes < fajrMinutes;
    const isAfterIftar = currentMinutes >= iftarMinutes;
    
    let timeRemaining: string | null = null;
    let progress = 0;
    
    if (isFasting) {
      const remainingMinutes = iftarMinutes - currentMinutes;
      const hours = Math.floor(remainingMinutes / 60);
      const mins = remainingMinutes % 60;
      timeRemaining = `${hours}h ${mins}m until Iftar`;
      
      // Calculate progress
      const totalFastMinutes = iftarMinutes - fajrMinutes;
      const elapsedMinutes = currentMinutes - fajrMinutes;
      progress = Math.round((elapsedMinutes / totalFastMinutes) * 100);
    } else if (isBeforeFajr) {
      // Before Fajr - time until fast starts
      const remainingMinutes = fajrMinutes - currentMinutes;
      const hours = Math.floor(remainingMinutes / 60);
      const mins = remainingMinutes % 60;
      timeRemaining = `${hours}h ${mins}m until Sahur ends`;
    } else {
      // After Iftar - time until next fast
      const remainingMinutes = (24 * 60 - currentMinutes) + fajrMinutes;
      const hours = Math.floor(remainingMinutes / 60);
      const mins = remainingMinutes % 60;
      timeRemaining = `${hours}h ${mins}m until next Sahur`;
    }
    
    return { isFasting, timeRemaining, progress, isBeforeFajr, isAfterIftar };
  }, [todayFasting, currentTime]);

  const fetchFastingTimes = useCallback(async (latitude: number, longitude: number, mode: 'today' | 'month' = 'today') => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      let dateParam = '';
      if (mode === 'month') {
        // Get current month in YYYY-MM format
        const now = new Date();
        dateParam = `&date=${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      }

      const response = await fetch(
        `/api/fasting?lat=${latitude}&lon=${longitude}${dateParam}`,
        { signal: controller.signal }
      );
      
      clearTimeout(timeoutId);
      
      if (!response.ok) throw new Error('Failed to fetch');
      
      const data = await response.json();
      if (data.code === 200 && data.status === 'success') {
        setFastingData(data);
      } else {
        throw new Error(data.message || 'API error');
      }
    } catch (err) {
      console.error("Error fetching fasting times:", err);
      setError("Using estimated times. Check with your local mosque.");
      
      // Fallback data
      setFastingData({
        code: 200,
        status: 'success',
        range: 'day',
        data: {
          fasting: [{
            date: new Date().toISOString().split('T')[0],
            hijri: '1-9-1446',
            hijri_readable: '1 Ramadan 1446 AH',
            time: {
              sahur: '4:30 AM',
              iftar: '6:30 PM',
              duration: '14 hours 0 minutes',
            }
          }],
          white_days: {
            status: 'this_month',
            days: {
              "13th": '2025-01-13',
              "14th": '2025-01-14',
              "15th": '2025-01-15',
            }
          }
        }
      });
    }
  }, []);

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
          
          await fetchFastingTimes(latitude, longitude, viewMode);
          setIsLoading(false);
        },
        () => {
          fetchFastingTimes(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude, viewMode);
          setIsLoading(false);
          setError("Location denied. Showing Mecca times.");
        },
        { timeout: 10000 }
      );
    } else {
      fetchFastingTimes(DEFAULT_LOCATION.latitude, DEFAULT_LOCATION.longitude, viewMode);
      setIsLoading(false);
    }
  }, [fetchFastingTimes, viewMode]);

  // Initial load
  useEffect(() => {
    const savedSehar = localStorage.getItem('sehar-reminder');
    const savedIftar = localStorage.getItem('iftar-reminder');
    if (savedSehar !== null) setSeharReminder(savedSehar === 'true');
    if (savedIftar !== null) setIftarReminder(savedIftar === 'true');

    const savedSound = localStorage.getItem('ramadan-sound');
    if (savedSound !== null) setSoundEnabled(savedSound === 'true');
    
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

  // Re-fetch when view mode changes
  useEffect(() => {
    if (location.latitude && location.longitude) {
      fetchFastingTimes(location.latitude, location.longitude, viewMode);
    }
  }, [viewMode, location.latitude, location.longitude, fetchFastingTimes]);

  const toggleSeharReminder = async (enabled: boolean) => {
    setSeharReminder(enabled);
    localStorage.setItem('sehar-reminder', String(enabled));
    if (enabled && notificationPermission !== 'granted' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const toggleIftarReminder = async (enabled: boolean) => {
    setIftarReminder(enabled);
    localStorage.setItem('iftar-reminder', String(enabled));
    if (enabled && notificationPermission !== 'granted' && 'Notification' in window) {
      const permission = await Notification.requestPermission();
      setNotificationPermission(permission);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const progressPercent = ramadanInfo.current > 0 ? (ramadanInfo.current / ramadanInfo.total) * 100 : 0;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-100 mb-4">
            <Moon className="h-8 w-8 text-amber-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">Fasting Times</h1>
          <p className="text-gray-600">Sahur & Iftar times with voluntary fasting days</p>
        </div>

        {/* Ramadan Progress */}
        {ramadanInfo.isRamadan && (
          <Card className="mb-6 bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-amber-600" />
                  <span className="font-medium">Day {ramadanInfo.current} of {ramadanInfo.total}</span>
                </div>
                <Badge className="bg-amber-500">Ramadan Mubarak!</Badge>
              </div>
              <Progress value={progressPercent} className="h-2 bg-amber-100" />
            </CardContent>
          </Card>
        )}

        {/* View Mode Toggle */}
        <Card className="mb-6">
          <CardContent className="p-2">
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'today' ? 'default' : 'ghost'}
                className="flex-1"
                onClick={() => setViewMode('today')}
              >
                <Sun className="h-4 w-4 mr-2" />
                Today
              </Button>
              <Button
                variant={viewMode === 'month' ? 'default' : 'ghost'}
                className="flex-1"
                onClick={() => setViewMode('month')}
              >
                <Calendar className="h-4 w-4 mr-2" />
                This Month
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Hijri Date Card */}
        {todayFasting?.hijri_readable && (
          <Card className="mb-6 bg-gradient-to-r from-purple-50 to-indigo-50 border-purple-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <MoonStar className="h-5 w-5 text-purple-600" />
                  <span className="font-medium text-purple-800">Hijri Date</span>
                </div>
                <span className="font-semibold text-purple-700">{todayFasting.hijri_readable}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Current Fasting Status */}
        <Card className={`mb-6 ${fastingStatus.isFasting ? 'bg-green-50 border-green-200' : fastingStatus.isAfterIftar ? 'bg-blue-50 border-blue-200' : 'bg-indigo-50 border-indigo-200'}`}>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {fastingStatus.isFasting ? (
                  <Moon className="h-8 w-8 text-green-600" />
                ) : fastingStatus.isAfterIftar ? (
                  <Star className="h-8 w-8 text-blue-600" />
                ) : (
                  <Sun className="h-8 w-8 text-indigo-600" />
                )}
                <div>
                  <div className="font-semibold text-lg">
                    {fastingStatus.isFasting ? 'Currently Fasting' : fastingStatus.isAfterIftar ? 'After Iftar' : 'Before Sahur'}
                  </div>
                  <div className="text-sm text-gray-600">{formatTime(currentTime)} • {formatDate(currentTime)}</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-500">{location.city}</div>
              </div>
            </div>
            
            {/* Fasting Progress Bar */}
            {fastingStatus.isFasting && (
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-green-600">Fast Progress</span>
                  <span className="font-medium">{fastingStatus.progress}%</span>
                </div>
                <Progress value={fastingStatus.progress} className="h-2 bg-green-100" />
                {fastingStatus.timeRemaining && (
                  <div className="text-center mt-2 text-sm text-gray-600">
                    <Clock className="h-4 w-4 inline mr-1" />
                    {fastingStatus.timeRemaining}
                  </div>
                )}
              </div>
            )}
            
            {!fastingStatus.isFasting && fastingStatus.timeRemaining && (
              <div className="mt-2 text-sm text-gray-600 text-center">
                <Clock className="h-4 w-4 inline mr-1" />
                {fastingStatus.timeRemaining}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <Card className="mb-6 bg-amber-50 border-amber-200">
            <CardContent className="p-3">
              <p className="text-sm text-amber-700">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Fasting Duration */}
        {todayFasting?.time?.duration && (
          <Card className="mb-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-5 w-5 text-green-600" />
                  <span className="font-medium">Fasting Duration</span>
                </div>
                <span className="text-lg font-bold text-green-700">{todayFasting.time.duration}</span>
              </div>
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
                  <div className="font-medium">Fasting Reminders</div>
                  <div className="text-xs text-gray-500">
                    {notificationPermission === 'granted' ? 'Notifications enabled' : 'Tap to enable'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {soundEnabled ? <Volume2 className="h-4 w-4 text-primary" /> : <VolumeX className="h-4 w-4 text-gray-400" />}
                <Switch
                  checked={soundEnabled}
                  onCheckedChange={(checked) => {
                    setSoundEnabled(checked);
                    localStorage.setItem('ramadan-sound', String(checked));
                  }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today View - Sahur & Iftar Cards */}
        {viewMode === 'today' && (
          <>
            {/* Sehar Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="mb-4 border-l-4 border-l-indigo-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                        <Coffee className="h-6 w-6 text-indigo-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-lg">Sahur (Suhoor)</div>
                        <div className="text-sm text-gray-500">Pre-dawn meal • السحور</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mb-1">End Time</div>
                      <div className="text-2xl font-bold text-indigo-600">
                        {isLoading ? '--:--' : formatDisplayTime(todayFasting?.time?.sahur || '4:30 AM')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t">
                    <Label className="text-sm text-gray-600">Reminder</Label>
                    <Switch
                      checked={seharReminder}
                      onCheckedChange={toggleSeharReminder}
                      disabled={notificationPermission !== 'granted'}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Iftar Card */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="mb-4 border-l-4 border-l-orange-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                        <Utensils className="h-6 w-6 text-orange-600" />
                      </div>
                      <div>
                        <div className="font-semibold text-lg">Iftar</div>
                        <div className="text-sm text-gray-500">Breaking fast • الإفطار</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-500 mb-1">Maghrib</div>
                      <div className="text-2xl font-bold text-orange-600">
                        {isLoading ? '--:--' : formatDisplayTime(todayFasting?.time?.iftar || '6:30 PM')}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t">
                    <Label className="text-sm text-gray-600">Reminder</Label>
                    <Switch
                      checked={iftarReminder}
                      onCheckedChange={toggleIftarReminder}
                      disabled={notificationPermission !== 'granted'}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </>
        )}

        {/* Month View - Calendar */}
        {viewMode === 'month' && fastingData?.data?.fasting && (
          <Card className="mb-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Fasting Times This Month
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {fastingData.data.fasting.map((day, index) => (
                  <motion.div
                    key={day.date}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.02 }}
                    className={`p-3 rounded-lg border ${
                      isToday(day.date) 
                        ? 'bg-primary/10 border-primary' 
                        : 'bg-gray-50 border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium flex items-center gap-2">
                          {formatDateShort(day.date)}
                          {isToday(day.date) && (
                            <Badge className="bg-primary text-xs">Today</Badge>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">{day.hijri_readable}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="text-indigo-600 font-medium">{day.time.sahur}</span>
                            <span className="text-gray-400 mx-2">→</span>
                            <span className="text-orange-600 font-medium">{day.time.iftar}</span>
                          </div>
                        </div>
                        <div className="text-xs text-gray-500">{day.time.duration}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* White Days (Ayam al-Beed) */}
        {fastingData?.data?.white_days && (
          <Card className="mb-6 bg-gradient-to-r from-slate-50 to-gray-50 border-slate-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-3">
                <Moon className="h-5 w-5 text-slate-600" />
                <span className="font-medium text-slate-800">White Days (Ayam al-Beed)</span>
                {fastingData.data.white_days.status === 'this_month' ? (
                  <Badge className="bg-slate-600">This Month</Badge>
                ) : (
                  <Badge variant="outline" className="text-slate-600">Next Month</Badge>
                )}
              </div>
              <p className="text-xs text-slate-600 mb-3">
                The Prophet ﷺ recommended fasting on the 13th, 14th, and 15th of each lunar month.
              </p>
              <div className="grid grid-cols-3 gap-2">
                {Object.entries(fastingData.data.white_days.days).map(([day, date]) => (
                  <div key={day} className="text-center p-2 bg-white rounded border">
                    <div className="text-xs text-gray-500">{day}</div>
                    <div className="font-medium text-sm">{formatDateShort(date)}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Button variant="outline" className="w-full mt-4" onClick={requestLocation} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh Location & Times
        </Button>

        {/* Info Card */}
        <Card className="mt-8 bg-amber-50 border-amber-200">
          <CardContent className="p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-800">
              <strong>Accurate Times:</strong> Times are fetched from IslamicAPI.com using the Muslim World League calculation method. 
              Sahur end time marks when to stop eating before Fajr. Iftar is at Maghrib (sunset).
            </div>
          </CardContent>
        </Card>

        {/* Dua Card */}
        <Card className="mt-4 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Moon className="h-5 w-5 text-green-600" />
              Fasting Duas
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1">Sehar Intention (Niyyah):</div>
              <div className="text-right font-arabic text-lg leading-loose text-green-800" dir="rtl">
                وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ
              </div>
              <div className="text-sm text-gray-600 mt-1 italic">
                "I intend to fast tomorrow in the month of Ramadan"
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-gray-700 mb-1">Iftar Dua:</div>
              <div className="text-right font-arabic text-lg leading-loose text-green-800" dir="rtl">
                اللَّهُمَّ اِنِّى لَكَ صُمْتُ وَبِكَ امنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلَى رِزْقِكَ افْطَرْتُ
              </div>
              <div className="text-sm text-gray-600 mt-1 italic">
                "O Allah, I fasted for You and I believe in You and I break my fast with Your sustenance"
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
