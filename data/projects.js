// Your work. Add, remove or edit projects here.
// slug    : the page address, e.g. /projects/thumbnail-on-phone (letters, numbers and dashes only)
// cat     : video | design | app | web | social
// video   : optional YouTube or Vimeo link, plays on the project page
// image   : optional picture, e.g. "/images/my-project.jpg" (put the file in the public/images folder)
// url     : optional link to the App Store, Behance, live website and so on
// concept : true for self-initiated visual concepts (not client commissions)
// The "Am" fields are the Amharic versions used in አማርኛ mode.

export const categories = {
  all: { label: "Everything", color: "var(--ink)" },
  video: { label: "Video editing", kind: "Video", color: "var(--cat-video)" },
  design: { label: "Graphic design", kind: "Design", color: "var(--cat-design)" },
  app: { label: "iOS & Android apps", kind: "App", color: "var(--cat-app)" },
  web: { label: "Websites", kind: "Website", color: "var(--cat-web)" },
  social: { label: "Social media", kind: "Social media", color: "var(--cat-social)" },
};

export const projects = [
  {
    slug: "free-internet",
    cat: "video",
    title: "Free Internet Trick | JO TECH",
    titleAm: "ነፃ ኢንተርኔት አገኘሁ! 😱 ምንም ብር ሳላወጣ 100 ይሰራል!",
    desc: "Amharic tech video from my JO TECH channel.",
    descAm: "ከ JO TECH ቻናሌ የቴክኖሎጂ ቪዲዮ በአማርኛ።",
    video: "https://youtu.be/X2NkJzAn-9g",
  },
  {
    slug: "thumbnail-on-phone",
    cat: "video",
    title: "How to Make a Thumbnail on Your Phone",
    titleAm: "ስልካችሁ በቅ ነው | በስልክ ቱምብኔል እንዴት እንደሚሰራ",
    desc: "Tutorial on making a thumbnail with just a phone.",
    descAm: "በስልክ ብቻ ቱምብኔል የመስራት መመሪያ።",
    video: "https://youtu.be/rkLLNGiWXSc",
  },
  {
    slug: "three-billionaires",
    cat: "video",
    title: "The Three Billionaires | JOMA FILE",
    titleAm: "የ3ቱ ቢሊየነሮች ሚስጥራዊ ጦርነት!",
    desc: "Amharic documentary video from my JOMA FILE channel.",
    descAm: "ከ JOMA FILE ቻናሌ የአማርኛ ዘጋቢ ፊልም።",
    video: "https://youtu.be/iRUoHnG-a7o",
  },
  {
    slug: "coffee-shop-identity",
    cat: "design",
    title: "Joma Café — Brand Identity Concept",
    titleAm: "የጆማ ካፌ — የምስል ማንነት ጽንሰ-ሀሳብ",
    desc: "Self-initiated café branding concept: logo, packaging and menu board.",
    descAm: "በራሴ የጀመርኩት የካፌ ብራንዲንግ ጽንሰ-ሀሳብ፦ አርማ፣ ማሸጊያና የምናሌ ቦርድ።",
    image: "/images/joma_cafe_branding.webp",
    concept: true,
  },
  {
    slug: "event-poster-series",
    cat: "design", 
    title: "Four-Night Music Festival — Poster Concept",
    titleAm: "የአራት ምሽት የሙዚቃ ፌስቲቫል — የፖስተር ጽንሰ-ሀሳብ",
    desc: "Event poster concept for a four-night live music festival.",
    descAm: "ለአራት ምሽት የቀጥታ የሙዚቃ ፌስቲቫል የፖስተር ጽንሰ-ሀሳብ።",
    image: "/images/eventposter.webp",
    concept: true,
  },
  {
    slug: "delivery-tracking-app",
    cat: "app",
    title: "Habesha Delivery — App Concept",
    titleAm: "ሀበሻ ዴሊቨሪ — የመተግበሪያ ጽንሰ-ሀሳብ",
    desc: "App interface concept showing live delivery tracking, order status and alerts.",
    descAm: "የቀጥታ የመላኪያ ክትትል፣ የትዕዛዝ ሁኔታና ማሳወቂያዎች የሚያሳይ የመተግበሪያ ገጽታ ጽንሰ-ሀሳብ።",
    image: "/images/habesha_delibery.webp",
    concept: true,
  },
  {
    slug: "habit-tracker",
    cat: "app",
    title: "Habit Tracker — App Concept",
    titleAm: "የልምድ መከታተያ — የመተግበሪያ ጽንሰ-ሀሳብ",
    desc: "Mobile interface concept for daily habit check-ins, reminders and progress.",
    descAm: "ለዕለታዊ የልምድ ምዝገባ፣ አስታዋሾችና የእድገት ክትትል የሞባይል ገጽታ ጽንሰ-ሀሳብ።",
    image: "/images/habit_tracker.webp",
    concept: true,
  },
  {
    slug: "clinic-booking-website",
    cat: "web",
    title: "Clinic Booking — Website Concept",
    titleAm: "የክሊኒክ ቀጠሮ — የድረ-ገጽ ጽንሰ-ሀሳብ",
    desc: "Responsive website concept for browsing doctors and booking appointments online.",
    descAm: "ሐኪሞችን ለማየትና በመስመር ላይ ቀጠሮ ለመያዝ የሚያስችል ምላሽ ሰጪ የድረ-ገጽ ጽንሰ-ሀሳብ።",
    image: "/images/clinic_booking.webp",
    concept: true,
  },
  {
    slug: "jo-tech-channel",
    cat: "social",
    title: "JO TECH YouTube Channel",
    titleAm: "የ JO TECH ዩቲዩብ ቻናል",
    desc: "My Amharic YouTube channel for tech updates, crypto news and YouTube growth tips.",
    descAm: "የቴክኖሎጂ ዜናዎች፣ የክሪፕቶ መረጃና የዩቲዩብ እድገት ምክሮች ያሉት የአማርኛ ዩቲዩብ ቻናሌ።",
    image: "/images/jotech.webp",
    url: "https://youtube.com/@jotech1234",
  },
  {
    slug: "second-channel",
    cat: "social",
    title: "JOMA FILE YouTube Channel",
    titleAm: "የ JOMA FILE ዩቲዩብ ቻናል",
    desc: "My second YouTube channel for Amharic documentary and long-form videos.",
    descAm: "ሁለተኛው የአማርኛ ዩቲዩብ ቻናሌ ለዘጋቢና ረጅም ቪዲዮዎች።",
    url: "https://www.youtube.com/@jomafile",
  },
];
