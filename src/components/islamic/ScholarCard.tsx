"use client";

import { cn, madhabColors, formatRating } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Globe, Award, Clock, Phone } from "lucide-react";
import { WhatsAppButton } from "./WhatsAppButton";
import type { Madhab } from "./MadhabPicker";

interface Scholar {
  id: string;
  name: string;
  madhab: Madhab;
  specializations: string[];
  languages: string[];
  whatsappNumber: string;
  bio: string;
  photoUrl?: string | null;
  isVerified: boolean;
  isAvailable: boolean;
  rating: number;
  reviewCount: number;
}

interface ScholarCardProps {
  scholar: Scholar;
  className?: string;
}

export function ScholarCard({ scholar, className }: ScholarCardProps) {
  const initials = scholar.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2);

  return (
    <Card
      className={cn(
        "overflow-hidden transition-all duration-200 hover:shadow-lg",
        !scholar.isAvailable && "opacity-75",
        className
      )}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start gap-4">
          <Avatar className="h-16 w-16 border-2 border-primary/20">
            {scholar.photoUrl ? (
              <img src={scholar.photoUrl} alt={scholar.name} />
            ) : (
              <AvatarFallback className="bg-primary/10 text-primary font-semibold text-lg">
                {initials}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-lg truncate">{scholar.name}</h3>
              {scholar.isVerified && (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                  <Award className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
              {!scholar.isAvailable && (
                <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                  <Clock className="h-3 w-3 mr-1" />
                  Unavailable
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={cn("text-xs", madhabColors(scholar.madhab))}>
                {scholar.madhab}
              </Badge>
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                <span className="text-sm font-medium">{formatRating(scholar.rating)}</span>
                <span className="text-xs text-gray-500">({scholar.reviewCount} reviews)</span>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-3">
        <p className="text-sm text-gray-600 line-clamp-2">{scholar.bio}</p>
        
        <div className="flex flex-wrap gap-1">
          {scholar.specializations.map((spec) => (
            <Badge key={spec} variant="secondary" className="text-xs">
              {spec}
            </Badge>
          ))}
        </div>
        
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <Globe className="h-4 w-4" />
          <span>{scholar.languages.join(", ")}</span>
        </div>
      </CardContent>
      
      <CardFooter className="pt-2">
        <WhatsAppButton
          phoneNumber={scholar.whatsappNumber}
          message="Assalamu Alaikum, I have a question regarding..."
          className="w-full"
          size="sm"
        >
          <Phone className="h-4 w-4 mr-1" />
          Contact Scholar
        </WhatsAppButton>
      </CardFooter>
    </Card>
  );
}

interface ScholarGridProps {
  scholars: Scholar[];
  className?: string;
}

export function ScholarGrid({ scholars, className }: ScholarGridProps) {
  return (
    <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", className)}>
      {scholars.map((scholar) => (
        <ScholarCard key={scholar.id} scholar={scholar} />
      ))}
    </div>
  );
}
