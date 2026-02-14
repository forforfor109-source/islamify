"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Search,
  RefreshCw,
  BookOpen,
} from "lucide-react";
import { motion } from "framer-motion";

interface AsmaName {
  id: number;
  name: string;
  transliteration: string;
  meaning: string;
  description: string;
}

// Default fallback names for instant display
const DEFAULT_NAMES: AsmaName[] = [
  { id: 1, name: "الله", transliteration: "Allah", meaning: "The God", description: "The greatest name, the proper name of God" },
  { id: 2, name: "الرحمن", transliteration: "Ar-Rahman", meaning: "The Most Gracious", description: "The One who has plenty of mercy for all" },
  { id: 3, name: "الرحيم", transliteration: "Ar-Raheem", meaning: "The Most Merciful", description: "The One who has mercy for the believers" },
  { id: 4, name: "الملك", transliteration: "Al-Malik", meaning: "The King", description: "The One with absolute dominion over all creation" },
  { id: 5, name: "القدوس", transliteration: "Al-Quddus", meaning: "The Most Holy", description: "The One who is pure and free from all imperfections" },
  { id: 6, name: "السلام", transliteration: "As-Salam", meaning: "The Source of Peace", description: "The One who is free from every imperfection" },
  { id: 7, name: "المؤمن", transliteration: "Al-Mu'min", meaning: "The Guardian of Faith", description: "The One who witnessed for Himself" },
  { id: 8, name: "المهيمن", transliteration: "Al-Muhaymin", meaning: "The Protector", description: "The One who witnesses the deeds of His creatures" },
  { id: 9, name: "العزيز", transliteration: "Al-Aziz", meaning: "The Almighty", description: "The One who is strong and none can overcome Him" },
  { id: 10, name: "الجبار", transliteration: "Al-Jabbar", meaning: "The Compeller", description: "The One that nothing happens except what He willed" },
  { id: 11, name: "المتكبر", transliteration: "Al-Mutakabbir", meaning: "The Majestic", description: "The One who is clear from creature attributes" },
  { id: 12, name: "الخالق", transliteration: "Al-Khaliq", meaning: "The Creator", description: "The One who brings everything from non-existence" },
  { id: 13, name: "البارئ", transliteration: "Al-Bari", meaning: "The Evolver", description: "The One who creates in different proportions" },
  { id: 14, name: "المصور", transliteration: "Al-Musawwir", meaning: "The Fashioner", description: "The One who forms creatures in different pictures" },
  { id: 15, name: "الغفار", transliteration: "Al-Ghaffar", meaning: "The Forgiver", description: "The One who forgives sins time and again" },
  { id: 16, name: "القهار", transliteration: "Al-Qahhar", meaning: "The Subduer", description: "The One who has the perfect power" },
  { id: 17, name: "الوهاب", transliteration: "Al-Wahhab", meaning: "The Bestower", description: "The One who is generous in giving" },
  { id: 18, name: "الرزاق", transliteration: "Ar-Razzaq", meaning: "The Provider", description: "The One who provides sustenance" },
  { id: 19, name: "الفتاح", transliteration: "Al-Fattah", meaning: "The Opener", description: "The One who opens doors of success" },
  { id: 20, name: "العليم", transliteration: "Al-Alim", meaning: "The All-Knowing", description: "The One who knows all things" },
];

export default function AsmaPage() {
  const [allNames, setAllNames] = useState<AsmaName[]>(DEFAULT_NAMES);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedName, setSelectedName] = useState<AsmaName | null>(null);

  const filteredNames = searchQuery.trim() 
    ? allNames.filter(name =>
        name.name.includes(searchQuery) ||
        name.transliteration.toLowerCase().includes(searchQuery.toLowerCase()) ||
        name.meaning.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : allNames;

  const fetchAsmaNames = async () => {
    setIsLoading(true);
    
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch('/api/asma', { signal: controller.signal });
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        if (data.names && data.names.length > 0) {
          setAllNames(data.names);
        }
      }
    } catch (err) {
      console.error('Error fetching Asma ul Husna:', err);
      // Keep default names on error
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // Fetch additional names in background
    fetchAsmaNames();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">Asma ul Husna</h1>
          <p className="text-gray-600">The 99 Beautiful Names of Allah</p>
          <Badge variant="outline" className="mt-2">
            {allNames.length} Names
          </Badge>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, transliteration, or meaning..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Names Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {filteredNames.map((name, index) => (
            <motion.div
              key={name.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: Math.min(index * 0.02, 0.5) }}
            >
              <Card
                className={`cursor-pointer transition-all hover:shadow-lg hover:border-primary ${
                  selectedName?.id === name.id ? 'border-2 border-primary bg-primary/5' : ''
                }`}
                onClick={() => setSelectedName(selectedName?.id === name.id ? null : name)}
              >
                <CardContent className="p-4 text-center">
                  <div className="text-2xl font-arabic text-primary mb-1" dir="rtl">
                    {name.name}
                  </div>
                  <div className="text-sm font-medium text-gray-700">
                    {name.transliteration}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {name.meaning}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Selected Name Detail */}
        {selectedName && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:max-w-md z-50"
          >
            <Card className="bg-white shadow-xl border-2 border-primary">
              <CardContent className="p-6">
                <div className="text-center">
                  <div className="text-4xl font-arabic text-primary mb-2" dir="rtl">
                    {selectedName.name}
                  </div>
                  <div className="text-xl font-semibold text-gray-800 mb-1">
                    {selectedName.transliteration}
                  </div>
                  <div className="text-gray-600 mb-3">
                    {selectedName.meaning}
                  </div>
                  <div className="text-sm text-gray-500 p-3 bg-gray-50 rounded-lg">
                    {selectedName.description}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedName(null)}
                  className="mt-4 w-full text-center text-sm text-gray-500 hover:text-gray-700"
                >
                  Tap to close
                </button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* No Results */}
        {filteredNames.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="font-medium text-gray-900 mb-2">No names found</h3>
              <p className="text-sm text-gray-500">Try a different search term</p>
            </CardContent>
          </Card>
        )}

        {/* Refresh Button */}
        <div className="mt-8 text-center">
          <Button variant="outline" onClick={fetchAsmaNames} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh Names
          </Button>
        </div>

        {/* Info Card */}
        <Card className="mt-6 bg-green-50 border-green-200">
          <CardContent className="p-4">
            <p className="text-sm text-green-800">
              <strong>About Asma ul Husna:</strong> The 99 Names of Allah are derived from the Quran and Sunnah. 
              Learning these names helps develop a deeper connection with Allah.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
