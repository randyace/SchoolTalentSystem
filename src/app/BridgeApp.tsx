// ─────────────────────────────────────────────────────────────────────────────
// CI4 ↔ Figma Bridge — mounts authentic submodule screens only.
// No invented CSS. window.__STS_BRIDGE__ injected by layouts/figma.php
// ─────────────────────────────────────────────────────────────────────────────
import React from "react";
import { Frame02_AppShell } from "./components/erp/Frame02_AppShell";
import { readPreferredAcademicYear, writePreferredAcademicYear } from "./components/erp/academicYear";
import { Screen_StudentProfile } from "./components/erp/Screen_StudentProfile";
import { Screen_StudentsbyYear } from "./components/erp/Screen_StudentsbyYear";
import { Screen_ClassList } from "./components/erp/Screen_ClassList";
import { Screen_DynamicGroupForm } from "./components/erp/Screen_DynamicGroupForm";
import { Screen_DynamicGroupList } from "./components/erp/Screen_DynamicGroupList";
import { Screen_Subjects } from "./components/erp/Screen_Subjects";
import { Screen_DataImport } from "./components/erp/Screen_DataImport";
import { Screen_ApprovalInbox } from "./components/erp/Screen_ApprovalInbox";
import { Screen_StudentCertSubmit } from "./components/erp/Screen_StudentCertSubmit";
import { Screen_TalentFilter } from "./components/erp/Screen_TalentFilter";
import { Screen_ExemplarLibrary } from "./components/erp/Screen_ExemplarLibrary";
import { Screen_BatchOCR } from "./components/erp/Screen_BatchOCR";
import { Screen_BulkGroupAward } from "./components/erp/Screen_BulkGroupAward";
import { Screen_CertificateTemplates } from "./components/erp/Screen_CertificateTemplates";
import { Screen_Achievements } from "./components/erp/Screen_Achievements";
import { Screen_SystemSettings } from "./components/erp/Screen_SystemSettings";
import { Screen_ActivityCategories } from "./components/erp/Screen_ActivityCategories";
import { Screen_Departments } from "./components/erp/Screen_Departments";
import { Screen_TierMapping } from "./components/erp/Screen_TierMapping";
import { Screen_AcornEngine } from "./components/erp/Screen_AcornEngine";
import { Screen_ConductTypes } from "./components/erp/Screen_ConductTypes";
import { Screen_RolesPositions } from "./components/erp/Screen_RolesPositions";
import { Screen_AIDataAssistant } from "./components/erp/Screen_AIDataAssistant";
import { Screen_AIWritingWorkspace } from "./components/erp/Screen_AIWritingWorkspace";
import { Screen_PromptPortal, type PromptProfile } from "./components/erp/Screen_PromptPortal";
import { Screen_SystemAdminHome } from "./components/erp/Screen_SystemAdminHome";
import { Screen_APIDocs } from "./components/erp/Screen_APIDocs";
import { Screen_APIAutomation } from "./components/erp/Screen_APIAutomation";
import { Frame03_ActivityTable } from "./components/erp/Frame03_ActivityTable";
import { Screen_ActivityForm } from "./components/erp/Screen_ActivityForm";
import { Screen_ActivityRoster } from "./components/erp/Screen_ActivityRoster";
import { Screen_ActivityWalkIns } from "./components/erp/Screen_ActivityWalkIns";
import { Screen_ActivityAttendance } from "./components/erp/Screen_ActivityAttendance";
import { Screen_ScoreEntry } from "./components/erp/Screen_ScoreEntry";
import { Screen_Assessments } from "./components/erp/Screen_Assessments";
import { Screen_TermWeightings } from "./components/erp/Screen_TermWeightings";
import { Screen01_Dashboard } from "./components/lalp/Screen01_Dashboard";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Screen_StudentBatchCreate } from "./components/erp/Screen_StudentBatchCreate";
import { Screen_ClassDetails } from "./components/erp/Screen_ClassDetails";
import { Screen_AccountProfile } from "./components/erp/Screen_AccountProfile";
import { Screen_DevRouteLabelShowcase } from "./components/erp/Screen_DevRouteLabelShowcase";
import { Screen_ClubManagement, ClubRosterView } from "./components/erp/Screen_ClubManagement";
import { Screen_GroupProjects } from "./components/erp/Screen_GroupProjects";
import { Screen_ProjectGroups } from "./components/erp/Screen_ProjectGroups";
import { Screen_RoleAnchoring } from "./components/erp/Screen_RoleAnchoring";
import { Screen_SystemUserList, Screen_SystemUserSecurity } from "./components/erp/Screen_SystemUserList";
import { Screen_AuditLog } from "./components/erp/Screen_AuditLog";
import { Screen_PhpContent, type PhpContentAssets } from "./components/erp/Screen_PhpContent";

export type StsBridgePage =
  | "dashboard"
  | "students"
  | "student-create"
  | "student-profile"
  | "class"
  | "class-details"
  | "roster-import"
  | "dynamic-group"
  | "dynamic-group-create"
  | "subjects"
  | "activities"
  | "activity-form"
  | "activity-roster"
  | "activity-walkins"
  | "activity-attendance"
  | "approvals"
  | "student-cert-submit"
  | "achievements"
  | "achievement-review"
  | "certificates"
  | "certificate-bulk"
  | "certificate-templates"
  | "talent"
  | "exemplar-library"
  | "ai-assistant"
  | "ai-workspace"
  | "prompt-portal"
  | "settings"
  | "system-settings"
  | "activity-categories"
  | "departments"
  | "tier-mapping"
  | "acorn-engine"
  | "conduct-types"
  | "roles-positions"
  | "dev-routes"
  | "account-profile"
  | "api-docs"
  | "api-automation"
  | "scores"
  | "assessments"
  | "term-weightings"
  | "staff"
  | "system-users"
  | "system-user-security"
  | "audit-logs"
  | "clubs"
  | "club-roster"
  | "projects"
  | "project-groups"
  | "role-anchoring";

export interface StsBridgeConfig {
  page: StsBridgePage;
  activeNavId?: string;
  title?: string;
  /** Legacy CI4 HTML fragment rendered inside AppShell (no second layout). */
  htmlContent?: string;
  phpAssets?: PhpContentAssets;
  currentUser?: {
    id?: number;
    name?: string;
    email?: string;
    role?: string;
    googleId?: string | null;
    avatarUrl?: string | null;
  } | null;
  logoutUrl?: string;
  profileUrl?: string;
  flashSuccess?: string;
  flashError?: string;
  flashMessage?: string;
  storeUrl?: string;
  saveUrl?: string;
  matrixUrl?: string;
  subjectId?: number | null;
  form?: string | null;
  matrix?: Record<string, unknown> | null;
  academicYear?: string;
  academicYearExplicit?: boolean;
  academicYears?: string[];
  /** 1.F.1 Data Import wizard */
  modules?: unknown[];
  parseUrl?: string;
  validateUrl?: string;
  executeUrl?: string;
  templateUrl?: string;
  sampleUrl?: string;
  acornRecalcUrl?: string;
  filterForm?: string;
  nextIdStart?: number;
  classProfile?: {
    id: string;
    name: string;
    classCode: string;
    form: string;
    form_teacher_id?: number | null;
    form_teacher_en: string;
    form_teacher_zh_hk: string;
    formTeacher: string;
    headcount: number;
    academic_year: string;
    updateUrl: string;
    room?: string;
  };
  profile?: {
    student_id: string;
    internal_id?: number;
    name_zh_hk?: string;
    name_en?: string;
    class_name?: string;
    class_code?: string;
    class_number?: number | null;
    system_tier?: string;
    custom_title?: string;
    status?: string;
    status_raw?: string;
    academic_year?: string;
    pdpo_token?: string;
  };
  holistic?: import("./components/erp/Screen_StudentProfile").HolisticBridgePayload;
  acornDims?: Array<Record<string, unknown>>;
  students?: Array<{
    id: string;
    chName: string;
    enName: string;
    form: string;
    classCode: string;
    classNum: number;
    status: "active" | "repeat" | "left" | "suspended";
    isRepeat: boolean;
    pendingAwards: number;
    aiAlert: "none" | "attendance" | "academic" | "both";
  }>;
  /** Distinct form codes from DB for cascading filters */
  forms?: string[];
  /** Initial Class filter (e.g. from Open Roster deep-link) */
  filterClass?: string;
  /** Full class catalog for cascading Form → Class dropdowns */
  classCatalog?: Array<{
    id: number;
    name: string;
    form: string;
    classCode: string;
  }>;
  classes?: Array<{
    id: string;
    classCode: string;
    form: string;
    formTeacher: string;
    headcount: number;
    activeActivities: number;
    room: string;
    name?: string;
    academic_year?: string;
    student_count?: number;
  }>;
  /** Dynamic Group listing */
  groups?: Array<{
    id: number;
    academic_year: string;
    form: string;
    name: string;
    subject_area: string;
    teacher_en?: string;
    teacher_zh_hk?: string;
    teacher: string;
    student_count: number;
    origin_classes: string[];
  }>;
  subjectAreas?: string[];
  filterSubject?: string;
  createUrl?: string;
  datatableUrl?: string;
  listUrl?: string;
  lockedForm?: string;
  formLocked?: boolean;
  validateMembersUrl?: string;
  studentsByFormUrl?: string;
  subjectFormsUrl?: string;
  toggleUrl?: string;
  storeUrl?: string;
  groupId?: number | null;
  initialGroup?: {
    id: number;
    name: string;
    form: string;
    academic_year: string;
    subject_area: string;
    teacher_id?: number | null;
    teacher_en: string;
    teacher_zh_hk: string;
  } | null;
  initialMembers?: Array<{
    pk: number;
    student_id: string;
    name: string;
    name_zh_hk?: string;
    name_en?: string;
    class_name: string;
    form?: string;
  }>;
  teachers?: Array<{
    id: string | number;
    name?: string;
    name_en?: string;
    name_zh_hk?: string;
    label: string;
    role?: string;
  }>;
  subjects?: Array<{
    id: string | number;
    dbId?: number;
    code: string;
    zhName?: string;
    enName?: string;
    name_zh_hk?: string;
    name_en?: string;
    kla: string;
    label?: string;
    levels?: string[];
    offered_forms?: string[];
    status?: "active" | "paused" | string;
    allow_dynamic_grouping?: boolean;
    acorn_ids?: number[];
    kla_id?: number | null;
    kla_color?: string | null;
  }>;
  klas?: Array<{
    id: number;
    name_en: string;
    name_zh_hk: string;
    theme_color?: string | null;
    label?: string;
  }>;
  acorns?: Array<{
    id: number;
    code: string;
    name_en: string;
    name_zh_hk: string;
    description?: string | null;
  }>;
  storeUrl?: string;
  updateUrl?: string;
  editUrlBase?: string;
  scanUrl?: string;
  schedulesUrlBase?: string;
  activities?: any[];
  activityId?: number | null;
  initialActivity?: any;
  targetForms?: string[];
  achievementLevels?: any[];
  enrollmentCount?: number;
  walkInCount?: number;
  walkInsUrl?: string;
  walkIns?: any[];
  attendanceUrl?: string;
  groupedRecords?: Record<string, any[]>;
  schedules?: Array<{ id: number; label: string; label_en?: string; date?: string }>;
  rosterLoadUrl?: string;
  totalCount?: number;
  enrollUrl?: string;
  rosterUrl?: string;
  activityName?: string;
  students?: any[];
  candidates?: any[];
  addUrl?: string;
  bulkAddUrl?: string;
  updateEnrollmentUrl?: string;
  eligibleTabs?: any[];
  editUrl?: string;
  saveUrl?: string;
  terms?: Array<{ value: string; label: string }>;
  assessmentItems?: Array<{ value: string; label: string; name_en?: string }>;
  assessmentsUrl?: string;
  importUrl?: string;
  lockUrl?: string;
  isAdmin?: boolean;
  canUnlock?: boolean;
  logsUrl?: string;
  exportUrl?: string;
  syncUrl?: string;
  defaultDateFrom?: string;
  defaultDateTo?: string;
  actionTypes?: string[];
  statuses?: string[];
  assessments?: any[];
  assessmentId?: number | null;
  initialAssessment?: any;
  openForm?: boolean;
  deleteUrl?: string;
  listUrl?: string;
  createUrl?: string;
  staff?: any[];
  staffId?: number | null;
  initialStaff?: any;
  clubs?: any[];
  summary?: { clubCount?: number; memberCount?: number; eventCount?: number; categoryCount?: number };
  rosterUrlBase?: string;
  club?: any;
  members?: any[];
  acornIds?: number[];
  updateRoleUrl?: string;
  removeUrl?: string;
  projects?: any[];
  kanban?: { draft?: any[]; active?: any[]; completed?: any[] };
  projectId?: number | null;
  initialProject?: any;
  groupsUrlBase?: string;
  generateScaffoldUrl?: string;
  randomizeUrl?: string;
  moveStudentUrl?: string;
  targetForms?: string[];
  projectTitle?: string;
  form?: string;
  groups?: any[];
  assignedIds?: number[];
  createGroupUrl?: string;
  assignUrl?: string;
  removeUrl?: string;
  /** Bulk certificate generator */
  studentsUrlBase?: string;
  /** Talent pool students API */
  studentsUrl?: string;
  generatePdfUrl?: string;
  /** Achievement review workstation (Screen_BatchOCR) */
  batchTitle?: string;
  activityLabel?: string;
  certs?: any[];
  initialCertIndex?: number;
  uploadUrl?: string;
  extractUrl?: string;
  aiQueueStatusUrl?: string;
  saveUrlBase?: string;
  draftUrl?: string;
  searchStudentsUrl?: string;
  environmentLevelsUrl?: string;
  tierRolesUrl?: string;
  /** ACORN system config admin pages */
  tiersUrl?: string;
  manifestUrl?: string;
  diagnoseUrl?: string;
  recalcUrl?: string;
  autoBindUrl?: string;
  initialDiagnosis?: unknown;
  manifest?: import("./components/erp/Screen_AcornEngine").AcornEngineManifest;
  conductTypesUrl?: string;
  rolesUrl?: string;
  /** AI Data Assistant */
  sessionsUrl?: string;
  sendUrl?: string;
  exportDataUrl?: string;
  exportSessionUrl?: string;
  importSessionUrl?: string;
  modelName?: string;
  initialSessionId?: number | null;
  /** AI Copywriting Workspace */
  documentsUrl?: string;
  generateUrl?: string;
  rewritePartialUrl?: string;
  saveVersionUrl?: string;
  uploadContextUrl?: string;
  studentContextUrl?: string;
  /** System User Management */
  systemUsersUrl?: string;
  securityDetailUrl?: string;
  userId?: number | null;
  metadataUrl?: string;
  /** From system_settings (Settings UI) */
  schoolLogoUrl?: string;
  schoolLogoPath?: string;
  principalName?: string;
  principalTitle?: string;
  schoolName?: string;
  schoolNameEn?: string;
  schoolDisplayName?: string;
  signatureLine?: string;
  customFields?: Array<{ id: number; field_name: string; display_label: string }>;
  customFieldsUrl?: string;
  previewUrlBase?: string;
  templateId?: number | null;
  templateTitle?: string;
  saveTemplateUrl?: string;
  bgImageUrl?: string;
  initialConfig?: Record<string, unknown> | null;
  /** Certificate template library */
  templates?: Array<{ id: number; title: string; activity_label?: string; updated_at?: string }>;
  cloneUrlBase?: string;
  deleteUrlBase?: string;
  editUrlBase?: string;
  csrfName?: string;
  csrfHash?: string;
  /** 1.F.3 Prompt Portal */
  profiles?: PromptProfile[];
  serverStatus?: { connected?: boolean; model?: string; endpoint?: string };
  profileUrl?: string;
  testUrl?: string;
  statusUrl?: string;
  saveUrl?: string;
  /** Achievement batch listing */
  batches?: Array<{
    id: number;
    title: string;
    activity_label?: string;
    total_files?: number;
    reviewed_count?: number;
    status?: string;
  }>;
}

declare global {
  interface Window {
    __STS_BRIDGE__?: StsBridgeConfig;
  }
}

function go(path: string) {
  window.location.href = path;
}

function resolveBridgeAcademicYear(config?: StsBridgeConfig): string {
  const bridge = config || (typeof window !== "undefined" ? (window.__STS_BRIDGE__ as StsBridgeConfig | undefined) : undefined);
  const years = Array.isArray(bridge?.academicYears) ? bridge!.academicYears! : [];
  const serverYear = (bridge?.academicYear || "").trim();
  const explicit = !!bridge?.academicYearExplicit;

  let urlYear = "";
  if (typeof window !== "undefined") {
    try {
      const sp = new URLSearchParams(window.location.search);
      urlYear = (sp.get("academic_year") || sp.get("year") || "").trim();
    } catch {
      /* ignore */
    }
  }

  let chosen = "";
  if (urlYear) {
    chosen = urlYear;
  } else if (explicit && serverYear) {
    chosen = serverYear;
  } else {
    const preferred = readPreferredAcademicYear();
    if (preferred && (years.length === 0 || years.includes(preferred))) {
      chosen = preferred;
    } else if (serverYear) {
      chosen = serverYear;
    } else if (years.length > 0) {
      chosen = years[0];
    } else {
      chosen = "2026/27";
    }
  }

  if (chosen && chosen !== "all" && (urlYear || explicit || !readPreferredAcademicYear())) {
    writePreferredAcademicYear(chosen);
  }
  return chosen;
}

function shell(navId: string, children: React.ReactNode, config?: StsBridgeConfig) {
  const bridge = config || (window.__STS_BRIDGE__ as StsBridgeConfig | undefined);
  const user = config?.currentUser || bridge?.currentUser || null;
  const logoutUrl = config?.logoutUrl || bridge?.logoutUrl || "/logout";
  const profileUrl = config?.profileUrl || bridge?.profileUrl || "/profile";
  const role = (user?.role || "").toLowerCase();
  const schoolName = config?.schoolName || bridge?.schoolName || bridge?.schoolDisplayName || "示範中學";
  const schoolNameEn = config?.schoolNameEn || bridge?.schoolNameEn || "Demo Secondary School";
  const academicYear = resolveBridgeAcademicYear(config || bridge);
  return (
    <Frame02_AppShell
      activeNavId={navId}
      currentUser={user}
      logoutUrl={logoutUrl}
      profileUrl={profileUrl}
      isAdmin={role === "admin" || role === "super_admin"}
      schoolName={schoolName}
      schoolNameEn={schoolNameEn}
      academicYear={academicYear}
    >
      <ErrorBoundary title="畫面載入錯誤">{children}</ErrorBoundary>
    </Frame02_AppShell>
  );
}

export const BridgeApp: React.FC<{ config: StsBridgeConfig }> = ({ config }) => {
  const nav = config.activeNavId;
  const activeYear = resolveBridgeAcademicYear(config);
  const wrap = (navId: string, children: React.ReactNode) => shell(navId, children, config);

  switch (config.page) {
    case "student-profile":
      return wrap(nav || "students-by-year", (
        <Screen_StudentProfile
          studentId={config.profile?.student_id || "unknown"}
          onBack={() => go("/students")}
          routeSource="roster"
          schoolName={config.schoolDisplayName || config.schoolName || "示範中學"}
          schoolNameEn={config.schoolNameEn || "Demo Secondary School"}
          holistic={config.holistic ?? null}
          profileMeta={config.profile ? {
            student_id: config.profile.student_id,
            name_zh_hk: config.profile.name_zh_hk,
            name_en: config.profile.name_en,
            class_name: config.profile.class_name,
            class_number: config.profile.class_number ?? null,
            system_tier: config.profile.system_tier,
            status: config.profile.status,
            status_raw: config.profile.status_raw,
            academic_year: config.profile.academic_year,
            pdpo_token: config.profile.pdpo_token,
          } : null}
        />
      ));

    case "students":
      return wrap(nav || "students-by-year", (
        <Screen_StudentsbyYear
          lang="zh-HK"
          students={config.students}
          forms={config.forms}
          classCatalog={config.classCatalog}
          flashSuccess={config.flashSuccess}
          academicYear={config.academicYear}
          academicYears={config.academicYears}
          initialClassFilter={config.filterClass}
          onViewStudent={(id) => go(`/students/details/${encodeURIComponent(id)}`)}
        />
      ));

    case "student-create":
      return wrap(nav || "students-by-year", (
        <Screen_StudentBatchCreate
          classCatalog={config.classCatalog}
          academicYear={activeYear}
          storeUrl={config.storeUrl || "/students/store"}
          cancelUrl="/students"
          flashError={config.flashError}
          nextIdStart={config.nextIdStart ?? 100000}
        />
      ));

    case "class":
      return wrap(nav || "class-list", (
        <Screen_ClassList
          lang="zh-HK"
          classes={config.classes}
          forms={config.forms}
          academicYears={config.academicYears}
          academicYear={config.academicYear || ""}
          filterForm={config.filterForm || "全部"}
          onViewStudent={(id) => go(`/students/details/${encodeURIComponent(id)}`)}
        />
      ));

    case "class-details":
      return wrap(nav || "class-list", (
        <Screen_ClassDetails
          profile={config.classProfile || {
            id: "0",
            name: "",
            classCode: "",
            form: "",
            form_teacher_id: null,
            form_teacher_en: "",
            form_teacher_zh_hk: "",
            formTeacher: "",
            headcount: 0,
            academic_year: activeYear,
            updateUrl: "/classes",
          }}
          students={config.students}
          teachers={(config.teachers as any) || []}
          academicYears={config.academicYears}
          academicYear={config.academicYear}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "roster-import":
      return wrap(nav || "data-import", (
        <Screen_DataImport
          modules={(config.modules as any) || undefined}
          parseUrl={config.parseUrl || "/admin/data-import/parse-preview"}
          validateUrl={config.validateUrl || "/admin/data-import/validate"}
          executeUrl={config.executeUrl || "/admin/data-import/execute"}
          templateUrl={config.templateUrl || "/admin/data-import/template"}
          sampleUrl={config.sampleUrl || "/admin/data-import/sample"}
          acornRecalcUrl={config.acornRecalcUrl || "/admin/acorn-engine"}
          academicYear={activeYear}
          broadsheetAnalyzeUrl={(config as any).broadsheetAnalyzeUrl || "/api/data-import/broadsheet/analyze"}
          broadsheetExecuteUrl={(config as any).broadsheetExecuteUrl || "/api/data-import/broadsheet/execute"}
          broadsheetBatchesUrl={(config as any).broadsheetBatchesUrl || "/api/data-import/broadsheet/batches"}
          clubAnalyzeUrl={(config as any).clubAnalyzeUrl || "/api/data-import/clubs/analyze"}
          clubExecuteUrl={(config as any).clubExecuteUrl || "/api/data-import/clubs/execute"}
          clubBatchesUrl={(config as any).clubBatchesUrl || "/api/data-import/clubs/batches"}
          namelistAnalyzeUrl={(config as any).namelistAnalyzeUrl || "/api/data-import/students/analyze-marksheet"}
          namelistExecuteUrl={(config as any).namelistExecuteUrl || "/api/data-import/students/execute-marksheet"}
          namelistBatchesUrl={(config as any).namelistBatchesUrl || "/api/data-import/students/batches"}
          namelistSearchUrl={(config as any).namelistSearchUrl || "/api/data-import/students/search"}
          groupAnalyzeUrl={(config as any).groupAnalyzeUrl || "/api/data-import/groups/analyze"}
          groupExecuteUrl={(config as any).groupExecuteUrl || "/api/data-import/groups/execute"}
          groupBatchesUrl={(config as any).groupBatchesUrl || "/api/data-import/groups/batches"}
          activityAnalyzeUrl={(config as any).activityAnalyzeUrl || "/api/data-import/activities/analyze"}
          activityExecuteUrl={(config as any).activityExecuteUrl || "/api/data-import/activities/execute"}
          activityBatchesUrl={(config as any).activityBatchesUrl || "/api/data-import/activities/batches"}
          systemResetPreviewUrl={(config as any).systemResetPreviewUrl || "/api/admin/system-reset/preview"}
          systemResetExecuteUrl={(config as any).systemResetExecuteUrl || "/api/admin/system-reset/execute"}
          currentUserRole={(config as any).currentUserRole || ""}
          initialModule={(() => {
            const fromConfig = (config as any).initialModule as string | undefined;
            if (fromConfig) return fromConfig as any;
            if (typeof window === "undefined") return undefined;
            const raw = (new URLSearchParams(window.location.search).get("module") || "").toLowerCase();
            if (raw === "students" || raw === "student") return "students";
            if (raw === "groups" || raw === "classes" || raw === "group" || raw === "class") return "classes";
            if (raw === "scores" || raw === "score" || raw === "broadsheet") return "scores";
            if (raw === "activities" || raw === "activity") return "activities";
            if (raw === "clubs" || raw === "club") return "clubs";
            if (raw === "pbl" || raw === "projects" || raw === "project") return "projects";
            return undefined;
          })()}
        />
      ));

    case "dynamic-group":
      return wrap(nav || "dynamic-groups", (
        <Screen_DynamicGroupList
          groups={config.groups}
          academicYears={config.academicYears}
          academicYear={activeYear}
          forms={config.forms}
          subjectAreas={config.subjectAreas}
          filterForm={config.filterForm || "全部"}
          filterSubject={config.filterSubject || "全部"}
          createUrl={config.createUrl || "/dynamic-group/create"}
          smartImportUrl={config.smartImportUrl || "/dynamic-group/smart-import"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "dynamic-group-create":
      return wrap(nav || "dynamic-groups", (
        <Screen_DynamicGroupForm
          lockedForm={config.lockedForm || config.initialGroup?.form || ""}
          forms={config.forms}
          academicYear={activeYear}
          subjects={(config.subjects || []).map((s: any) => ({
            id: Number(s.id || s.dbId || 0),
            code: s.code,
            name_en: s.name_en || s.enName || "",
            name_zh_hk: s.name_zh_hk || s.zhName || "",
            kla: s.kla || "",
            allow_dynamic_grouping: !!s.allow_dynamic_grouping,
            offered_forms: s.offered_forms || s.levels || [],
            label: s.label || `${s.code} — ${s.name_zh_hk || s.zhName || ""} / ${s.name_en || s.enName || ""}`,
          }))}
          teachers={config.teachers || []}
          studentsByFormUrl={config.studentsByFormUrl || "/students/by-form"}
          subjectFormsUrl={config.subjectFormsUrl || "/dynamic-group/subject-forms"}
          validateMembersUrl={config.validateMembersUrl || "/dynamic-group/validate-members"}
          storeUrl={config.storeUrl || "/dynamic-group/store"}
          listUrl={config.listUrl || "/dynamic-group"}
          groupId={config.groupId ?? null}
          initialGroup={config.initialGroup ?? null}
          initialMembers={config.initialMembers || []}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "subjects":
      return wrap(nav || "subjects", (
        <Screen_Subjects
          lang="zh-HK"
          academicYear={activeYear}
          subjects={config.subjects as any}
          klas={config.klas as any}
          acorns={config.acorns as any}
          startCreating={!!(config as any).startCreating}
          toggleUrl={config.toggleUrl || "/subjects/toggle-dynamic-grouping"}
          storeUrl={config.storeUrl || "/subjects/store"}
          updateUrl={config.updateUrl || "/subjects/update"}
        />
      ));

    case "scores":
      return wrap(nav || "score-entry", (
        <Screen_ScoreEntry
          lang="zh-HK"
          academicYear={config.academicYear}
          classes={(config.classes as any) || []}
          subjects={(config.subjects as any) || []}
          terms={config.terms}
          rosterUrl={config.rosterUrl || "/scores/roster"}
          saveUrl={config.saveUrl || "/scores/batch-update"}
          assessmentsUrl={config.assessmentsUrl || "/scores/assessments"}
          importUrl={config.importUrl || "/scores/import"}
          lockUrl={config.lockUrl || "/scores/lock"}
          isAdmin={!!config.isAdmin}
          canUnlock={!!config.canUnlock}
        />
      ));

    case "assessments":
      return wrap(nav || "assessments", (
        <Screen_Assessments
          assessments={(config.assessments as any) || []}
          subjects={(config.subjects as any) || []}
          terms={config.terms}
          forms={config.forms}
          academicYear={config.academicYear}
          academicYears={config.academicYears}
          openForm={!!config.openForm}
          assessmentId={config.assessmentId ?? null}
          initialAssessment={config.initialAssessment}
          storeUrl={config.storeUrl || "/assessments/store"}
          updateUrl={config.updateUrl || "/assessments/update"}
          deleteUrl={config.deleteUrl || "/assessments/delete"}
          listUrl={config.listUrl || "/assessments"}
          createUrl={config.createUrl || "/assessments/create"}
          editUrlBase={config.editUrlBase || "/assessments/edit"}
          smartImportUrl={config.smartImportUrl || "/assessments/smart-import"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "term-weightings":
      return wrap(nav || "subjects", (
        <Screen_TermWeightings
          subjects={(config.subjects as any) || []}
          subjectId={config.subjectId ?? null}
          academicYear={activeYear}
          form={config.form ?? null}
          matrix={(config.matrix as any) || null}
          saveUrl={config.saveUrl || "/term-weightings/save"}
          matrixUrl={config.matrixUrl || "/term-weightings/matrix"}
          flashMessage={config.flashMessage || config.flashSuccess || null}
        />
      ));

    case "account-profile":
      return wrap(
        nav || "account-profile",
        <Screen_AccountProfile
          account={(config as any).account ?? null}
          googleConfigured={(config as any).googleConfigured ?? true}
          bindGoogleUrl={(config as any).bindGoogleUrl || "/auth/google/login"}
          unbindGoogleUrl={(config as any).unbindGoogleUrl || "/profile/unbind-google"}
          updateProfileUrl={(config as any).updateProfileUrl || "/profile/update"}
          changePasswordUrl={(config as any).changePasswordUrl || "/profile/change-password"}
          dashboardUrl={(config as any).dashboardUrl || "/dashboard"}
          logoutUrl={config.logoutUrl || "/logout"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />,
      );

    case "dev-routes":
      return wrap(nav || "dev-routes", <Screen_DevRouteLabelShowcase />);

    case "staff":
      return wrap(
        nav || "roles-positions",
        <Screen_RolesPositions
          rolesUrl={config.rolesUrl || "/api/system-config/roles"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "system-users":
      return wrap(
        nav || "system-users",
        <Screen_SystemUserList
          systemUsersUrl={config.systemUsersUrl || "/api/system-users"}
          storeUrl={config.storeUrl || "/api/system-users/store"}
          securityDetailUrl={config.securityDetailUrl || "/admin/system-users"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "system-user-security":
      return wrap(
        nav || "system-users",
        <Screen_SystemUserSecurity
          userId={config.userId ?? null}
          listUrl={config.listUrl || "/admin/system-users"}
          systemUsersUrl={config.systemUsersUrl || "/api/system-users"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "clubs":
      return wrap(nav || "club-management", (
        <Screen_ClubManagement
          clubs={config.clubs || []}
          summary={config.summary}
          academicYear={activeYear}
          rosterUrlBase={config.rosterUrlBase || "/clubs/roster"}
          storeUrl={config.storeUrl || "/clubs"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "club-roster":
      return wrap(nav || "club-management", (
        <ClubRosterView
          club={config.club || { id: 0, zhName: "", enName: "", category: "arts", teacher: "—", memberCount: 0, ongoingEvents: 0, founded: "" }}
          onBack={() => go(config.listUrl || "/clubs")}
          members={config.members || []}
          teachers={(config.teachers as any) || []}
          acorns={config.acorns || []}
          acornWeights={(config.acornWeights as any) || (config.club as any)?.acornWeights || {}}
          achievementLevels={(config.achievementLevels as any) || []}
          achievementLevelId={config.achievementLevelId ?? (config.club as any)?.achievementLevelId ?? null}
          roleTitles={(config.roleTitles as any) || undefined}
          academicYear={activeYear}
          eligibleTabs={config.eligibleTabs || []}
          updateUrl={config.updateUrl || ""}
          addUrl={config.addUrl || ""}
          bulkAddUrl={config.bulkAddUrl || ""}
          smartImportUrl={config.smartImportUrl || ""}
          updateRoleUrl={config.updateRoleUrl || ""}
          removeUrl={config.removeUrl || ""}
          scanUrl={config.scanUrl || "/api/attendance/scan"}
          walkInCount={config.walkInCount ?? 0}
          walkInsUrl={config.walkInsUrl || ""}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "projects":
      return wrap(nav || "group-projects", (
        <Screen_GroupProjects
          projects={config.projects || []}
          subjects={(config.subjects as any) || []}
          acorns={config.acorns || []}
          teachers={(config.teachers as any) || []}
          academicYear={activeYear}
          openForm={!!config.openForm}
          projectId={config.projectId ?? null}
          initialProject={config.initialProject}
          storeUrl={config.storeUrl || "/projects"}
          updateUrl={config.updateUrl || "/projects/update"}
          listUrl={config.listUrl || "/projects"}
          groupsUrlBase={config.groupsUrlBase || "/projects/groups"}
          generateScaffoldUrl={config.generateScaffoldUrl || "/projects/generate-scaffold"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "project-groups":
      return wrap(nav || "group-projects", (
        <Screen_ProjectGroups
          projectId={config.projectId ?? null}
          projectTitle={config.projectTitle || ""}
          form={config.form || ""}
          targetForms={(config.targetForms as any) || []}
          academicYear={activeYear}
          groups={config.groups || []}
          eligibleTabs={config.eligibleTabs || []}
          assignedIds={config.assignedIds || []}
          listUrl={config.listUrl || "/projects"}
          createGroupUrl={config.createGroupUrl || ""}
          assignUrl={config.assignUrl || ""}
          removeUrl={config.removeUrl || ""}
          randomizeUrl={config.randomizeUrl || ""}
          moveStudentUrl={config.moveStudentUrl || ""}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "role-anchoring":
      return wrap(nav || "role-anchoring", (
        <Screen_RoleAnchoring
          academicYear={activeYear}
          initialGroupId={(config as any).initialGroupId ?? null}
          initialPayload={(config as any).initialPayload ?? null}
          listUrl={(config as any).listUrl || "/api/pbl/role-anchoring"}
          updateRoleUrl={(config as any).updateRoleUrl || "/api/pbl/role-anchoring/update-role"}
          bulkRoleUrl={(config as any).bulkRoleUrl || "/api/pbl/role-anchoring/bulk-role"}
          bulkNotifyUrl={(config as any).bulkNotifyUrl || "/api/pbl/role-anchoring/bulk-notify"}
          exportUrl={(config as any).exportUrl || "/api/pbl/role-anchoring/export"}
          projectsUrl={(config as any).projectsUrl || "/projects"}
          csrfName={(config as any).csrfName}
          csrfHash={(config as any).csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "activities":
      return wrap(nav || "activities", (
        <Frame03_ActivityTable
          activities={config.activities as any}
          academicYear={activeYear}
          academicYears={config.academicYears}
          createUrl={config.createUrl || "/activities/create"}
          editUrlBase={config.editUrlBase || "/activities/edit"}
          scanUrl={config.scanUrl || "/api/attendance/scan"}
          schedulesUrlBase={config.schedulesUrlBase || "/api/attendance/schedules"}
        />
      ));

    case "activity-form":
      return wrap(nav || "activities", (
        <Screen_ActivityForm
          teachers={(config.teachers as any) || []}
          clubs={(config.clubs as any) || []}
          academicYears={config.academicYears}
          targetForms={config.targetForms}
          achievementLevels={config.achievementLevels || []}
          activityTagOptions={(config as any).activityTagOptions}
          departmentOptions={(config as any).departmentOptions}
          enrollmentCount={config.enrollmentCount ?? 0}
          walkInCount={config.walkInCount ?? 0}
          walkInsUrl={config.walkInsUrl || ""}
          attendanceUrl={config.attendanceUrl || ""}
          rosterUrl={config.rosterUrl || ""}
          storeUrl={config.storeUrl || "/activities/store"}
          listUrl={config.listUrl || "/activities"}
          ocrUrl={config.ocrUrl || "/activity/ocr"}
          parseScheduleUrl={config.parseScheduleUrl || "/activities/parse-schedule"}
          parseDocumentUrl={config.parseDocumentUrl || "/activities/parse-document"}
          activityId={config.activityId ?? null}
          initialActivity={config.initialActivity}
          scanUrl={config.scanUrl || "/api/attendance/scan"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "activity-roster":
      return wrap(nav || "activities", (
        <Screen_ActivityRoster
          activityId={config.activityId ?? null}
          activityName={config.activityName || ""}
          academicYear={config.academicYear}
          targetForms={config.targetForms || []}
          students={config.students || []}
          eligibleTabs={config.eligibleTabs || []}
          bulkAddUrl={config.bulkAddUrl || ""}
          updateEnrollmentUrl={config.updateEnrollmentUrl || ""}
          listUrl={config.listUrl || "/activities"}
          editUrl={config.editUrl || "/activities"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "activity-walkins":
      return wrap(nav || "activities", (
        <Screen_ActivityWalkIns
          activityId={config.activityId ?? null}
          activityName={config.activityName || ""}
          walkIns={config.walkIns || []}
          enrollUrl={config.enrollUrl || ""}
          rosterUrl={config.rosterUrl || "/activities"}
          editUrl={config.editUrl || "/activities"}
          listUrl={config.listUrl || "/activities"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "activity-attendance":
      return wrap(nav || "activities", (
        <Screen_ActivityAttendance
          activityId={config.activityId ?? null}
          activityName={config.activityName || ""}
          academicYear={config.academicYear}
          schedules={(config.schedules as any) || []}
          students={(config.students as any) || []}
          groupedRecords={config.groupedRecords || {}}
          totalCount={config.totalCount ?? 0}
          saveUrl={config.saveUrl || ""}
          rosterLoadUrl={(config as any).rosterLoadUrl || ""}
          exportUrl={(config as any).exportUrl || ""}
          editUrl={config.editUrl || "/activities"}
          rosterUrl={config.rosterUrl || ""}
          listUrl={config.listUrl || "/activities"}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "approvals":
      return wrap(
        nav || "approval-inbox",
        <Screen_ApprovalInbox
          items={(config as any).items || []}
          counts={(config as any).counts}
          progress={(config as any).progress}
          listUrl={(config as any).listUrl || "/api/approval-inbox/list"}
          approveUrl={(config as any).approveUrl || "/api/approval-inbox/approve"}
          rejectUrl={(config as any).rejectUrl || "/api/approval-inbox/reject"}
          submitUrl={(config as any).submitUrl || "/api/student-portal/submit-certificate"}
          mySubmissionsUrl={(config as any).mySubmissionsUrl || "/api/student-portal/my-submissions"}
          studentsSearchUrl={(config as any).studentsSearchUrl || "/achievements/students/search"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "student-cert-submit":
      return wrap(
        nav || "approval-inbox",
        <Screen_StudentCertSubmit
          submitUrl={(config as any).submitUrl || "/api/student-portal/submit-certificate"}
          mySubmissionsUrl={(config as any).mySubmissionsUrl || "/api/student-portal/my-submissions"}
          studentsSearchUrl={(config as any).studentsSearchUrl || "/achievements/students/search"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "achievements":
      return wrap(
        nav || "achievements",
        <Screen_Achievements
          batches={config.batches || []}
          activities={(config.activities || []).map((a: any) => ({
            id: Number(a.id),
            label: String(a.label || a.name_zh_hk || a.name_en || `Activity #${a.id}`),
          }))}
          createUrl={config.storeUrl || "/achievements/batch/create"}
          reviewUrlBase={config.editUrlBase || "/achievements/review"}
          deleteUrl={config.deleteUrl || "/achievements/batch/delete"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />,
      );

    case "achievement-review":
      return wrap(
        nav || "achievements",
        <Screen_BatchOCR
          live
          batchId={config.batchId ?? null}
          batchTitle={config.batchTitle || ""}
          activityLabel={config.activityLabel || ""}
          activities={(config.activities || []).map((a: any) => ({
            id: Number(a.id),
            label: String(a.label || a.name_zh_hk || a.name_en || `Activity #${a.id}`),
          }))}
          initialCerts={(config.certs as any) || []}
          initialCertIndex={config.initialCertIndex ?? 0}
          uploadUrl={config.uploadUrl || ""}
          extractUrl={config.extractUrl || "/achievements/api/extract"}
          aiQueueStatusUrl={config.aiQueueStatusUrl || "/api/system/ai-queue-status"}
          saveUrlBase={config.saveUrlBase || "/achievements/review/save"}
          draftUrl={config.draftUrl || "/achievements/api/save-draft"}
          searchStudentsUrl={config.searchStudentsUrl || "/api/students/search"}
          environmentLevelsUrl={config.environmentLevelsUrl || "/api/settings/environment-levels"}
          tierRolesUrl={config.tierRolesUrl || "/api/settings/tier-roles"}
          listUrl={config.listUrl || "/achievements"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />,
      );

    case "certificates":
      return wrap(nav || "achievements", <Screen_BatchOCR />);

    case "certificate-templates":
      return wrap(nav || "group-awards", (
        <Screen_CertificateTemplates
          templates={(config.templates as any) || []}
          storeUrl={config.storeUrl || "/certificates/store"}
          editUrlBase={config.editUrlBase || "/certificates/edit"}
          cloneUrlBase={config.cloneUrlBase || "/certificates/clone"}
          deleteUrlBase={config.deleteUrlBase || "/certificates/delete"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "certificate-bulk":
      return wrap(nav || "group-awards", (
        <Screen_BulkGroupAward
          onBack={() => go(config.listUrl || "/certificates")}
          activities={(config.activities || []).map((a: any) => ({
            id: Number(a.id),
            label: String(a.label || a.name_zh_hk || a.name_en || `Activity #${a.id}`),
            name_zh_hk: a.name_zh_hk,
            name_en: a.name_en,
            academic_year: String(a.academic_year || ""),
            start_date: String(a.start_date || ""),
          }))}
          studentsUrlBase={config.studentsUrlBase || "/certificates/activity-students"}
          generatePdfUrl={config.generatePdfUrl || "/certificates/generate-pdf"}
          customFieldsUrl={config.customFieldsUrl || "/certificates/custom-fields"}
          previewUrlBase={config.previewUrlBase || "/certificates/preview"}
          schoolLogoUrl={config.schoolLogoUrl || ""}
          schoolLogoPath={config.schoolLogoPath || ""}
          principalName={config.principalName || ""}
          principalTitle={config.principalTitle || "校長 Principal"}
          schoolName={config.schoolName || "香港神託會培敦中學"}
          signatureLine={config.signatureLine || "_______________________"}
          customFields={config.customFields || []}
          templateId={config.templateId ?? null}
          templateTitle={config.templateTitle || ""}
          saveTemplateUrl={config.saveTemplateUrl || ""}
          bgImageUrl={config.bgImageUrl || ""}
          initialConfig={(config.initialConfig as any) || null}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />
      ));

    case "talent":
      return wrap(nav || "talent-filter", (
        <Screen_TalentFilter
          studentsUrl={config.studentsUrl || "/api/talent-pool/students"}
          academicYear={activeYear}
          academicYears={config.academicYears}
        />
      ));

    case "exemplar-library":
      return wrap(nav || "exemplar-library", (
        <Screen_ExemplarLibrary
          initialPayload={(config as any).initialPayload ?? null}
          listUrl={(config as any).listUrl || "/api/exemplar-library/list"}
          createUrl={(config as any).createUrl || "/api/exemplar-library/create"}
          bulkUrl={(config as any).bulkUrl || "/api/exemplar-library/bulk-action"}
          syncUrl={(config as any).syncUrl || "/api/exemplar-library/sync"}
          csrfName={(config as any).csrfName}
          csrfHash={(config as any).csrfHash}
        />
      ));

    case "ai-assistant":
      return wrap(nav || "ai-data-assistant", (
        <Screen_AIDataAssistant
          sessionsUrl={config.sessionsUrl || "/ai-assistant/sessions"}
          sendUrl={config.sendUrl || "/ai-assistant/send"}
          uploadContextUrl={config.uploadContextUrl || "/ai-assistant/api/upload-context"}
          exportDataUrl={config.exportDataUrl || "/ai-assistant/export-data"}
          exportSessionUrl={config.exportSessionUrl || "/ai-assistant/export-session"}
          importSessionUrl={config.importSessionUrl || "/ai-assistant/import-session"}
          modelName={config.modelName}
          initialSessionId={config.initialSessionId ?? null}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "ai-workspace":
      return wrap(
        nav || "ai-workspace",
        <Screen_AIWritingWorkspace
          onBack={() => go("/dashboard")}
          documentsUrl={config.documentsUrl || "/api/ai-workspace/documents"}
          generateUrl={config.generateUrl || "/api/ai-workspace/generate"}
          rewritePartialUrl={config.rewritePartialUrl || "/api/ai-workspace/rewrite-partial"}
          saveVersionUrl={config.saveVersionUrl || "/api/ai-workspace/save-version"}
          uploadContextUrl={config.uploadContextUrl || "/api/ai-workspace/upload-context"}
          studentContextUrl={config.studentContextUrl || "/api/ai-workspace/student-context"}
          searchStudentsUrl={config.searchStudentsUrl || "/api/students/search"}
          metadataUrl={config.metadataUrl || "/api/ai-metadata"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "prompt-portal":
      return wrap(nav || "prompt-portal", (
        <Screen_PromptPortal
          profiles={(config.profiles as PromptProfile[]) || []}
          serverStatus={config.serverStatus || undefined}
          listUrl={config.listUrl || "/api/admin/ai-prompts"}
          profileUrl={config.profileUrl || "/api/admin/ai-prompts"}
          saveUrl={config.saveUrl || "/api/admin/ai-prompts/save"}
          testUrl={config.testUrl || "/api/admin/ai-prompts/test"}
          statusUrl={config.statusUrl || "/api/admin/ai-prompts/status"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "system-settings":
      return wrap(
        nav || "system-settings",
        <Screen_SystemSettings
          schoolName={config.schoolName || ""}
          principalName={config.principalName || ""}
          principalTitle={config.principalTitle || ""}
          logoUrl={config.schoolLogoUrl || ""}
          logoPath={config.schoolLogoPath || ""}
          googleClientId={(config as any).googleClientId || ""}
          googleSecretConfigured={!!(config as any).googleSecretConfigured}
          googleRedirectUri={(config as any).googleRedirectUri || ""}
          updateUrl={config.storeUrl || "/settings/update"}
          overviewUrl={config.listUrl || "/admin/settings"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
          flashSuccess={config.flashSuccess}
          flashError={config.flashError}
        />,
      );

    case "activity-categories":
      return wrap(
        nav || "activity-categories",
        <Screen_ActivityCategories
          initialItems={(config as any).items || []}
          apiUrl={(config as any).apiUrl || "/api/settings/activity-categories"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "departments":
      return wrap(
        nav || "departments",
        <Screen_Departments
          initialItems={(config as any).items || []}
          apiUrl={(config as any).apiUrl || "/api/settings/departments"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />,
      );

    case "acorn-engine":
      return wrap(nav || "acorn-engine", (
        <Screen_AcornEngine
          manifest={config.manifest ?? null}
          academicYear={config.academicYear}
          manifestUrl={config.manifestUrl || "/admin/acorn-engine/manifest"}
          updateUrl={config.updateUrl || "/admin/acorn-engine/update-params"}
          recalcUrl={config.recalcUrl || "/admin/acorn-engine/recalculate-all"}
          autoBindUrl={config.autoBindUrl || "/admin/acorn-engine/auto-bind-weights"}
          diagnoseUrl={config.diagnoseUrl || "/admin/acorn-engine/diagnose-student"}
          initialDiagnosis={config.initialDiagnosis ?? null}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "tier-mapping":
      return wrap(nav || "tier-mapping", (
        <Screen_TierMapping
          tiersUrl={config.tiersUrl || "/api/system-config/tiers"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "conduct-types":
      return wrap(nav || "conduct-types", (
        <Screen_ConductTypes
          conductTypesUrl={config.conductTypesUrl || "/api/system-config/conduct-types"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "roles-positions":
      return wrap(nav || "roles-positions", (
        <Screen_RolesPositions
          rolesUrl={config.rolesUrl || "/api/system-config/roles"}
          csrfName={config.csrfName}
          csrfHash={config.csrfHash}
        />
      ));

    case "audit-logs":
      return wrap(nav || "sync-permissions", (
        <Screen_AuditLog
          logsUrl={config.logsUrl || "/admin/audit-logs/data"}
          exportUrl={config.exportUrl || "/admin/audit-logs/export"}
          syncUrl={config.syncUrl || "/admin/audit-logs/force-sync"}
          defaultDateFrom={config.defaultDateFrom}
          defaultDateTo={config.defaultDateTo}
          actionTypes={config.actionTypes}
          statuses={config.statuses}
        />
      ));

    case "settings":
      return wrap(nav || "system-admin-home", (
        <Screen_SystemAdminHome onNavigate={(id) => {
          const map: Record<string, string> = {
            "system-settings": "/settings",
            "system-users": "/admin/users",
            "acorn-engine": "/admin/acorn-engine",
            "tier-mapping": "/teacher/tiers",
            "conduct-types": "/teacher/conduct-types",
            "activity-categories": "/teacher/activity-categories",
            "departments": "/teacher/departments",
            "roles-positions": "/teacher/roles",
            "assessment-weights": "/term-weightings",
            "dev-routes": "/teacher/dev",
            "data-import": "/roster",
            "api-docs": "/api/docs",
            "api-automation": "/api/automation",
            "prompt-portal": "/admin/ai-prompts",
            "ai-workspace": "/ai-workspace",
            "sync-permissions": "/admin/audit-logs",
            "desensitize-audit": "/admin/audit-logs",
          };
          go(map[id] || "/admin/settings");
        }} />
      ));

    case "api-automation":
      return wrap(nav || "api-automation", (
        <Screen_APIAutomation
          initialState={(config as any).initialState ?? null}
          stateUrl={(config as any).stateUrl || "/api/admin/automation/state"}
          tokenRegenUrl={(config as any).tokenRegenUrl || "/api/admin/automation/token/regenerate"}
          tokenRevokeUrl={(config as any).tokenRevokeUrl || "/api/admin/automation/token/revoke"}
          webhookSaveUrl={(config as any).webhookSaveUrl || "/api/admin/automation/webhook/save"}
          webhookTestUrl={(config as any).webhookTestUrl || "/api/admin/automation/webhook/test"}
          externalBase={(config as any).externalBase || `${typeof window !== "undefined" ? window.location.origin : ""}/api/v1/external`}
          docsUrl={(config as any).docsUrl || "/api/docs"}
          auditLogsUrl={(config as any).auditLogsUrl || "/admin/audit-logs"}
          csrfName={(config as any).csrfName}
          csrfHash={(config as any).csrfHash}
        />
      ));

    case "api-docs":
      return wrap(nav || "api-docs", (
        <Screen_APIDocs
          externalBase={(config as any).externalBase || `${typeof window !== "undefined" ? window.location.origin : ""}/api/v1/external`}
          automationUrl={(config as any).automationUrl || "/api/automation"}
          stateUrl={(config as any).stateUrl || "/api/admin/automation/state"}
          csrfName={(config as any).csrfName}
          csrfHash={(config as any).csrfHash}
        />
      ));

    case "dashboard":
    default:
      return wrap(nav || "today-overview", (
        <Screen01_Dashboard
          initialOverview={(config as any).initialOverview ?? null}
          overviewUrl={(config as any).overviewUrl || "/api/dashboard/overview"}
          exportUrl={(config as any).exportUrl || "/api/dashboard/export"}
          announceUrl={(config as any).announceUrl || "/api/dashboard/announce"}
          csrfName={(config as any).csrfName}
          csrfHash={(config as any).csrfHash}
          engagementData={(config as any).initialOverview?.engagementData}
          classOverview={(config as any).initialOverview?.classOverview}
          stats={(config as any).initialOverview?.stats}
          activities={(config as any).initialOverview?.activities}
        />
      ));
  }
};

export default BridgeApp;
