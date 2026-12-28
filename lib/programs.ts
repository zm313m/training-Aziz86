import type { Text } from "./i18n";

// All programs, dates and places below are made up for demonstration.

export type Program = {
  id: string;
  title: Text;
  goal: Text;
  objectives: Text[];
  /** First day, YYYY-MM-DD */
  start: string;
  days: number;
  hours: number;
  venue: Text;
};

export type Category = {
  id: string;
  title: Text;
  audience: Text;
  summary: Text;
  /** Colour of the category's index tab */
  color: string;
  programs: Program[];
};

const t = (ar: string, en: string): Text => ({ ar, en });

const hallA = t("القاعة التجريبية (أ)", "Demo Hall A");
const hallB = t("القاعة التجريبية (ب)", "Demo Hall B");
const lab = t("المختبر التجريبي", "Demo Lab");
const online = t("عن بُعد", "Online");

export const categories: Category[] = [
  {
    id: "senior",
    title: t("القيادات العليا", "Senior Leadership"),
    audience: t("الوكلاء والوكلاء المساعدون ومن في حكمهم", "Undersecretaries, assistant undersecretaries and equivalents"),
    summary: t("برامج في رسم التوجهات وقيادة التغيير على مستوى الجهة.", "Setting direction and leading change across the whole organisation."),
    color: "#3f4447",
    programs: [
      {
        id: "strategic-leadership",
        title: t("القيادة الاستراتيجية في القطاع الحكومي", "Strategic Leadership in Government"),
        goal: t("تعزيز قدرة القيادات على صياغة توجه استراتيجي واضح وتحويله إلى نتائج قابلة للقياس.", "Strengthen leaders' ability to set a clear strategic direction and turn it into measurable results."),
        objectives: [
          t("تحليل البيئة الداخلية والخارجية للجهة.", "Analyse the organisation's internal and external environment."),
          t("صياغة رؤية وأهداف استراتيجية مترابطة.", "Write a vision and strategic goals that support each other."),
          t("اختيار مؤشرات أداء تعكس الأثر الفعلي.", "Choose performance indicators that reflect real impact."),
          t("إدارة اجتماعات متابعة التنفيذ واتخاذ قرارات التصحيح.", "Run progress reviews and decide on corrective action."),
        ],
        start: "2027-01-17", days: 4, hours: 16, venue: hallA,
      },
      {
        id: "public-policy",
        title: t("صنع السياسات العامة وتقييمها", "Making and Evaluating Public Policy"),
        goal: t("تمكين القيادات من بناء سياسات عامة مستندة إلى الأدلة وتقييم أثرها.", "Enable leaders to build evidence-based public policy and assess its effect."),
        objectives: [
          t("تعريف المشكلة العامة بصورة دقيقة.", "Define a public problem precisely."),
          t("المقارنة بين بدائل السياسات وفق معايير معلنة.", "Compare policy options against stated criteria."),
          t("إشراك الأطراف المعنية في مراحل الإعداد.", "Involve stakeholders while the policy is being prepared."),
          t("إعداد خطة لتقييم أثر السياسة بعد التطبيق.", "Plan how to evaluate the policy after it takes effect."),
        ],
        start: "2027-03-28", days: 3, hours: 12, venue: hallA,
      },
      {
        id: "crisis-leadership",
        title: t("القيادة في الأزمات", "Leading Through Crisis"),
        goal: t("رفع جاهزية القيادات لاتخاذ القرار والتواصل بفاعلية أثناء الأزمات.", "Prepare leaders to decide and communicate well during a crisis."),
        objectives: [
          t("رصد مؤشرات الإنذار المبكر.", "Spot early warning signs."),
          t("تشكيل فريق الأزمة وتوزيع الصلاحيات.", "Form a crisis team and assign authority."),
          t("اتخاذ قرارات سليمة بمعلومات غير مكتملة.", "Make sound decisions with incomplete information."),
          t("استخلاص الدروس وتحديث خطط الاستمرارية.", "Capture lessons and update continuity plans."),
        ],
        start: "2027-04-25", days: 3, hours: 15, venue: hallB,
      },
      {
        id: "governance",
        title: t("الحوكمة والمساءلة المؤسسية", "Governance and Accountability"),
        goal: t("ترسيخ ممارسات الحوكمة التي تدعم الشفافية وجودة القرار.", "Embed governance practices that support transparency and better decisions."),
        objectives: [
          t("توضيح أدوار الحوكمة ومسؤولياتها.", "Clarify governance roles and responsibilities."),
          t("تحديد مخاطر تضارب المصالح ومعالجتها.", "Identify and handle conflicts of interest."),
          t("قراءة تقارير الرقابة وتحويلها إلى إجراءات.", "Read audit reports and turn them into action."),
          t("تصميم مصفوفة صلاحيات واضحة.", "Design a clear delegation-of-authority matrix."),
        ],
        start: "2027-05-30", days: 3, hours: 12, venue: hallA,
      },
    ],
  },
  {
    id: "middle",
    title: t("القيادات الوسطى", "Middle Management"),
    audience: t("مديرو الإدارات ومن في حكمهم", "Department directors and equivalents"),
    summary: t("برامج تربط الخطة الاستراتيجية بعمل الإدارات اليومي.", "Connecting the strategic plan to the daily work of departments."),
    color: "#775a2c",
    programs: [
      {
        id: "operational-planning",
        title: t("التخطيط التشغيلي ومتابعة الأداء", "Operational Planning and Performance"),
        goal: t("تطوير مهارة تحويل الأهداف الاستراتيجية إلى خطط تشغيلية قابلة للمتابعة.", "Build the skill of turning strategic goals into operational plans that can be tracked."),
        objectives: [
          t("تفكيك الهدف الاستراتيجي إلى مبادرات وأنشطة.", "Break a strategic goal into initiatives and activities."),
          t("تقدير الموارد والمدد الزمنية بواقعية.", "Estimate resources and timelines realistically."),
          t("إعداد لوحة متابعة شهرية للإدارة.", "Prepare a monthly tracking board for the department."),
          t("معالجة الانحراف عن الخطة في وقته.", "Correct deviations from the plan in time."),
        ],
        start: "2027-01-24", days: 5, hours: 20, venue: hallB,
      },
      {
        id: "leading-teams",
        title: t("قيادة فرق العمل عالية الأداء", "Leading High-Performing Teams"),
        goal: t("تمكين المديرين من بناء فرق متعاونة تحقق نتائج مستدامة.", "Help managers build cooperative teams that deliver lasting results."),
        objectives: [
          t("تشخيص مرحلة نضج الفريق.", "Diagnose how mature a team is."),
          t("تفويض المهام مع وضوح النتائج المطلوبة.", "Delegate work with clear expected results."),
          t("تقديم تغذية راجعة بنّاءة.", "Give constructive feedback."),
          t("إدارة الخلاف داخل الفريق بعدالة.", "Handle disagreement in the team fairly."),
        ],
        start: "2027-04-04", days: 4, hours: 16, venue: hallA,
      },
      {
        id: "project-management",
        title: t("إدارة المشاريع الحكومية", "Managing Government Projects"),
        goal: t("إكساب المشاركين منهجية عملية لإدارة المشاريع من البدء حتى الإغلاق.", "Give participants a practical method for running projects from start to close."),
        objectives: [
          t("إعداد ميثاق المشروع ونطاقه.", "Prepare a project charter and scope."),
          t("بناء جدول زمني يوضح المسار الحرج.", "Build a schedule that shows the critical path."),
          t("إدارة سجل المخاطر.", "Maintain a risk register."),
          t("توثيق التسليم والدروس المستفادة.", "Document handover and lessons learned."),
        ],
        start: "2027-05-02", days: 5, hours: 25, venue: lab,
      },
      {
        id: "change-management",
        title: t("إدارة التغيير المؤسسي", "Managing Organisational Change"),
        goal: t("تزويد المديرين بأدوات تقلل مقاومة التغيير وترفع تبنّيه.", "Equip managers with tools that reduce resistance to change and raise adoption."),
        objectives: [
          t("تقدير أثر التغيير على الموظفين.", "Assess how a change affects staff."),
          t("إعداد خطة تواصل لكل فئة متأثرة.", "Prepare a communication plan for each affected group."),
          t("التعامل مع أسباب المقاومة الشائعة.", "Address common causes of resistance."),
          t("قياس مستوى تبنّي التغيير.", "Measure how far the change has been adopted."),
        ],
        start: "2027-06-06", days: 3, hours: 12, venue: online,
      },
    ],
  },
  {
    id: "supervisory",
    title: t("القيادات الإشرافية", "Supervisory Level"),
    audience: t("المراقبون ورؤساء الأقسام", "Controllers and section heads"),
    summary: t("برامج لمن يقود موظفين للمرة الأولى أو يشرف على قسم.", "For first-time managers and those who run a section."),
    color: "#5f676b",
    programs: [
      {
        id: "supervision-basics",
        title: t("المهارات الإشرافية الأساسية", "Essential Supervisory Skills"),
        goal: t("تهيئة المشرفين للانتقال من أداء العمل إلى قيادة من يؤدونه.", "Prepare supervisors to move from doing the work to leading those who do it."),
        objectives: [
          t("فهم دور المشرف وحدود صلاحياته.", "Understand a supervisor's role and authority."),
          t("توزيع العمل بعدالة ووضوح.", "Share out work fairly and clearly."),
          t("متابعة الإنجاز دون إفراط في التدخل.", "Follow progress without micromanaging."),
          t("إدارة اجتماع قسم قصير ومثمر.", "Run a short, useful section meeting."),
        ],
        start: "2027-01-31", days: 5, hours: 20, venue: hallA,
      },
      {
        id: "performance-appraisal",
        title: t("تقييم أداء الموظفين", "Appraising Staff Performance"),
        goal: t("تحسين عدالة تقييم الأداء وأثره في تطوير الموظف.", "Make performance appraisal fairer and more useful to staff development."),
        objectives: [
          t("وضع أهداف فردية قابلة للقياس.", "Set measurable individual goals."),
          t("توثيق شواهد الأداء على مدار العام.", "Record evidence of performance through the year."),
          t("تجنب أخطاء التقييم الشائعة.", "Avoid common appraisal errors."),
          t("إدارة مقابلة التقييم باحترام ووضوح.", "Hold a respectful, clear appraisal meeting."),
        ],
        start: "2027-03-21", days: 3, hours: 12, venue: hallB,
      },
      {
        id: "problem-solving",
        title: t("حل المشكلات واتخاذ القرار", "Problem Solving and Decisions"),
        goal: t("تنمية التفكير المنهجي لدى المشرفين عند مواجهة مشكلات العمل.", "Develop a methodical approach to problems at work."),
        objectives: [
          t("التمييز بين العرَض والسبب الجذري.", "Tell a symptom from a root cause."),
          t("استخدام مخطط السبب والأثر.", "Use a cause-and-effect diagram."),
          t("ترتيب البدائل وفق معايير متفق عليها.", "Rank options against agreed criteria."),
          t("متابعة القرار بعد تنفيذه.", "Follow up on a decision after it is carried out."),
        ],
        start: "2027-04-18", days: 3, hours: 12, venue: online,
      },
      {
        id: "workplace-communication",
        title: t("التواصل الفعّال مع الموظفين", "Communicating Well with Staff"),
        goal: t("تحسين جودة التواصل بين المشرف وفريقه.", "Improve communication between supervisors and their teams."),
        objectives: [
          t("ممارسة الإنصات الفعّال.", "Practise active listening."),
          t("صياغة تعليمات لا تحتمل اللبس.", "Give instructions that cannot be misread."),
          t("إدارة المحادثات الصعبة.", "Handle difficult conversations."),
          t("اختيار قناة التواصل المناسبة للموقف.", "Choose the right channel for each situation."),
        ],
        start: "2027-05-23", days: 2, hours: 8, venue: hallB,
      },
    ],
  },
  {
    id: "operational",
    title: t("الوظائف التنفيذية", "Operational Staff"),
    audience: t("الموظفون في الوظائف التنفيذية والإدارية", "Staff in operational and administrative jobs"),
    summary: t("برامج ترفع جودة الإنجاز اليومي وخدمة المراجعين.", "Raising the quality of daily work and service to visitors."),
    color: "#8c6a35",
    programs: [
      {
        id: "customer-service",
        title: t("التميز في خدمة المراجعين", "Excellence in Public Service"),
        goal: t("رفع مستوى رضا المراجعين عبر خدمة سريعة وواضحة ومحترمة.", "Raise visitor satisfaction through fast, clear and respectful service."),
        objectives: [
          t("استقبال المراجع وفهم طلبه بدقة.", "Welcome visitors and understand their request."),
          t("شرح الإجراءات بلغة بسيطة.", "Explain procedures in simple language."),
          t("التعامل الهادئ مع الشكاوى.", "Handle complaints calmly."),
          t("اقتراح تحسينات على رحلة المراجع.", "Suggest improvements to the visitor's journey."),
        ],
        start: "2027-01-17", days: 3, hours: 12, venue: hallB,
      },
      {
        id: "business-writing",
        title: t("كتابة المراسلات والتقارير", "Writing Letters and Reports"),
        goal: t("تمكين الموظفين من كتابة مراسلات رسمية دقيقة ومختصرة.", "Enable staff to write accurate, concise official correspondence."),
        objectives: [
          t("تنظيم الأفكار قبل الكتابة.", "Organise ideas before writing."),
          t("اختيار الصيغة المناسبة لكل خطاب.", "Choose the right format for each letter."),
          t("تلخيص المعلومات في تقرير من صفحة واحدة.", "Summarise information in a one-page report."),
          t("مراجعة النص وتصحيح الأخطاء الشائعة.", "Proofread and correct common errors."),
        ],
        start: "2027-03-28", days: 4, hours: 16, venue: lab,
      },
      {
        id: "time-management",
        title: t("إدارة الوقت وترتيب الأولويات", "Time and Priority Management"),
        goal: t("مساعدة الموظفين على إنجاز الأهم في وقته.", "Help staff finish what matters most on time."),
        objectives: [
          t("تحليل استخدام الوقت الحالي.", "Analyse how time is used today."),
          t("تصنيف المهام حسب الأهمية والاستعجال.", "Sort tasks by importance and urgency."),
          t("إعداد خطة أسبوعية واقعية.", "Prepare a realistic weekly plan."),
          t("الحد من المقاطعات أثناء العمل.", "Reduce interruptions at work."),
        ],
        start: "2027-04-11", days: 2, hours: 8, venue: online,
      },
      {
        id: "office-software",
        title: t("تطبيقات المكتب الرقمية", "Digital Office Tools"),
        goal: t("رفع كفاءة استخدام التطبيقات المكتبية في العمل اليومي.", "Raise skill in using office software for daily work."),
        objectives: [
          t("تنسيق المستندات باستخدام القوالب.", "Format documents using templates."),
          t("استخدام الجداول والمعادلات الأساسية.", "Use tables and basic formulas."),
          t("إعداد عرض تقديمي واضح.", "Prepare a clear presentation."),
          t("حفظ الملفات ومشاركتها بأمان.", "Store and share files safely."),
        ],
        start: "2027-05-09", days: 5, hours: 20, venue: lab,
      },
    ],
  },
  {
    id: "specialist",
    title: t("الفئة التخصصية", "Specialist Staff"),
    audience: t("القانونيون والمحاسبون والمهندسون واختصاصيو تقنية المعلومات", "Legal, accounting, engineering and IT specialists"),
    summary: t("برامج مهنية تعمّق المعرفة في مجال التخصص.", "Professional programs that deepen knowledge in a specialist field."),
    color: "#6b7276",
    programs: [
      {
        id: "legal-drafting",
        title: t("الصياغة القانونية للقرارات والعقود", "Legal Drafting of Decisions and Contracts"),
        goal: t("تمكين القانونيين من صياغة قرارات وعقود إدارية واضحة ومحكمة.", "Enable legal staff to draft clear, sound administrative decisions and contracts."),
        objectives: [
          t("تحديد العناصر الأساسية للقرار الإداري.", "Identify the essential elements of an administrative decision."),
          t("صياغة بنود لا تحتمل أكثر من تفسير.", "Draft clauses that allow only one interpretation."),
          t("مراجعة العقود واكتشاف الثغرات.", "Review contracts and find gaps."),
          t("إعداد مذكرة رأي قانوني مختصرة.", "Prepare a concise legal opinion."),
        ],
        start: "2027-01-31", days: 4, hours: 16, venue: hallB,
      },
      {
        id: "financial-analysis",
        title: t("التحليل المالي وإعداد الميزانية", "Financial Analysis and Budgeting"),
        goal: t("تطوير قدرة المحاسبين على تحليل البيانات المالية وإعداد ميزانية واقعية.", "Develop accountants' ability to analyse financial data and prepare a realistic budget."),
        objectives: [
          t("قراءة التقارير المالية وتفسيرها.", "Read and interpret financial reports."),
          t("تقدير المصروفات والإيرادات.", "Estimate expenses and revenue."),
          t("تحليل الانحراف بين المخطط والفعلي.", "Analyse differences between planned and actual figures."),
          t("عرض النتائج المالية لغير المختصين.", "Present financial results to non-specialists."),
        ],
        start: "2027-04-11", days: 5, hours: 20, venue: lab,
      },
      {
        id: "engineering-supervision",
        title: t("الإشراف الهندسي على المشاريع", "Engineering Project Supervision"),
        goal: t("رفع كفاءة المهندسين في متابعة تنفيذ المشاريع وضبط جودتها.", "Raise engineers' skill in following project work and controlling its quality."),
        objectives: [
          t("مراجعة المخططات والمواصفات الفنية.", "Review drawings and technical specifications."),
          t("متابعة تقدم الأعمال وفق الجدول الزمني.", "Track progress against the schedule."),
          t("توثيق الملاحظات في تقارير الموقع.", "Record observations in site reports."),
          t("تطبيق متطلبات السلامة في الموقع.", "Apply site safety requirements."),
        ],
        start: "2027-05-23", days: 4, hours: 20, venue: hallA,
      },
      {
        id: "information-security",
        title: t("أمن المعلومات وحماية البيانات", "Information Security and Data Protection"),
        goal: t("تعزيز قدرة المختصين على حماية أنظمة الجهة وبياناتها.", "Strengthen specialists' ability to protect the organisation's systems and data."),
        objectives: [
          t("تصنيف البيانات حسب حساسيتها.", "Classify data by sensitivity."),
          t("تقييم المخاطر الأمنية الشائعة.", "Assess common security risks."),
          t("ضبط صلاحيات الوصول إلى الأنظمة.", "Control access to systems."),
          t("إعداد خطة للاستجابة للحوادث.", "Prepare an incident response plan."),
        ],
        start: "2027-06-20", days: 3, hours: 15, venue: lab,
      },
    ],
  },
  {
    id: "development",
    title: t("كوادر التطوير", "Development Cadres"),
    audience: t("العاملون في التطوير الإداري والتدريب والتحول الرقمي", "Staff in administrative development, training and digital transformation"),
    summary: t("برامج لمن يقودون التحسين داخل جهاتهم.", "For those who drive improvement in their organisations."),
    color: "#2b2f32",
    programs: [
      {
        id: "training-needs",
        title: t("تحليل الاحتياجات التدريبية", "Training Needs Analysis"),
        goal: t("إعداد مختصين قادرين على ربط التدريب باحتياج العمل الفعلي.", "Prepare specialists who can link training to real work needs."),
        objectives: [
          t("التمييز بين مشكلة التدريب ومشكلة النظام.", "Tell a training problem from a system problem."),
          t("جمع البيانات بالمقابلات والاستبانات.", "Collect data through interviews and surveys."),
          t("تحديد فجوات الجدارات.", "Identify competency gaps."),
          t("إعداد خطة تدريب ذات أولويات.", "Prepare a prioritised training plan."),
        ],
        start: "2027-01-24", days: 4, hours: 16, venue: hallA,
      },
      {
        id: "process-improvement",
        title: t("تبسيط الإجراءات وتحسين العمليات", "Simplifying and Improving Processes"),
        goal: t("تمكين المشاركين من إعادة تصميم الإجراءات لتكون أقصر وأوضح.", "Enable participants to redesign procedures so they are shorter and clearer."),
        objectives: [
          t("رسم خريطة الإجراء الحالي.", "Map the current process."),
          t("رصد الخطوات التي لا تضيف قيمة.", "Find steps that add no value."),
          t("تصميم إجراء محسّن واختباره.", "Design and test an improved process."),
          t("توثيق الإجراء الجديد ونشره.", "Document and roll out the new process."),
        ],
        start: "2027-04-04", days: 4, hours: 20, venue: hallB,
      },
      {
        id: "digital-transformation",
        title: t("أساسيات التحول الرقمي", "Digital Transformation Basics"),
        goal: t("بناء فهم مشترك للتحول الرقمي ودور الكوادر في إنجاحه.", "Build a shared understanding of digital transformation and the team's role in it."),
        objectives: [
          t("تقييم الجاهزية الرقمية للإدارة.", "Assess a department's digital readiness."),
          t("ترتيب الخدمات المرشحة للرقمنة.", "Prioritise services to digitise."),
          t("كتابة متطلبات المستخدم بوضوح.", "Write clear user requirements."),
          t("مراعاة خصوصية البيانات وسهولة الوصول.", "Account for data privacy and accessibility."),
        ],
        start: "2027-05-02", days: 3, hours: 15, venue: online,
      },
      {
        id: "data-for-decisions",
        title: t("تحليل البيانات لدعم القرار", "Data Analysis for Decisions"),
        goal: t("تطوير مهارة تحويل البيانات إلى معلومات تفيد متخذ القرار.", "Develop the skill of turning data into information decision-makers can use."),
        objectives: [
          t("تنظيف البيانات والتحقق من جودتها.", "Clean data and check its quality."),
          t("استخدام مقاييس إحصائية أساسية.", "Use basic statistical measures."),
          t("اختيار الرسم البياني المناسب.", "Choose the right chart."),
          t("كتابة توصية مدعومة بالأرقام.", "Write a recommendation backed by numbers."),
        ],
        start: "2027-06-13", days: 5, hours: 25, venue: lab,
      },
    ],
  },
];

export const getCategory = (id: string) => categories.find((c) => c.id === id);

export function getProgram(categoryId: string, programId: string) {
  const category = getCategory(categoryId);
  const program = category?.programs.find((p) => p.id === programId);
  return category && program ? { category, program } : undefined;
}

export type FoundProgram = NonNullable<ReturnType<typeof getProgram>>;

/** A program's short address, such as "senior/governance". It is what forms send and what gets saved. */
export const programKey = ({ category, program }: FoundProgram) => `${category.id}/${program.id}`;

export function findProgram(key: string) {
  const [categoryId, programId, ...rest] = key.split("/");
  return rest.length === 0 ? getProgram(categoryId, programId ?? "") : undefined;
}

export const findPrograms = (keys: string[]) => keys.map(findProgram).filter((p) => p !== undefined);
