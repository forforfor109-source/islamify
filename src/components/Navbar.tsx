"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  BookOpen,
  Menu,
  Users,
  ShieldCheck,
  Home,
  MessageSquare,
  Clock,
  Moon,
  Coins,
  Heart,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/ask", label: "Ask Question", icon: MessageSquare },
  { href: "/prayers", label: "Prayers", icon: Clock },
  { href: "/ramadan", label: "Ramadan", icon: Moon },
  { href: "/hadith-checker", label: "Hadith Check", icon: ShieldCheck },
  { href: "/scholars", label: "Scholars", icon: Users },
  { href: "/zakat", label: "Zakat", icon: Coins },
  { href: "/asma", label: "99 Names", icon: Heart },
];

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <motion.div
              whileHover={{ rotate: 10 }}
              className="p-2 rounded-lg bg-primary text-white"
            >
              <BookOpen className="h-5 w-5" />
            </motion.div>
            <span className="font-semibold text-lg hidden sm:inline">
              <span className="text-primary">Islamic</span>Verify
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link key={link.href} href={link.href}>
                  <Button
                    variant={isActive ? "secondary" : "ghost"}
                    size="sm"
                    className={cn(
                      "gap-1.5",
                      isActive && "bg-primary/10 text-primary"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden lg:inline">{link.label}</span>
                  </Button>
                </Link>
              );
            })}
          </nav>

          {/* Right side actions */}
          <div className="flex items-center gap-2">
            <Link href="/ask" className="hidden sm:block">
              <Button size="sm" className="bg-primary hover:bg-primary/90">
                Ask Now
              </Button>
            </Link>

            {/* Mobile menu - only render after mount */}
            {mounted && (
              <Sheet open={isOpen} onOpenChange={setIsOpen}>
                <SheetTrigger asChild className="xl:hidden">
                  <Button variant="ghost" size="icon">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  side="right"
                  className="w-[280px] sm:w-[320px] overflow-y-auto"
                  title="Navigation Menu"
                  description="Navigate to different sections of IslamicVerify app"
                >
                  <div className="flex flex-col gap-2 mt-6">
                    <div className="flex items-center gap-2 mb-2 px-2">
                      <div className="p-2 rounded-lg bg-primary text-white">
                        <BookOpen className="h-5 w-5" />
                      </div>
                      <span className="font-semibold text-lg">
                        <span className="text-primary">Islamic</span>Verify
                      </span>
                    </div>

                    {navLinks.map((link) => {
                      const Icon = link.icon;
                      const isActive = pathname === link.href;
                      return (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setIsOpen(false)}
                        >
                          <Button
                            variant={isActive ? "secondary" : "ghost"}
                            className={cn(
                              "w-full justify-start gap-3",
                              isActive && "bg-primary/10 text-primary"
                            )}
                          >
                            <Icon className="h-5 w-5" />
                            {link.label}
                          </Button>
                        </Link>
                      );
                    })}

                    <div className="mt-4 pt-4 border-t">
                      <Link href="/ask" onClick={() => setIsOpen(false)}>
                        <Button className="w-full bg-primary hover:bg-primary/90">
                          Ask a Question
                        </Button>
                      </Link>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            )}

            {/* Placeholder for mobile menu button during SSR */}
            {!mounted && (
              <div className="xl:hidden">
                <Button variant="ghost" size="icon" disabled>
                  <Menu className="h-5 w-5" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
