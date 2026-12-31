import type { Text } from "./i18n";

/** Ready answers, shown at the bottom of every page. Keep them true when the site changes. */
export const faq: { question: Text; answer: Text }[] = [
  {
    question: { ar: "كيف أنشئ حسابًا؟", en: "How do I make an account?" },
    answer: {
      ar: "اضغط «حساب جديد» أعلى الصفحة الرئيسية، واكتب بياناتك. بعدها تدخل بالبريد وكلمة المرور فقط.",
      en: "Press Sign up at the top of the home page and fill in your details. After that you sign in with your email and password only.",
    },
  },
  {
    question: { ar: "كيف أسجّل في دورة؟", en: "How do I register for a program?" },
    answer: {
      ar: "ادخل بحسابك، واختر الفئة، ثم اضغط «اختيار البرنامج». أكمل النموذج، ثم أرسل الطلب.",
      en: "Sign in, open a category and choose a program. Complete the form and send the request.",
    },
  },
  {
    question: { ar: "كم دورة يحق لي؟", en: "How many programs can I take?" },
    answer: {
      ar: "3 دورات كحد أقصى في الموسم، ولكل دورة طلب مستقل. الطلب المرفوض لا يُحسب.",
      en: "Up to 3 in the season, with a separate request for each. Rejected requests do not count.",
    },
  },
  {
    question: { ar: "من يوافق على طلبي؟", en: "Who approves my request?" },
    answer: {
      ar: "تراجعه الإدارة وتوافق عليه أو ترفضه، ويظهر القرار في صفحة طلبك. لا يصلك تنبيه بالبريد.",
      en: "The administration reviews it and approves or rejects it. The decision appears on your request page. No email is sent.",
    },
  },
  {
    question: { ar: "ماذا أفعل بعد الموافقة؟", en: "What do I do once it is approved?" },
    answer: {
      ar: "افتح صفحة طلبك بمسح رمز QR الذي حفظته، واطبع النموذج ليوقّعه مسؤولك، ثم صوّره وارفعه في الصفحة نفسها.",
      en: "Open your request page by scanning the QR code you saved, and print the form for your manager to sign. Then take a photo of it and upload it on the same page.",
    },
  },
  {
    question: { ar: "كيف أعدّل بياناتي؟", en: "How do I change my details?" },
    answer: {
      ar: "افتح «الملف الشخصي» واضغط «تعديل البيانات». يمكنك تعديل كل شيء ما عدا البريد.",
      en: "Open Profile and press the link to edit your details. You can change everything except the email.",
    },
  },
  {
    question: { ar: "نسيت كلمة المرور، ماذا أفعل؟", en: "What if I forget my password?" },
    answer: {
      ar: "اضغط «دخول» ثم «نسيت كلمة المرور؟» وأرسل بريدك. بعد أن تتأكد الإدارة من هويتك تعطيك رمزًا تختار به كلمة جديدة.",
      en: "Press Sign in, then Forgot your password?, and send your email. The administration makes sure who you are and gives you a code to choose a new one.",
    },
  },
];
