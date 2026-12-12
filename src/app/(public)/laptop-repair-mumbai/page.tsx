import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CityLandingView } from "@/components/seo/CityLandingView";

export const metadata: Metadata = {
  title: "Laptop Repair in Mumbai — Free Pickup & Pay on Delivery",
  description:
    "Doorstep laptop repair in Mumbai (Andheri, Bandra, Dadar, Powai, Borivali, South Mumbai). Written diagnosis report, no advance payment.",
  alternates: { canonical: `${siteConfig.url}/laptop-repair-mumbai` },
};

export default function MumbaiRepairPage() {
  return (
    <CityLandingView
      data={{
        city: "Mumbai",
        slug: "laptop-repair-mumbai",
        h1: "Laptop Repair in Mumbai with Free Pickup",
        intro:
          "Stuck with a dead MacBook or a slow Windows laptop in Mumbai? Instead of carrying your device through traffic to Lamington Road or local shops, book a doorstep pickup with LapyCare. Our technicians inspect your laptop, send a written diagnosis report, and collect payment only after delivery.",
        localities: [
          "Andheri East & West",
          "Bandra & Khar",
          "Dadar & Lower Parel",
          "Powai & Chandivali",
          "Goregaon & Malad",
          "Borivali & Kandivali",
          "Chembur & Ghatkopar",
          "Colaba & Fort",
        ],
        landmarksNote:
          "Daily pickup coverage across South Mumbai and Mumbai Suburban—including Western Suburbs (Bandra to Dahisar), Central Suburbs (Sion to Mulund), Harbour Line, BKC, and Powai.",
        pickupNotes:
          "After you submit your booking, we call to schedule a morning, afternoon, or evening slot that fits your Mumbai commute. We hand over a pickup receipt noting your laptop's serial number and accessories, then send a written diagnosis link before starting any repair.",
        commonIssues: [
          {
            title: "MacBook Repair Mumbai",
            detail:
              "Logic board diagnostics, battery replacement, screen issues, and macOS recovery for MacBook Air and MacBook Pro.",
          },
          {
            title: "Humidity & Monsoon Damage",
            detail:
              "Keyboard keys misfiring, motherboard corrosion checks, and fan cleaning tailored for Mumbai's coastal weather.",
          },
          {
            title: "SSD & RAM Upgrades",
            detail:
              "Same-day or next-day NVMe SSD and DDR4/DDR5 RAM upgrades to speed up sluggish office and college laptops.",
          },
          {
            title: "Hinge & Body Repair",
            detail:
              "Broken display hinges, loose bezels, and cracked bottom panels repaired cleanly without replacing the whole screen.",
          },
        ],
        faqs: [
          {
            question: "Do you cover both South Mumbai and Western Suburbs?",
            answer:
              "Yes. We cover South Mumbai, Central Mumbai, and Western Suburbs up to Borivali/Dahisar. Enter your pincode when booking or leave it blank and we will confirm on call.",
          },
          {
            question: "Is there any advance fee for Mumbai pickups?",
            answer:
              "No. You pay zero advance. Once your laptop is repaired and delivered back to your Mumbai address, you pay by Cash or UPI.",
          },
        ],
        otherCities: [
          { name: "Thane", href: "/laptop-repair-thane" },
          { name: "Navi Mumbai", href: "/laptop-repair-navi-mumbai" },
        ],
      }}
    />
  );
}
