// Your work. Add, remove or edit projects here.
// slug  : the page address, e.g. /projects/thumbnail-on-phone (letters, numbers and dashes only)
// cat   : video | design | app | web | social
// video : optional YouTube or Vimeo link, plays on the project page
// image : optional picture, e.g. "/images/my-project.jpg" (put the file in the public/images folder)
// url   : optional link to the App Store, Behance, live website and so on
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
    title: "ነፃ ኢንተርኔት አገኘሁ! 😱 ምንም ብር ሳላወጣ 100 ይሰራል!",
    desc: "Amharic tech video from my JO TECH channel.",
    descAm: "ከ JO TECH ቻናሌ የቴክኖሎጂ ቪዲዮ በአማርኛ።",
    video: "https://youtu.be/X2NkJzAn-9g",
  },
  {
    slug: "thumbnail-on-phone",
    cat: "video",
    title: "ስልካችሁ በቅ ነው | How to make Thumbnail in phone",
    titleAm: "ስልካችሁ በቅ ነው | በስልክ ቱምብኔል እንዴት እንደሚሰራ",
    desc: "Tutorial on making a thumbnail with just a phone.",
    descAm: "በስልክ ብቻ ቱምብኔል የመስራት መመሪያ።",
    video: "https://youtu.be/rkLLNGiWXSc",
  },
  {
    slug: "three-billionaires",
    cat: "video",
    title: "የ3ቱ ቢሊየነሮች ሚስጥራዊ ጦርነት!",
    desc: "Amharic Documentary video from my JOMA FILE channel.",
    descAm: "ከ JOMA FILE ቻናሌ የአማርኛ ዘጋቢ ፊልም።",
    video: "https://youtu.be/iRUoHnG-a7o",
  },
  // The projects below are SAMPLES. Replace them with your real work.
  {
    slug: "coffee-shop-identity",
    cat: "design",
    title: "Coffee shop identity",
    titleAm: "የቡና ቤት ምስል ማንነት",
    desc: "Logo, packaging and menu for a new café.",
    descAm: "ለአዲስ ካፌ አርማ፣ ማሸጊያና ምናሌ።",
    image: "/images/joma_cafe_branding.webp",
  },
  {
    slug: "event-poster-series",
    cat: "design",
    title: "Event poster series",
    titleAm: "የዝግጅት ፖስተር ተከታታይ",
    desc: "Poster set for a four-night music festival.",
    descAm: "ለአራት ምሽት የሙዚቃ ፌስቲቫል የፖስተር ስብስብ።",
    image: "/images/eventposter.webp",
  },
  {
    slug: "delivery-tracking-app",
    cat: "app",
    title: "Delivery tracking app",
    titleAm: "የመላኪያ ክትትል መተግበሪያ",
    desc: "Native iOS and Android app with live map and push alerts.",
    descAm: "በ iOSና Android ላይ የሚሰራ፣ የቀጥታ ካርታና የማሳወቂያ ስርዓት ያለው መተግበሪያ።",
    image: "/images/habesha_delibery.webp",
  },
  {
    slug: "habit-tracker",
    cat: "app",
    title: "Habit tracker",
    titleAm: "የልምድ መከታተያ",
    desc: "Cross-platform app with offline sync and reminders.",
    descAm: "ከመስመር ውጭ ማመሳሰልና አስታዋሂ ያለው ባለብዙ መድረክ መተግበሪያ።",
    image: "/images/habit_tracker.webp",
  },
  {
    slug: "clinic-booking-website",
    cat: "web",
    title: "Clinic booking website",
    titleAm: "የክሊኒክ ቀጠሮ ድረ-ገጽ",
    desc: "Fast, mobile-first site with online appointments.",
    descAm: "ፈጣን፣ ለስልክ ቅድሚያ የሚሰጥ፣ በመስመር ላይ ቀጠሮ የሚያስቀምጥ ድረ-ገጽ።",
    image: "/images/clinic_booking.webp",
  },
  {
    slug: "jo-tech-channel",
    cat: "social",
    title: "JO TECH YouTube channel",
    titleAm: "የ JO TECH ዩቲዩብ ቻናል",
    desc: "My Amharic channel with tech updates, crypto news and YouTube growth tips.",
    descAm: "የቴክኖሎጂ ዜናዎች፣ የክሪፕቶ መረጃና የዩቲዩብ እድገት ምክሮች ያሉት የአማርኛ ቻናሌ።",
    image: "/images/jotech.webp",
    url: "https://youtube.com/@jotech1234",
  },
  {
    slug: "second-channel",
    cat: "social",
    title: "My JOMA FILE YouTube channel",
    titleAm: "የእኔ JOMA FILE ዩቲዩብ ቻናል",
    desc: "Replace this with the channel name and what it covers.",
    descAm: "ይህን በቻናሉ ስምና ስለሚያቀርበው ነገር ይተኩት።",
    url: "https://www.youtube.com/@jomafile",
  },
];
