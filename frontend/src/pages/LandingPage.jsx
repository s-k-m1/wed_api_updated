import { useEffect } from "react";
import { toast } from "sonner";
import { LandingNavbar } from "../components/landing/LandingNavbar";
import { LandingHero } from "../components/landing/LandingHero";
import { LandingAbout } from "../components/landing/LandingAbout";
import { LandingServices } from "../components/landing/LandingServices";
import { LandingWhyUs } from "../components/landing/LandingWhyUs";
import { LandingTestimonials } from "../components/landing/LandingTestimonials";
import { LandingGallery } from "../components/landing/LandingGallery";
import { LandingPlanners } from "../components/landing/LandingPlanners";
import { LandingContact } from "../components/landing/LandingContact";
import { LandingFooter } from "../components/landing/LandingFooter";
import { useState } from "react";
import { LandingBookingModal } from "../components/landing/LandingBookingModal";
import { BOOK_CATEGORY_KEY } from "../utils/constants";

export default function LandingPage() {
  useEffect(() => {
    document.title = "WedPlan Pro | Wedding Planner & Event Management";
    window.scrollTo(0, 0);

    const category = sessionStorage.getItem(BOOK_CATEGORY_KEY);
    if (category) {
      toast.success(`Continue your ${category} booking below.`);
      setTimeout(() => document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" }), 400);
    }
  }, []);

  return (
    <div className="bg-background text-foreground min-h-screen" style={{ fontFamily: "Inter, sans-serif" }}>
      <a
        href="#home"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-xl focus:bg-primary focus:text-white focus:text-sm"
      >
        Skip to content
      </a>
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingAbout />
        <LandingServices />
        <LandingPlanners />
        <LandingWhyUs />
        <LandingGallery />
        <LandingTestimonials />
        <LandingContact />
      </main>
      <LandingBookingModal />
      <LandingFooter />
    </div>
  );
}
