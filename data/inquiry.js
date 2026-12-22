// 3-step project inquiry content (English + Amharic) and the single source of
// truth for service-specific questions. Imported by BOTH the client form and
// the server API so the same fields are rendered, validated and reported.
export const L = (en, am = en) => ({ en, am });
export const tt = (value, lang) => (value && typeof value === "object" ? value[lang] || value.en : value);

// Dates MUST be canonical YYYY-MM-DD. Native date inputs can hold values such
// as "153673-04-04"; anything invalid becomes "" on both client and server.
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
    "Three quick steps. Tell me what you need — I'll ask only the questions that matter for your service.",
    "ሶስት አጫጭር ደረጃዎች። ለሚፈልጉት አገልግሎት የሚያስፈልጉትን ብቻ እጠይቃለሁ።"
  ),
  pricingTitle: L("Every project is unique.", "እያንዳንዱ ፕሮጀክት ልዩ ነው።"),
  pricingLine1: L(
    "I provide customized pricing based on your project requirements, complexity, and goals.",
    "ዋጋውን በፕሮጀክትዎ መስፈርቶች፣ ውስብስብነትና ግቦች ላይ ተመስርቼ አዘጋጃለሁ።"
  ),
  pricingLine2: L(
    "Tell me about your project, and I'll prepare a personalized quotation that fits your needs.",
    "ስለ ፕሮጀክትዎ ንገሩኝ፣ ለፍላጎትዎ የሚስማማ የግል ጥቅስ አዘጋጅልዎታለሁ።"
  ),
  pricingLine3: L("Let's build something exceptional together.", "አብረን ልዩ የሆነ ነገር እንገንባ።"),
  stepService: L("Service", "አገልግሎት"),
  stepDetails: L("Your idea", "ሀሳብዎ"),
  stepContact: L("Contact", "እውቂያ"),
  progress: L("Inquiry progress", "የጥያቄ ሂደት"),

  serviceHeading: L("What can I help you with?", "ምን መርዳት እችላለሁ?"),
  serviceDesc: L("Pick one service, or combine several.", "አንድ አገልግሎት ወይም በርካታ ይምረጡ።"),
  selectedCount: L("{count} selected", "{count} ተመርጠዋል"),
  multiHint: L("Multiple services: choose the services you need below.", "ብዙ አገልግሎቶች፦ የሚፈልጉትን ከታች ይምረጡ።"),

  detailHeading: L("Tell me about your project.", "ስለ ፕሮጀክትዎ ንገሩኝ።"),
  detailDesc: L("Answer the questions for your selected service(s). Only fields marked * are required.", "ለመረጧቸው አገልግሎቶች መልስ ይስጡ። * የሚሉት ብቻ ግዴታ ናቸው።"),
  serviceQuestionsTitle: L("Service questions", "የአገልግሎት ጥያቄዎች"),
  description: L("Anything else I should know? (optional)", "ልታክሉት ያለ ነገር አለ? (አማራጭ)"),
  descriptionPlaceholder: L("Extra context, deadlines, style preferences…", "ተጨማሪ መረጃ፣ የጊዜ ገደብ፣ የቅጥ ምርጫ…"),
  goal: L("What is your main goal? (optional)", "ዋና ዓላማዎ ምንድን ነው? (አማራጭ)"),
  goalPlaceholder: L("e.g. grow my channel, launch my brand…", "ለምሳሌ፦ ቻናሌን ማሳደግ፣ ብራንዴን ማስጀመር…"),
  reference: L("Reference link or inspiration (optional)", "የማጣቀሻ አገናኝ ወይም መነሳሻ (አማራጭ)"),
  referencePlaceholder: L("https://…"),
  start: L("Preferred project start date (optional)", "የሚመረጥ የፕሮጀክት ጅምር ቀን (አማራጭ)"),
  budget: L("Estimated budget (optional)", "የሚገመት በጀት (አማራጭ)"),
  budgetPlaceholder: L("If you have a range in mind, share it here…", "የበጀት ክልል ካለዎት እዚህ ይጻፉ…"),
  deadline: L("Target deadline (optional)", "የታለመ የማጠናቀቂያ ቀን (አማራጭ)"),
  optional: L("optional", "አማራጭ"),

  contactHeading: L("How can I reach you?", "እንዴት ልደርስብዎ?"),
  contactDesc: L("Your details stay private and are only used for this project.", "መረጃዎ ለዚህ ፕሮጀክት ብቻ ጥቅም ላይ ይውላል።"),
  fullName: L("Full name", "ሙሉ ስም"),
  email: L("Email address", "የኢሜይል አድራሻ"),
  whatsapp: L("Phone / WhatsApp number", "ስልክ / WhatsApp ቁጥር"),
  phone: L("Phone / WhatsApp number", "ስልክ / WhatsApp ቁጥር"),
  telegramUsername: L("Telegram username (optional)", "የ Telegram ስም (አማራጭ)"),
  instagramUsername: L("Instagram username (optional)", "የ Instagram ስም (አማራጭ)"),
  emailOrWhatsapp: L("Email and phone are required. Telegram and Instagram are optional.", "ኢሜይልና ስልክ ግዴታ ናቸው። Telegram እና Instagram አማራጭ ናቸው።"),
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
  fillRequiredField: L("Please answer: {field}", "እባክዎ መልስ ይስጡ፦ {field}"),
  nameRequired: L("Please enter your name.", "እባክዎ ስምዎን ያስገቡ።"),
  emailRequired: L("Please enter your email address.", "እባክዎ የኢሜይል አድራሻዎን ያስገቡ።"),
  contactRequired: L("Please add an email address and a phone number.", "እባክዎ የኢሜይል አድራሻና የስልክ ቁጥር ያስገቡ።"),
  phoneRequired: L("Please enter your phone / WhatsApp number.", "እባክዎ የስልክ / WhatsApp ቁጥርዎን ያስገቡ።"),
  invalidEmail: L("That email address doesn't look right.", "ያ የኢሜይል አድራሻ ትክክል አይመስልም።"),
  invalidPhone: L("That phone number doesn't look right.", "ያ የስልክ ቁጥር ትክክል አይመስልም።"),
  invalidTelegram: L("That Telegram username doesn't look right.", "ያ የ Telegram ስም ትክክል አይመስልም።"),
  invalidInstagram: L("That Instagram username doesn't look right.", "ያ የ Instagram ስም ትክክል አይመስልም።"),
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
    description: L("Native and cross-platform mobile apps.", "በ Androidና iOS ላይ የሚሰሩና ባለብዙ መድረክ መተግበሪያዎች።"),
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
    isMulti: true,
  },
];

export const SERVICE_IDS = ["video", "design", "app", "web", "social"];

// Service-specific questions. Every field is rendered in the browser, checked
// on the server, and included in the Telegram notification.
export const questionSets = {
  video: [
    { id: "videoType", label: L("Video type"), type: "select", required: true, options: [L("Short-form"), L("Long-form"), L("Documentary"), L("Commercial / Promotional")] },
    { id: "platform", label: L("Platform"), type: "select", required: true, options: [L("YouTube"), L("TikTok"), L("Instagram"), L("Facebook"), L("Other")] },
    { id: "duration", label: L("Approximate video duration"), type: "text", required: false, placeholder: L("e.g. 60 seconds, 3–5 minutes…") },
    { id: "reference", label: L("Reference video URL"), type: "url", required: false, placeholder: L("https://…") },
  ],
  design: [
    { id: "designType", label: L("Design type"), type: "select", required: true, options: [L("Logo"), L("Brand Identity"), L("Poster"), L("Banner"), L("Social Media Graphics"), L("Marketing Materials")] },
    { id: "count", label: L("Number of designs required"), type: "text", required: false, placeholder: L("e.g. 3 logos, 10 social posts…") },
    { id: "brandName", label: L("Brand or business name"), type: "text", required: false, placeholder: L("Your brand name") },
    { id: "reference", label: L("Reference design URL"), type: "url", required: false, placeholder: L("https://…") },
  ],
  app: [
    { id: "platform", label: L("Platform"), type: "select", required: true, options: [L("Android"), L("iOS"), L("Both")] },
    { id: "appType", label: L("App type"), type: "select", required: true, options: [L("Business"), L("E-commerce"), L("Delivery"), L("Education"), L("Other")] },
    { id: "features", label: L("Main features required"), type: "textarea", required: true, placeholder: L("e.g. user login, payments, chat, push notifications…") },
    { id: "existing", label: L("New application or existing application?"), type: "select", required: true, options: [L("New application"), L("Existing application")] },
  ],
  web: [
    { id: "websiteType", label: L("Website type"), type: "select", required: true, options: [L("Business Website"), L("Portfolio"), L("E-commerce"), L("Landing Page"), L("Custom Web App")] },
    { id: "pages", label: L("Estimated number of pages"), type: "text", required: false, placeholder: L("e.g. 5–8 pages") },
    { id: "features", label: L("Required features"), type: "textarea", required: true, placeholder: L("e.g. contact form, blog, payments, booking…") },
    { id: "hasDomain", label: L("Do you already have a domain?"), type: "select", required: true, options: [L("Yes"), L("No")] },
  ],
  social: [
    { id: "platform", label: L("Platform"), type: "select", required: true, options: [L("YouTube"), L("TikTok"), L("Instagram"), L("Facebook")] },
    { id: "service", label: L("Required service"), type: "select", required: true, options: [L("Content Creation"), L("Account Management"), L("Social Media Strategy"), L("Growth")] },
    { id: "account", label: L("Account username or URL"), type: "text", required: true, placeholder: L("@username or https://…") },
    { id: "duration", label: L("Preferred management duration"), type: "select", required: false, options: [L("1 month"), L("3 months"), L("6 months"), L("12 months"), L("Ongoing")] },
  ],
};

export const countries = [
  L("Ethiopia"),
  L("United States"),
  L("United Kingdom"),
  L("Canada"),
  L("Germany"),
  L("Other"),
];

// Cards that require questions resolve to the actual services they cover.
export function getEffectiveServices(data) {
  const selected = Array.isArray(data?.services) ? data.services : [];
  const result = [];
  for (const id of selected) {
    if (id === "multiple" || !SERVICE_IDS.includes(id)) continue;
    if (!result.includes(id)) result.push(id);
  }
  if (selected.includes("multiple")) {
    for (const id of Array.isArray(data?.multipleServices) ? data.multipleServices : []) {
      if (SERVICE_IDS.includes(id) && !result.includes(id)) result.push(id);
    }
  }
  return result;
}

export function serviceName(id, lang = "en") {
  return tt(serviceOptions.find((s) => s.id === id)?.name, lang);
}

export function questionLabel(serviceId, fieldId, lang = "en") {
  const field = (questionSets[serviceId] || []).find((q) => q.id === fieldId);
  return field ? tt(field.label, lang) : fieldId;
}

export function getMissingRequired(serviceId, values) {
  return (questionSets[serviceId] || [])
    .filter((q) => q.required && !String(values?.[q.id] ?? "").trim())
    .map((q) => q.id);
}
