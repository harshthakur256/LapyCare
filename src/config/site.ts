export const siteConfig = {
  name: "LapyCare",
  tagline: "Laptop repair with free pickup. Pay only after it's fixed.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://lapycare.store",
  phone: "+919930257257",
  whatsapp: "919930257257",
  email: "harshthakur7544@gmail.com",
  address: "25/B Sangharsh Nagar",
  serviceAreas: ["Mumbai", "Thane", "Navi Mumbai"] as const,
  pickupFee:
    "₹0 pickup and diagnosis fee when you go ahead with a repair or any of our services; otherwise ₹39 for diagnosis.",
  repairWarranty: "Depends on the product and service.",
  unclaimedDeviceDays: 30, // TODO: confirm
  experienceYears: 10,
  consultationCallbackWindow: "within 2 hours during working hours", // TODO: confirm
  consultationDurationText: "a quick 5–10 minute call",
  social: {
    instagram: "https://www.instagram.com/lapycare_officials/", // TODO: add Instagram URL
    youtube: "https://www.youtube.com/channel/UChe2QPqyGXzlUHxTSkKlYBg", // TODO: add YouTube URL
    googleBusinessProfile: "", // TODO: add Google Business Profile URL
  },
  hours: "Mon to Sat - 9am to 10pm. Sunday - 9am to 5pm",
};

export const foundersCopy = {
  headline: "A laptop repair workshop built on honest diagnostics",
  subheadline:
    "No mystery charges, no unnecessary part swaps, and no advance payment before you see what's actually wrong.",
  storyParagraphs: [
    "LapyCare serves Mumbai, Thane, and Navi Mumbai with over 10 years of hands-on experience in laptop and desktop repair, refurbished sales, and component-level troubleshooting. We started LapyCare to fix what feels broken in local repair shops: unclear pricing, zero documentation, and surprise bills.",
    "Every laptop we pick up is diagnosed carefully at our workshop. Instead of vague verbal quotes, we send you a written diagnosis report showing what we found, what work is recommended, and the exact cost. Work begins only after you approve.",
    "Whether you need a screen or keyboard replaced, a slow laptop upgraded with an SSD, a reliable second-hand laptop for college or work, or a short-term rental, you deal directly with the technicians doing the work.",
  ],
};
