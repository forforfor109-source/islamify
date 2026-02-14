"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ScholarGrid, type Madhab } from "@/components/islamic";
import {
  Users,
  Search,
  Filter,
  Award,
  Globe,
  Star,
  RefreshCw,
} from "lucide-react";
import { motion } from "framer-motion";

interface Scholar {
  id: string;
  name: string;
  madhab: Madhab;
  specializations: string[];
  languages: string[];
  whatsappNumber: string;
  bio: string;
  photoUrl: string | null;
  isVerified: boolean;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
}

export default function ScholarsPage() {
  const [scholars, setScholars] = useState<Scholar[]>([]);
  const [filteredScholars, setFilteredScholars] = useState<Scholar[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [madhabFilter, setMadhabFilter] = useState<string>("ALL");
  const [availableOnly, setAvailableOnly] = useState(false);

  useEffect(() => {
    fetchScholars();
  }, []);

  useEffect(() => {
    filterScholars();
  }, [scholars, searchQuery, madhabFilter, availableOnly]);

  const fetchScholars = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/scholars");
      if (response.ok) {
        const data = await response.json();
        setScholars(data);
        setFilteredScholars(data);
      }
    } catch (error) {
      console.error("Failed to fetch scholars:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterScholars = () => {
    let filtered = [...scholars];

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.bio.toLowerCase().includes(query) ||
          s.specializations.some((spec) =>
            spec.toLowerCase().includes(query)
          )
      );
    }

    // Filter by madhab
    if (madhabFilter !== "ALL") {
      filtered = filtered.filter((s) => s.madhab === madhabFilter);
    }

    // Filter by availability
    if (availableOnly) {
      filtered = filtered.filter((s) => s.isAvailable);
    }

    setFilteredScholars(filtered);
  };

  const handleReset = () => {
    setSearchQuery("");
    setMadhabFilter("ALL");
    setAvailableOnly(false);
  };

  // Calculate statistics
  const totalScholars = scholars.length;
  const availableScholars = scholars.filter((s) => s.isAvailable).length;
  const avgRating =
    scholars.length > 0
      ? (
          scholars.reduce((sum, s) => sum + s.rating, 0) / scholars.length
        ).toFixed(1)
      : "0.0";

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <Users className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-3xl md:text-4xl font-heading font-bold mb-2">
          Find a Scholar
        </h1>
        <p className="text-gray-600">
          Connect with verified Islamic scholars for personalized guidance
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-3 gap-4 mb-8 max-w-2xl mx-auto">
        <Card className="text-center">
          <CardContent className="p-4">
            <Users className="h-5 w-5 text-primary mx-auto mb-1" />
            <p className="text-2xl font-bold">{totalScholars}</p>
            <p className="text-xs text-gray-500">Total Scholars</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <Globe className="h-5 w-5 text-green-600 mx-auto mb-1" />
            <p className="text-2xl font-bold">{availableScholars}</p>
            <p className="text-xs text-gray-500">Available Now</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="p-4">
            <Star className="h-5 w-5 text-amber-500 mx-auto mb-1" />
            <p className="text-2xl font-bold">{avgRating}</p>
            <p className="text-xs text-gray-500">Avg Rating</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mb-8">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, specialization..."
                  className="pl-10"
                />
              </div>
            </div>

            {/* Madhab Filter */}
            <Select value={madhabFilter} onValueChange={setMadhabFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Madhab" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Schools</SelectItem>
                <SelectItem value="HANAFI">Hanafi</SelectItem>
                <SelectItem value="SHAFII">Shafi'i</SelectItem>
                <SelectItem value="MALIKI">Maliki</SelectItem>
                <SelectItem value="HANBALI">Hanbali</SelectItem>
              </SelectContent>
            </Select>

            {/* Available Toggle */}
            <Button
              variant={availableOnly ? "default" : "outline"}
              onClick={() => setAvailableOnly(!availableOnly)}
              className={availableOnly ? "bg-primary hover:bg-primary/90" : ""}
            >
              <Globe className="h-4 w-4 mr-2" />
              Available Only
            </Button>

            {/* Reset */}
            <Button variant="ghost" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm text-gray-600">
          Showing <span className="font-medium">{filteredScholars.length}</span>{" "}
          {filteredScholars.length === 1 ? "scholar" : "scholars"}
        </p>
      </div>

      {/* Scholars Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-5/6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredScholars.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="font-medium text-gray-900 mb-2">No scholars found</h3>
            <p className="text-sm text-gray-500 mb-4">
              Try adjusting your search or filter criteria
            </p>
            <Button variant="outline" onClick={handleReset}>
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          <ScholarGrid scholars={filteredScholars} />
        </motion.div>
      )}

      {/* Info Card */}
      <Card className="mt-8 bg-blue-50 border-blue-200">
        <CardContent className="p-4 flex items-start gap-3">
          <Award className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <strong>Verified Scholars:</strong> All scholars listed on this platform 
            have been verified for their credentials and qualifications. They are available 
            for questions related to their areas of expertise. Personal fatwas require 
            direct consultation with the scholar.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
