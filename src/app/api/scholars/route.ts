import { NextRequest, NextResponse } from "next/server";

// Mock scholar data for demonstration
const mockScholars = [
  {
    id: "1",
    name: "Sheikh Abdullah Rahman",
    madhab: "HANAFI",
    specializations: ["Fiqh", "Arabic", "Tajweed"],
    languages: ["EN", "UR", "AR"],
    whatsappNumber: "+923001234567",
    bio: "Expert in Hanafi jurisprudence with 20 years of teaching experience. Graduated from Al-Azhar University and has taught at various Islamic institutions worldwide.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.8,
    reviewCount: 127,
  },
  {
    id: "2",
    name: "Sheikh Yusuf Ibrahim",
    madhab: "SHAFII",
    specializations: ["Tafsir", "Quran Sciences", "Usul al-Fiqh"],
    languages: ["EN", "AR"],
    whatsappNumber: "+447911123456",
    bio: "Specialist in Quranic exegesis and Shafi'i fiqh. Holds a PhD in Islamic Studies from the University of Madinah and has authored several books on Tafsir.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.9,
    reviewCount: 89,
  },
  {
    id: "3",
    name: "Sheikh Khalid Al-Masri",
    madhab: "MALIKI",
    specializations: ["Hadith Sciences", "Ilm al-Rijal", "Fiqh"],
    languages: ["EN", "AR", "FR"],
    whatsappNumber: "+96612345678",
    bio: "Renowned hadith scholar with expertise in Maliki jurisprudence. Student of many prominent scholars and has extensive experience in hadith authentication.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.7,
    reviewCount: 156,
  },
  {
    id: "4",
    name: "Sheikh Tariq Jameel",
    madhab: "HANBALI",
    specializations: ["Aqeedah", "Fiqh", "Tazkiyah"],
    languages: ["UR", "AR", "EN"],
    whatsappNumber: "+923211234567",
    bio: "Expert in Hanbali jurisprudence and Islamic theology. Known for his engaging teaching style and focus on spiritual development.",
    photoUrl: null,
    isVerified: true,
    isAvailable: false,
    rating: 4.9,
    reviewCount: 234,
  },
  {
    id: "5",
    name: "Sheikh Faraz Rabbani",
    madhab: "HANAFI",
    specializations: ["Fiqh", "Spirituality", "Islamic Finance"],
    languages: ["EN", "UR", "AR"],
    whatsappNumber: "+16471234567",
    bio: "Teacher of Hanafi fiqh and Islamic spirituality. Founder of SeekersGuidance and author of numerous articles on Islamic sciences.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.8,
    reviewCount: 178,
  },
  {
    id: "6",
    name: "Dr. Hina Ahmad",
    madhab: "HANAFI",
    specializations: ["Women's Fiqh", "Family Law", "Tajweed"],
    languages: ["EN", "UR", "AR"],
    whatsappNumber: "+14165551234",
    bio: "Specialist in Islamic family law and women's jurisprudence. PhD in Islamic Studies with focus on contemporary applications of classical rulings.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.9,
    reviewCount: 203,
  },
  {
    id: "7",
    name: "Sheikh Muhammad Nur",
    madhab: "MALIKI",
    specializations: ["Maliki Fiqh", "Arabic Grammar", "Usul"],
    languages: ["EN", "AR", "FR"],
    whatsappNumber: "+33612345678",
    bio: "Expert in Maliki jurisprudence and Arabic grammar. Teaches at the Paris Mosque Institute and has studied extensively in Morocco.",
    photoUrl: null,
    isVerified: true,
    isAvailable: true,
    rating: 4.6,
    reviewCount: 94,
  },
  {
    id: "8",
    name: "Sheikh Ahmad Al-Yemeni",
    madhab: "SHAFII",
    specializations: ["Shafi'i Fiqh", "Hadith", "Dawah"],
    languages: ["AR", "EN"],
    whatsappNumber: "+967123456789",
    bio: "Traditional Yemeni scholar with extensive knowledge in Shafi'i fiqh and hadith sciences. Graduate of Dar al-Mustafa in Tarim.",
    photoUrl: null,
    isVerified: true,
    isAvailable: false,
    rating: 4.9,
    reviewCount: 167,
  },
];

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const madhab = searchParams.get("madhab");
    const specialization = searchParams.get("specialization");
    const available = searchParams.get("available");

    let filteredScholars = [...mockScholars];

    // Filter by madhab
    if (madhab && madhab !== "ALL") {
      filteredScholars = filteredScholars.filter(
        (s) => s.madhab === madhab.toUpperCase()
      );
    }

    // Filter by specialization
    if (specialization) {
      filteredScholars = filteredScholars.filter((s) =>
        s.specializations.some(
          (spec) =>
            spec.toLowerCase().includes(specialization.toLowerCase()) ||
            specialization.toLowerCase().includes(spec.toLowerCase())
        )
      );
    }

    // Filter by availability
    if (available === "true") {
      filteredScholars = filteredScholars.filter((s) => s.isAvailable);
    }

    return NextResponse.json(filteredScholars);
  } catch (error) {
    console.error("Scholars API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch scholars" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { scholarId, question, userEmail } = body;

    // In production, this would create a consultation request
    // For now, return a success response
    return NextResponse.json({
      success: true,
      message: "Consultation request sent successfully",
      scholarId,
    });
  } catch (error) {
    console.error("Consultation request error:", error);
    return NextResponse.json(
      { error: "Failed to create consultation request" },
      { status: 500 }
    );
  }
}
