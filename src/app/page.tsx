"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  ShieldCheck,
  Users,
  Search,
  MessageSquare,
  Star,
  ArrowRight,
  Sparkles,
  Globe,
  Clock,
  Moon,
  Coins,
  Heart,
  Sunrise,
} from "lucide-react";
import { motion } from "framer-motion";

const features = [
  {
    icon: BookOpen,
    title: "Quran & Sahih Hadith",
    description:
      "All answers are sourced from verified Islamic texts including the Holy Quran and authenticated Hadith collections.",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    icon: ShieldCheck,
    title: "Hadith Verification",
    description:
      "Verify hadith authenticity by checking their grade (Sahih, Hasan, Da'if) and original sources instantly.",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    icon: Users,
    title: "Scholar Connect",
    description:
      "Connect directly with qualified Islamic scholars for personalized guidance and fatwas through WhatsApp.",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    icon: Globe,
    title: "Multi-Madhab Support",
    description:
      "Get rulings according to your preferred school of thought - Hanafi, Shafi'i, Maliki, Hanbali, or general.",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
];

const stats = [
  { value: "10K+", label: "Questions Answered" },
  { value: "500+", label: "Verified Scholars" },
  { value: "50+", label: "Countries Served" },
  { value: "4.9", label: "User Rating" },
];

const madhabs = [
  { name: "Hanafi", description: "Founded by Imam Abu Hanifa", color: "bg-[#4F7942]" },
  { name: "Shafi'i", description: "Founded by Imam Al-Shafi'i", color: "bg-[#7B4F9E]" },
  { name: "Maliki", description: "Founded by Imam Malik", color: "bg-[#B8640B]" },
  { name: "Hanbali", description: "Founded by Imam Ahmad ibn Hanbal", color: "bg-[#2E6DA4]" },
];

const quickLinks = [
  {
    href: "/prayers",
    icon: Clock,
    title: "Prayer Times",
    description: "Accurate prayer times with Qibla direction",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
  },
  {
    href: "/ramadan",
    icon: Moon,
    title: "Ramadan",
    description: "Sahur & Iftar times with reminders",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
  },
  {
    href: "/zakat",
    icon: Coins,
    title: "Zakat Calculator",
    description: "Calculate your Zakat with live Nisab values",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
  },
  {
    href: "/asma",
    icon: Heart,
    title: "99 Names of Allah",
    description: "Asma ul Husna with meanings",
    color: "text-rose-600",
    bgColor: "bg-rose-50",
  },
  {
    href: "/hadith-checker",
    icon: ShieldCheck,
    title: "Hadith Checker",
    description: "Verify hadith authenticity",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
  },
  {
    href: "/scholars",
    icon: Users,
    title: "Find Scholars",
    description: "Connect with qualified scholars",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-6 bg-primary/10 text-primary hover:bg-primary/20 border-primary/20">
                <Sparkles className="h-3 w-3 mr-1" />
                AI-Powered Islamic Knowledge
              </Badge>
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold mb-6"
            >
              Authentic Islamic Knowledge,
              <span className="gradient-text block mt-2">Verified & Accessible</span>
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto"
            >
              Get verified answers from the Quran and Sahih Hadith. 
              Connect with qualified scholars. No fabrication. No misinformation.
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/ask">
                <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90 min-w-[200px]">
                  <MessageSquare className="h-5 w-5" />
                  Ask a Question
                </Button>
              </Link>
              <Link href="/hadith-checker">
                <Button size="lg" variant="outline" className="gap-2 min-w-[200px]">
                  <ShieldCheck className="h-5 w-5" />
                  Check a Hadith
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1 }}
                className="text-center"
              >
                <div className="text-3xl md:text-4xl font-bold text-primary mb-1">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Access Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-heading font-bold mb-3">
              Quick Access
            </h2>
            <p className="text-gray-600">
              Islamic tools and resources at your fingertips
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {quickLinks.map((link, index) => (
              <motion.div
                key={link.href}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.05 }}
              >
                <Link href={link.href}>
                  <Card className="h-full card-hover border-0 shadow-sm cursor-pointer transition-all hover:shadow-md">
                    <CardContent className="p-4 text-center">
                      <div
                        className={`w-12 h-12 rounded-lg ${link.bgColor} flex items-center justify-center mx-auto mb-3`}
                      >
                        <link.icon className={`h-6 w-6 ${link.color}`} />
                      </div>
                      <h3 className="font-semibold text-sm mb-1">{link.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2">{link.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Why Choose IslamicVerify?
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We combine AI technology with authentic Islamic sources to provide reliable knowledge
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + index * 0.1 }}
              >
                <Card className="h-full card-hover border-0 shadow-sm">
                  <CardHeader>
                    <div
                      className={`w-12 h-12 rounded-lg ${feature.bgColor} flex items-center justify-center mb-4`}
                    >
                      <feature.icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Madhab Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              All Schools of Thought
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Get rulings according to your preferred madhab with proper citations from each school
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {madhabs.map((madhab, index) => (
              <motion.div
                key={madhab.name}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 + index * 0.1 }}
                className="text-center"
              >
                <div
                  className={`${madhab.color} text-white py-3 px-6 rounded-lg font-medium mb-2`}
                >
                  {madhab.name}
                </div>
                <p className="text-xs text-gray-500">{madhab.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              How It Works
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                step: "1",
                title: "Ask Your Question",
                description: "Type your Islamic question in English or Urdu",
                icon: MessageSquare,
              },
              {
                step: "2",
                title: "Select Your Madhab",
                description: "Choose your preferred school of Islamic jurisprudence",
                icon: BookOpen,
              },
              {
                step: "3",
                title: "Get Verified Answer",
                description: "Receive authentic answers with citations from verified sources",
                icon: ShieldCheck,
              },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary text-white text-2xl font-bold flex items-center justify-center mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="font-semibold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-gray-600">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary to-primary/90 text-white">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
              Ready to Get Authentic Answers?
            </h2>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">
              Start asking questions and get verified Islamic knowledge from authentic sources
            </p>
            <Link href="/ask">
              <Button size="lg" variant="secondary" className="gap-2 bg-white text-primary hover:bg-gray-100">
                Get Started Now
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* disclaimer */}
      <section className="py-8 bg-amber-50 border-y border-amber-200">
        <div className="container mx-auto px-4">
          <div className="flex items-start gap-3 max-w-3xl mx-auto">
            <ShieldCheck className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              <strong>Important:</strong> This platform provides educational Islamic content for general guidance only. 
              For personal rulings (fatwas), please consult a qualified Islamic scholar. AI-generated responses should be 
              verified with authentic sources.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
