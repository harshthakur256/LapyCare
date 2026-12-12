export type GuideArticle = {
  slug: string;
  title: string;
  description: string;
  readTime: string;
  publishedAt: string;
  sections: Array<{
    heading: string;
    paragraphs: string[];
    bullets?: string[];
  }>;
  ctaHref: string;
  ctaLabel: string;
};

export const GUIDES: GuideArticle[] = [
  {
    slug: "check-second-hand-laptop-before-buying",
    title: "How to check a second-hand laptop before buying",
    description:
      "A practical 8-point workshop checklist for inspecting battery health, SSD wear, hinges, display, and ports before you buy a used laptop.",
    readTime: "4 min read",
    publishedAt: "2026-12-01",
    sections: [
      {
        heading: "1. Inspect physical hinges, ports, and chassis",
        paragraphs: [
          "Open and close the lid slowly a few times. Listen for clicking sounds or uneven resistance near the hinges—hinge repairs are common on thin consumer laptops.",
          "Test every USB port, HDMI port, headphone jack, and the charging port with a gentle wiggle to make sure none are loose.",
        ],
      },
      {
        heading: "2. Check battery wear and charger wattage",
        paragraphs: [
          "On Windows, open Command Prompt and run `powercfg /batteryreport`. Compare Design Capacity vs Full Charge Capacity. If full charge capacity is below 60% of design capacity, factor in a battery replacement.",
          "On Mac, hold Option and click the Apple menu -> System Information -> Power to check Cycle Count and Condition.",
        ],
      },
      {
        heading: "3. Test keyboard, trackpad, webcam, and speakers",
        paragraphs: [
          "Open a plain text editor and press every single key including function keys, Ctrl, Shift, and Backspace. Test two-finger scrolling on the trackpad and check both speakers at medium volume.",
        ],
      },
      {
        heading: "4. Verify display and SSD health",
        paragraphs: [
          "View a pure white, black, and solid color screen to spot bright spots, dead pixels, or backlight bleed. Check Task Manager or Disk Management to confirm the laptop actually has an NVMe/SATA SSD rather than a slow mechanical HDD.",
        ],
      },
    ],
    ctaHref: "/enquiry?type=buy_laptop",
    ctaLabel: "Enquire for a Tested Second-Hand Laptop",
  },
  {
    slug: "laptop-battery-draining-fast",
    title: "Laptop battery draining fast? 7 things to check",
    description:
      "Before replacing your laptop battery, check these 7 software and hardware causes of rapid battery drain.",
    readTime: "3 min read",
    publishedAt: "2026-12-01",
    sections: [
      {
        heading: "Quick software checks first",
        paragraphs: [
          "Sometimes rapid battery drain is caused by background tasks rather than a dead cell.",
        ],
        bullets: [
          "Check Task Manager (or Activity Monitor on Mac) for browsers, updaters, or antivirus scans stuck at high CPU.",
          "Lower screen brightness from 100% to 60–70% and turn off keyboard backlighting when not needed.",
          "Disable unused startup apps so they don't run silently in the background.",
          "Switch power mode to Balanced or Best Power Efficiency when on battery.",
        ],
      },
      {
        heading: "When it is a hardware battery issue",
        paragraphs: [
          "If your laptop drops from 40% straight to 0%, refuses to turn on without the charger, or the trackpad/palmrest feels slightly raised (swollen battery), stop charging it and get the battery replaced.",
          "Dust-clogged cooling fans also force the fan to spin at full speed constantly, draining extra power.",
        ],
      },
    ],
    ctaHref: "/book-pickup",
    ctaLabel: "Book a Free Pickup for Battery Check",
  },
  {
    slug: "laptop-not-turning-on-what-to-try",
    title: "Laptop not turning on: what to try before repair",
    description:
      "Safe checks you can do at home when your laptop shows no power or black screen, and when to stop and book a workshop diagnosis.",
    readTime: "3 min read",
    publishedAt: "2026-12-01",
    sections: [
      {
        heading: "1. Verify the wall socket and charger LED",
        paragraphs: [
          "Plug a phone charger into the same wall socket to confirm power. Check if the LED on your laptop's power brick or near the charging port lights up.",
        ],
      },
      {
        heading: "2. Perform a hard power reset (EC reset)",
        paragraphs: [
          "Unplug the charger and any USB devices. Hold the power button down continuously for 20–30 seconds, release it, plug only the charger back in, wait 30 seconds, and press the power button once.",
        ],
      },
      {
        heading: "3. Listen for fans or check for a dim screen",
        paragraphs: [
          "Shine a phone flashlight closely at the screen. If you faintly see your desktop or login screen, the laptop is turning on—the display backlight or cable has failed, not the motherboard.",
        ],
      },
      {
        heading: "When NOT to keep retrying",
        paragraphs: [
          "If there was a liquid spill, a burning smell, or sparks near the charging port, keep the laptop unplugged and do not try to power it on. Short circuits worsen when power is repeatedly applied.",
        ],
      },
    ],
    ctaHref: "/book-pickup",
    ctaLabel: "Book a Free Diagnosis Pickup",
  },
];
