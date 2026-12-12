/**
 * Soft-checks whether an Indian pincode falls within Mumbai, Thane, or Navi Mumbai ranges.
 * Never blocks form submission — used only to show a helpful non-blocking note.
 */
export function checkServicePincode(pincode?: string | null): {
  validFormat: boolean;
  inServiceArea: boolean;
  cityHint?: "Mumbai" | "Thane" | "Navi Mumbai";
} {
  if (!pincode || pincode.trim() === "") {
    return { validFormat: true, inServiceArea: true };
  }

  const cleaned = pincode.trim();
  if (!/^\d{6}$/.test(cleaned)) {
    return { validFormat: false, inServiceArea: false };
  }

  const num = Number(cleaned);

  // Mumbai: 400001 – 400107
  if (num >= 400001 && num <= 400107) {
    // Navi Mumbai pockets in 4007xx (400701 - 400710)
    if (num >= 400701 && num <= 400710) {
      return { validFormat: true, inServiceArea: true, cityHint: "Navi Mumbai" };
    }
    return { validFormat: true, inServiceArea: true, cityHint: "Mumbai" };
  }

  // Navi Mumbai: 400701 – 400710 and 410206 – 410218 (Kharghar, Kamothe, Panvel, Kalamboli, Ulwe)
  if ((num >= 400701 && num <= 400710) || (num >= 410206 && num <= 410218)) {
    return { validFormat: true, inServiceArea: true, cityHint: "Navi Mumbai" };
  }

  // Thane & extended MMR (Thane, Mira-Bhayandar, Kalyan-Dombivli, Bhiwandi, Ulhasnagar)
  // 400601 – 400615 (Thane city), 401101 – 401107 (Mira-Bhayandar), 421201 – 421306
  if (
    (num >= 400601 && num <= 400615) ||
    (num >= 401101 && num <= 401107) ||
    (num >= 421201 && num <= 421306)
  ) {
    return { validFormat: true, inServiceArea: true, cityHint: "Thane" };
  }

  return { validFormat: true, inServiceArea: false };
}
