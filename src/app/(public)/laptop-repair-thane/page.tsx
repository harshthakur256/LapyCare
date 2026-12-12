import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CityLandingView } from "@/components/seo/CityLandingView";

export const metadata: Metadata = {
  title: "Laptop Repair in Thane — Doorstep Pickup & Diagnosis",
  description:
    "Trusted laptop repair in Thane West, Ghodbunder Road, Mira Road, Bhayandar & Mulund. Free pickup, written diagnosis quote, pay only on delivery.",
  alternates: { canonical: `${siteConfig.url}/laptop-repair-thane` },
};

export default function ThaneRepairPage() {
  return (
    <CityLandingView
      data={{
        city: "Thane",
        slug: "laptop-repair-thane",
        h1: "Laptop Repair in Thane — Free Pickup & Pay on Delivery",
        intro:
          "Need reliable laptop repair in Thane without leaving work or college? LapyCare picks up your laptop right from your society or office in Thane West, Ghodbunder Road, or nearby areas, diagnoses it thoroughly, and sends a transparent written quote before any work begins.",
        localities: [
          "Thane West (Naupada / Gokhale Road)",
          "Ghodbunder Road",
          "Majiwada & Kapurbawdi",
          "Hiranandani Estate & Meadows",
          "Kolshet & Balkum",
          "Vartak Nagar & Pokhran Road",
          "Thane East & Kopri",
          "Mulund West & East",
          "Mira Road",
          "Bhayandar East & West",
        ],
        landmarksNote:
          "Quick pickup routing near Viviana Mall, Korum Mall, Thane Railway Station, Ghodbunder Road up to Kasarvadavali, as well as Mira Road and Bhayandar.",
        pickupNotes:
          "Because we route Thane pickups by area clusters each day, you get predictable arrival windows in the morning, afternoon, or evening. You can track every stage online using your Job ID.",
        commonIssues: [
          {
            title: "Overheating & Thermal Paste",
            detail:
              "Dust buildup in cooling vents and dried thermal paste causing sudden shutdowns or loud fans during Thane's warm afternoons.",
          },
          {
            title: "Battery & Charger Replacements",
            detail:
              "Swollen batteries, 'Plugged in, not charging' errors, and DC jack repairs for Dell, HP, Lenovo, and Asus laptops.",
          },
          {
            title: "Display & Flickering Screen Fixes",
            detail:
              "Dead pixels, cracked IPS panels, and loose display cables replaced with tested screens.",
          },
          {
            title: "Second-Hand Laptops in Thane",
            detail:
              "Looking for a budget laptop for study or coding in Thane? Submit an enquiry and we will match you with tested inventory.",
          },
        ],
        faqs: [
          {
            question: "How soon can you pick up from Ghodbunder Road or Hiranandani Estate?",
            answer:
              "Usually the same day or next day depending on when you book. We call shortly after your booking to confirm the exact slot.",
          },
          {
            question: "Can I get a pickup receipt when handing over my laptop?",
            answer:
              "Yes, we record your device details, serial number, physical condition, and accessories received so everything is documented.",
          },
        ],
        otherCities: [
          { name: "Mumbai", href: "/laptop-repair-mumbai" },
          { name: "Navi Mumbai", href: "/laptop-repair-navi-mumbai" },
        ],
      }}
    />
  );
}
