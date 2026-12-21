// Simple 3-step project inquiry content. English + Amharic.
export const L = (en, am = en) => ({ en, am });
export const tt = (value, lang) => (value && typeof value === "object" ? value[lang] || value.en : value);

// Date fields MUST be canonical YYYY-MM-DD. A native date input can be made
// to hold values such as "153673-04-04" (6-digit year), which used to leak
// into the summary and the Telegram notification. Normalise on the client AND
// re-check on the server; anything invalid becomes "" here.
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function normalizeDateValue(value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const match = DATE_RE.exec(raw);
  if (!match) return "";
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const maxYear = new Date().getFullYear() + 10;
  if (year < 2000 || year > maxYear) return "";
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) return "";
  return `${match[1]}-${match[2]}-${match[3]}`;
}

export const wizardText = {
  eyebrow: L("Project inquiry", "የፕሮጀክት ጥያቄ"),
  title: L("Let's make something great.", "አስደናቂ ነገር እንፍጠር።"),
  subtitle: L(
    "Three quick steps. No long forms, no budget talk — just tell me what you have in mind.",
    "ሶስት አጫጭር ደረጃዎች። ረጅም ቅጾችም ሆነ የበጀት ጥያቄዎች የሉም — ስለሚፈልጉት ነገር ብቻ ንገሩኝ።"
  ),
  stepService: L("Service", "አገልግሎት"),
  stepDetails: L("Your idea", "ሀሳብዎ"),
  stepContact: L("Contact", "እውቂያ"),
  progress: L("Inquiry progress", "የጥያቄ ሂደት"),

  serviceHeading: L("What can I help you with?", "ምን መርዳት እችላለሁ?"),
  serviceDesc: L("Pick one service, or as many as you need.", "አንድ አገልግሎት ወይም የሚፈልጉትን ሁሉ ይምረጡ።"),
  selectedCount: L("{count} selected", "{count} ተመርጠዋል"),

  detailHeading: L("Tell me about your project.", "ስለ ፕሮጀክትዎ ንገሩኝ።"),
  detailDesc: L("A few sentences are enough. Everything except the first field is optional.", "ጥቂት ዓረፍተ ነገሮች በቂ ናቸው። ከመጀመሪያው መስክ በስተቀር ሁሉም አማራጭ ናቸው።"),
  description: L("Briefly describe your project idea", "የፕሮጀክት ሀሳብዎን በአጭሩ ይግለጹ"),
  descriptionPlaceholder: L("What are you making? A sentence or two is perfect…", "ምን እየሰሩ ነው? አንድ ወይም ሁለት ዓረፍተ ነገር በቂ ነው…"),
  goal: L("What is your main goal? (optional)", "ዋና ዓላማዎ ምንድን ነው? (አማራጭ)"),
  goalPlaceholder: L("e.g. grow my channel, launch my brand…", "ለምሳሌ፦ ቻናሌን ማሳደግ፣ ብራንዴን ማስጀመር…"),
  reference: L("Reference link or inspiration (optional)", "የማጣቀሻ አገናኝ ወይም መነሳሻ (አማራጭ)"),
  referencePlaceholder: L("https://…"),
  start: L("When would you like to start? (optional)", "መጀመር የሚፈልጉት መቼ ነው? (አማራጭ)"),

  contactHeading: L("How can I reach you?", "እንዴት ልደርስብዎ?"),
  contactDesc: L("Your details stay private and are only used for this project.", "መረጃዎ ለዚህ ፕሮጀክት ብቻ ጥቅም ላይ ይውላል።"),
  fullName: L("Full name", "ሙሉ ስም"),
  email: L("Email address", "የኢሜይል አድራሻ"),
  whatsapp: L("WhatsApp number", "የ WhatsApp ቁጥር"),
  emailOrWhatsapp: L("Add at least one way to reach you — email or WhatsApp.", "ኢሜይል ወይም WhatsApp — ቢያንስ አንድ መንገድ ይጨምሩ።"),
  country: L("Country (optional)", "አገር (አማራጭ)"),
  summaryTitle: L("Your request at a glance", "ጥያቄዎ በአጭሩ"),
  summaryServices: L("Services", "አገልግሎቶች"),
  summaryDescription: L("Project", "ፕሮጀክት"),
  summaryGoal: L("Goal", "ዓላማ"),
  summaryReference: L("Reference", "ማጣቀሻ"),
  summaryStart: L("Preferred start", "የሚመረጥ ጅምር"),
  summaryClient: L("Client", "ደንበኛ"),
  edit: L("Edit", "አርትዕ"),
  notProvided: L("Not provided", "አልተገለጸም"),

  continue: L("Continue", "ቀጥል"),
  back: L("Back", "ተመልስ"),
  required: L("Required", "ግዴታ"),
  submit: L("Submit Project Request", "የፕሮጀክት ጥያቄ አስገባ"),
  submitting: L("Sending…", "እየላክሁ ነው…"),
  selectAtLeastOne: L("Please choose at least one service.", "እባክዎ ቢያንስ አንድ አገልግሎት ይምረጡ።"),
  fillRequired: L("Please add a short project description.", "እባክዎ የፕሮጀክትዎን መግለጫ በአጭሩ ይጨምሩ።"),
  nameRequired: L("Please enter your name.", "እባክዎ ስምዎን ያስገቡ።"),
  contactRequired: L("Please add an email address or WhatsApp number.", "እባክዎ የኢሜይል አድራሻ ወይም የ WhatsApp ቁጥር ያስገቡ።"),
  invalidEmail: L("That email address doesn't look right.", "ያ የኢሜይል አድራሻ ትክክል አይመስልም።"),
  invalidDate: L("Please enter a valid date in YYYY-MM-DD format.", "እባክዎ ቀኑን በYYYY-MM-DD ቅርጸት ያስገቡ።"),
  errorSubmit: L("We couldn't send your request. Please try again or contact me directly.", "ጥያቄዎን መላክ አልተቻለም። እባክዎ እንደገና ይሞክሩ ወይም በቀጥታ ያግኙኝ።"),

  successTitle: L("Your vision starts here.", "የእርስዎ ራዕይ እዚህ ይጀምራል።"),
  successText: L(
    "Thank you for reaching out to Yosef Kebede. Your project request has been successfully received. I'll review your idea and get back to you soon.",
    "ዮሴፍ ከበደን ስለተገናኙ አመሰግናለሁ። የፕሮጀክት ጥያቄዎ በተሳካ ሁኔታ ደርሷል። ሀሳብዎን ከገመገምኩ በኋላ በቅርቡ እመለስልዎታለሁ።"
  ),
  reference: L("Request ID", "የጥያቄ መለያ"),
  contactInstagram: L("Contact me on Instagram", "በ Instagram ያግኙኝ"),
  contactTelegram: L("Contact me on Telegram", "በ Telegram ያግኙኝ"),
  backHome: L("Back to homepage", "ወደ መነሻ ገጽ ተመለስ"),
  setupNotice: L(
    "Telegram notifications aren't configured yet. Add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID to your server environment to receive requests.",
    "የ Telegram ማሳወቂያዎች ገና አልተዋቀሩም። ጥያቄዎችን ለመቀበል TELEGRAM_BOT_TOKEN እና TELEGRAM_CHAT_ID ወደ አገልጋይዎ አካባቢ ያክሉ።"
  ),
};

export const serviceOptions = [
  {
    id: "video",
    icon: "video",
    name: L("Video Editing", "የቪዲዮ አርትዖት"),
    description: L("Cinematic edits, storytelling and motion.", "ሲኒማቲክ አርትዖት፣ ታሪክ አቀራረብና እንቅስቃሴ።"),
  },
  {
    id: "design",
    icon: "design",
    name: L("Graphic Design", "ግራፊክ ዲዛይን"),
    description: L("Logos, identities and visual assets.", "አርማዎች፣ ማንነቶችና የእይታ ንብረቶች።"),
  },
  {
    id: "app",
    icon: "app",
    name: L("Android & iOS App Development", "የ Android እና iOS መተግበሪያዎች"),
    description: L("Native and cross-platform mobile apps.", "የአፍ መፍቻና ባለብዙ መድረክ መተግበሪያዎች።"),
  },
  {
    id: "web",
    icon: "web",
    name: L("Website Development", "የድረ-ገጽ ልማት"),
    description: L("Fast, elegant and conversion-focused sites.", "ፈጣን፣ ውብና ውጤትን ያማከለ ድረ-ገጾች።"),
  },
  {
    id: "social",
    icon: "social",
    name: L("Social Media Management", "የማህበራዊ ሚዲያ አስተዳደር"),
    description: L("Strategy, content and audience growth.", "ስትራቴጂ፣ ይዘትና የታዳሚ እድገት።"),
  },
  {
    id: "multiple",
    icon: "multiple",
    name: L("Multiple Services", "ብዙ አገልግሎቶች"),
    description: L("Combine any of the services above.", "ከላይ ያሉትን አገልግሎቶች ያጣምሩ።"),
  },
];

export const countries = [
  L("Ethiopia"),
  L("United States"),
  L("United Kingdom"),
  L("Canada"),
  L("Germany"),
  L("Other"),
];
