import type { Text } from "./i18n";

export type Category = {
  id: string;
  title: Text;
  audience: Text;
  summary: Text;
  /** Colour of the category's index tab */
  color: string;
};

const t = (ar: string, en: string): Text => ({ ar, en });

/** The six categories are fixed. Their programs are in the database. */
export const categories: Category[] = [
  {
    id: "senior",
    title: t("القيادات العليا", "Senior Leadership"),
    audience: t("الوكلاء والوكلاء المساعدون ومن في حكمهم", "Undersecretaries, assistant undersecretaries and equivalents"),
    summary: t("برامج في رسم التوجهات وقيادة التغيير على مستوى الجهة.", "Setting direction and leading change across the whole organisation."),
    color: "#3f4447",
  },
  {
    id: "middle",
    title: t("القيادات الوسطى", "Middle Management"),
    audience: t("مديرو الإدارات ومن في حكمهم", "Department directors and equivalents"),
    summary: t("برامج تربط الخطة الاستراتيجية بعمل الإدارات اليومي.", "Connecting the strategic plan to the daily work of departments."),
    color: "#775a2c",
  },
  {
    id: "supervisory",
    title: t("القيادات الإشرافية", "Supervisory Level"),
    audience: t("المراقبون ورؤساء الأقسام", "Controllers and section heads"),
    summary: t("برامج لمن يقود موظفين للمرة الأولى أو يشرف على قسم.", "For first-time managers and those who run a section."),
    color: "#5f676b",
  },
  {
    id: "operational",
    title: t("الوظائف التنفيذية", "Operational Staff"),
    audience: t("الموظفون في الوظائف التنفيذية والإدارية", "Staff in operational and administrative jobs"),
    summary: t("برامج ترفع جودة الإنجاز اليومي وخدمة المراجعين.", "Raising the quality of daily work and service to visitors."),
    color: "#8c6a35",
  },
  {
    id: "specialist",
    title: t("الفئة التخصصية", "Specialist Staff"),
    audience: t("القانونيون والمحاسبون والمهندسون واختصاصيو تقنية المعلومات", "Legal, accounting, engineering and IT specialists"),
    summary: t("برامج مهنية تعمّق المعرفة في مجال التخصص.", "Professional programs that deepen knowledge in a specialist field."),
    color: "#6b7276",
  },
  {
    id: "development",
    title: t("كوادر التطوير", "Development Cadres"),
    audience: t("العاملون في التطوير الإداري والتدريب والتحول الرقمي", "Staff in administrative development, training and digital transformation"),
    summary: t("برامج لمن يقودون التحسين داخل جهاتهم.", "For those who drive improvement in their organisations."),
    color: "#2b2f32",
  },
];

export const getCategory = (id: string) => categories.find((c) => c.id === id);
