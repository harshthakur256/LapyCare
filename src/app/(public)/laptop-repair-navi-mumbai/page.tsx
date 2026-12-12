import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { CityLandingView } from "@/components/seo/CityLandingView";

export const metadata: Metadata = {
  title: "Laptop Repair in Navi Mumbai — Vashi, Nerul, Kharghar",
  description:
    "Doorstep laptop repair pickup across Navi Mumbai including Vashi, Nerul, Seawoods, Kharghar & Airoli. Written diagnosis report, pay on delivery.",
  alternates: { canonical: `${siteConfig.url}/laptop-repair-navi-mumbai` },
};

export default function NaviMumbaiRepairPage() {
  return (
    <CityLandingView
      data={{
        city: "Navi Mumbai",
        slug: "laptop-repair-navi-mumbai",
        h1: "Laptop Repair in Navi Mumbai with Free Pickup",
        intro:
          "From Vashi and Airoli to Seawoods and Kharghar, LapyCare brings honest, documented laptop repair to Navi Mumbai. No vague verbal estimates—receive a private diagnosis report link, approve only what you need, and pay by Cash or UPI on delivery.",
        localities: [
          "Vashi & Sanpada",
          "Nerul & Seawoods",
          "CBD Belapur",
          "Kharghar",
          "Airoli & Ghansoli",
          "Kopar Khairane",
          "Kamothe & Kalamboli",
          "Panvel",
        ],
        landmarksNote:
          "Serving residential nodes and IT parks along Palm Beach Road, Thane-Belapur Road, Inorbit Mall Vashi, Seawoods Grand Central, and Kharghar sectors.",
        pickupNotes:
          "Book online in under a minute. We confirm your Navi Mumbai pickup slot by phone, document your device condition at handover, and share your diagnosis report over email and WhatsApp.",
        commonIssues: [
          {
            title: "No Power / Motherboard Diagnostics",
            detail:
              "Component-level power rail checks for laptops that refuse to turn on or show blinking charging LEDs.",
          },
          {
            title: "Student & WFH Laptop Upgrades",
            detail:
              "Upgrade older i3/i5 laptops with an SSD and extra RAM so video calls, coding IDEs, and browsers run smoothly.",
          },
          {
            title: "Keyboard & Trackpad Replacement",
            detail:
              "Spill-damaged or unresponsive keyboards replaced cleanly for HP, Lenovo ThinkPad, Dell, and Acer models.",
          },
          {
            title: "Laptop Rentals in Navi Mumbai",
            detail:
              "Need a temporary laptop for an internship or project? Use our enquiry form to request a short-term rental.",
          },
        ],
        faqs: [
          {
            question: "Do you pick up from Kharghar and Panvel?",
            answer:
              "Yes, we cover Vashi through Kharghar and nearby Navi Mumbai nodes. Enter your pincode or leave it blank—we confirm every pickup on call.",
          },
          {
            question: "What payment methods are accepted on delivery?",
            answer:
              "You can pay by Cash or UPI once your repaired laptop is delivered and you have checked it.",
          },
        ],
        otherCities: [
          { name: "Mumbai", href: "/laptop-repair-mumbai" },
          { name: "Thane", href: "/laptop-repair-thane" },
        ],
      }}
    />
  );
}
