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
      ar: "ادخل بحسابك، واختر الفئة، ثم اضغط «اختيار البرنامج». أكمل النموذج، واكتب الرقم المدني لمسؤولك المباشر، ثم أرسل الطلب.",
      en: "Sign in, open a category and choose a program. Complete the form, enter your direct manager's civil ID number and send the request.",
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
    question: { ar: "كيف يوافق مسؤولي المباشر؟", en: "How does my direct manager approve?" },
    answer: {
      ar: "يدخل بحسابه في الموقع، ويفتح «الموافقات» من القائمة العليا. لازم يكون له حساب قبل أن ترسل الطلب، ولا يصله تنبيه بالبريد، فأخبره بنفسك.",
      en: "They sign in to their own account and open Approvals in the top menu. They need an account before you send the request. No email is sent, so let them know yourself.",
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
      ar: "لا يمكن استرجاعها من الموقع حاليًا. تواصل مع الإدارة مباشرة.",
      en: "It cannot be recovered on the site for now. Contact the administration directly.",
    },
  },
];
