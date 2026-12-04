export type MidYearRole = "owner" | "editor" | "viewer" | "manager" | "hod" | "employee";
export type MidYearWorkflowStage = "employee_draft" | "returned" | "manager_review" | "hod_endorsement" | "hr_review" | "completed";

export type MidYearKpi = { kra: string; kpi: string; actionPlan: string };
export type MidYearTraining = { competency: string; type: string; programme: string; priority: string; targetDate: string; expectedResult: string };
export type MidYearReviewData = {
  particulars: { reviewDiscussionDate: string; reviewPeriod: string };
  competencyDiscussions: string[];
  behavioralDiscussions: string[];
  kpis: MidYearKpi[];
  training: MidYearTraining[];
  acknowledgement: { employeeConfirmed: boolean; employeeDate: string; managerConfirmed: boolean; managerDate: string };
  workflow: { stage: MidYearWorkflowStage; employeeSubmittedAt: string; managerSubmittedAt: string; hodEndorsedAt: string; hrReviewedAt: string; returnReason: string; returnedAt: string };
};

export const midYearCompetencies = [
  { group: "1. Technical Ability", statement: "Demonstrates the professional and technical skills needed for the role." },
  { group: "1. Technical Ability", statement: "Reflects on work practices and makes adjustments for continuous improvement." },
  { group: "1. Technical Ability", statement: "Responds positively and flexibly to changing work demands." },
  { group: "1. Technical Ability", statement: "Understands and follows the standards, policies and procedures relevant to the role." },
  { group: "2. Outcomes and Service Focus", statement: "Focuses on results that support business KPIs and client needs." },
  { group: "2. Outcomes and Service Focus", statement: "Completes work on time, cost effectively and consistently." },
  { group: "2. Outcomes and Service Focus", statement: "Takes accountability for responsibilities and sees tasks through to completion." },
  { group: "2. Outcomes and Service Focus", statement: "Prioritises effectively across competing work demands." },
  { group: "3. People Partnerships and Teamwork", statement: "Builds positive working relationships and treats others with empathy and respect." },
  { group: "3. People Partnerships and Teamwork", statement: "Communicates effectively and adapts style to the purpose and audience." },
  { group: "3. People Partnerships and Teamwork", statement: "Contributes constructively to team goals and activities." },
  { group: "3. People Partnerships and Teamwork", statement: "Supports colleagues in managing work and time productively." },
  { group: "4. Willingness to Learn and Share Knowledge", statement: "Shows enthusiasm for learning, knowledge sharing, feedback and continuous improvement." },
  { group: "4. Willingness to Learn and Share Knowledge", statement: "Takes ownership of professional development and agreed training KPIs." },
  { group: "4. Willingness to Learn and Share Knowledge", statement: "Embraces useful technology and innovation to improve service delivery." },
  { group: "5. Management and Leadership - Managers Only", statement: "Demonstrates self-management and reflects on management practices." },
  { group: "5. Management and Leadership - Managers Only", statement: "Plans the business and manages resources effectively." },
  { group: "5. Management and Leadership - Managers Only", statement: "Values the abilities and contributions of others and supports equal opportunity." },
  { group: "5. Management and Leadership - Managers Only", statement: "Helps others organise workloads and balance team work against expected outcomes." },
  { group: "5. Management and Leadership - Managers Only", statement: "Delegates, empowers and makes decisions appropriately." },
  { group: "5. Management and Leadership - Managers Only", statement: "Builds positive relationships with the team and stakeholders." },
  { group: "5. Management and Leadership - Managers Only", statement: "Applies policies, procedures and management processes fairly and consistently." },
  { group: "5. Management and Leadership - Managers Only", statement: "Uses performance management to review learning needs." },
  { group: "5. Management and Leadership - Managers Only", statement: "Shows a positive and flexible attitude to change." },
] as const;

export const midYearBehaviors = [
  { title: "Good attendance and punctuality", statement: "Discuss attendance, punctuality, reliability and ownership of assigned work." },
  { title: "Responsiveness in assigned tasks", statement: "Discuss follow-through, prompt responses, reliability and ways of getting the job done." },
  { title: "Passionate at work", statement: "Discuss constructive work behaviours, commitment and participation in relevant meetings." },
  { title: "Works well with others", statement: "Discuss cooperation, morale, respectful conduct and avoidance of workplace conflict or rumours." },
] as const;

export function createDefaultMidYearReview(): MidYearReviewData {
  return {
    particulars: { reviewDiscussionDate: "", reviewPeriod: "" },
    competencyDiscussions: midYearCompetencies.map(() => ""),
    behavioralDiscussions: midYearBehaviors.map(() => ""),
    kpis: Array.from({ length: 5 }, () => ({ kra: "", kpi: "", actionPlan: "" })),
    training: Array.from({ length: 3 }, () => ({ competency: "", type: "", programme: "", priority: "", targetDate: "", expectedResult: "" })),
    acknowledgement: { employeeConfirmed: false, employeeDate: "", managerConfirmed: false, managerDate: "" },
    workflow: { stage: "employee_draft", employeeSubmittedAt: "", managerSubmittedAt: "", hodEndorsedAt: "", hrReviewedAt: "", returnReason: "", returnedAt: "" },
  };
}

export function normalizeMidYearReview(value: unknown): MidYearReviewData {
  const defaults = createDefaultMidYearReview();
  if (!value || typeof value !== "object" || Array.isArray(value)) return defaults;
  const stored = value as Partial<MidYearReviewData>;
  const particulars = stored.particulars && typeof stored.particulars === "object" ? stored.particulars : defaults.particulars;
  const acknowledgement = stored.acknowledgement && typeof stored.acknowledgement === "object" ? stored.acknowledgement : defaults.acknowledgement;
  const workflow = stored.workflow && typeof stored.workflow === "object" ? stored.workflow : defaults.workflow;
  const textList = (source: unknown, length: number) => Array.from({ length }, (_, index) => typeof (source as unknown[])?.[index] === "string" ? (source as string[])[index] : "");
  return {
    particulars: { reviewDiscussionDate: particulars.reviewDiscussionDate || "", reviewPeriod: particulars.reviewPeriod || "" },
    competencyDiscussions: textList(stored.competencyDiscussions, midYearCompetencies.length),
    behavioralDiscussions: textList(stored.behavioralDiscussions, midYearBehaviors.length),
    kpis: Array.from({ length: Math.max(5, stored.kpis?.length || 0) }, (_, index) => ({ ...defaults.kpis[index % defaults.kpis.length], ...(stored.kpis?.[index] || {}) })),
    training: Array.from({ length: Math.max(3, stored.training?.length || 0) }, (_, index) => ({ ...defaults.training[index % defaults.training.length], ...(stored.training?.[index] || {}) })),
    acknowledgement: {
      employeeConfirmed: !!acknowledgement.employeeConfirmed,
      employeeDate: acknowledgement.employeeDate || "",
      managerConfirmed: !!acknowledgement.managerConfirmed,
      managerDate: acknowledgement.managerDate || "",
    },
    workflow: {
      stage: ["employee_draft","returned","manager_review","hod_endorsement","hr_review","completed"].includes(workflow.stage) ? workflow.stage : "employee_draft",
      employeeSubmittedAt: workflow.employeeSubmittedAt || "",
      managerSubmittedAt: workflow.managerSubmittedAt || "",
      hodEndorsedAt: workflow.hodEndorsedAt || "",
      hrReviewedAt: workflow.hrReviewedAt || "",
      returnReason: workflow.returnReason || "",
      returnedAt: workflow.returnedAt || "",
    },
  };
}

export function restrictMidYearChanges(currentValue: unknown, incomingValue: unknown, role: MidYearRole): MidYearReviewData {
  const current = normalizeMidYearReview(currentValue);
  if (role === "viewer" || role === "hod") return current;
  const incoming = normalizeMidYearReview(incomingValue);
  incoming.workflow = current.workflow;
  if (role === "employee") {
    incoming.acknowledgement.managerConfirmed = current.acknowledgement.managerConfirmed;
    incoming.acknowledgement.managerDate = current.acknowledgement.managerDate;
  }
  if (role === "manager") {
    incoming.acknowledgement.employeeConfirmed = current.acknowledgement.employeeConfirmed;
    incoming.acknowledgement.employeeDate = current.acknowledgement.employeeDate;
  }
  return incoming;
}

export function mergeMidYearReviewIntoForm(currentForm: unknown, review: MidYearReviewData): Record<string,unknown> {
  const yearEndData=currentForm&&typeof currentForm==="object"&&!Array.isArray(currentForm)?currentForm as Record<string,unknown>:{};
  return {...yearEndData,midYearReview:review};
}
