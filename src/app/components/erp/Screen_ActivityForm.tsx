// ─────────────────────────────────────────────────────────────────────────────
// Activity Create / Edit — full-page form (Upgraded per Teacher UAT Report)
// ─────────────────────────────────────────────────────────────────────────────
import { parseJsonOrFallback } from "./safeJson";
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft, Calendar, Check, ChevronDown, Layers, Plus,
  Save, UserCog, X, Trophy, Sliders, Users, Sparkles, Zap, Upload, ClipboardPaste, QrCode,
  Lock, Unlock, Building2, Tag,
} from "lucide-react";
import { ERP, type AcornTagKey } from "./erpTokens";
import { AttendanceScanner } from "./AttendanceScanner";

const F = ERP.font.family;

type TeacherOpt = {
  id: number | string;
  name?: string;
  name_en?: string;
  name_zh_hk?: string;
  role?: string;
  label?: string;
};
type Stage = {
  id: string;
  dbId?: number;
  label: string;
  labelEn: string;
  date: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  timeSlot?: string;
};

type AchievementLevel = {
  id: number;
  code: string;
  name_en: string;
  name_zh_hk: string;
  base_points?: number;
  label?: string;
  sub?: string;
};

type ClubOpt = {
  id: number;
  zhName?: string;
  enName?: string;
  label?: string;
  achievementLevelId?: number | null;
};

type InitialActivity = {
  id?: number;
  name_en?: string;
  name_zh_hk?: string;
  category?: string;
  activity_nature?: string;
  activity_tags?: string[];
  department_codes?: string[];
  academic_year?: string;
  club_id?: number | null;
  teacher_ids?: number[];
  teacher_in_charge_id?: number | null;
  achievement_level_id?: number | null;
  status?: string;
  acorn_weights?: Record<string, number>;
  acorn_tags?: string[];
  forms?: string[];
  stages?: Array<{
    id?: number;
    stage_name_zh_hk?: string;
    stage_name_en?: string;
    date?: string;
    end_date?: string;
    start_time?: string;
    end_time?: string;
    time_slot?: string;
  }>;
  organizer?: string;
  co_organizer?: string;
  competition_track?: string;
  venue?: string;
  external_url?: string;
  issue_date?: string;
  signatory_name_title?: string;
};

const CANONICAL_VIRTUES: AcornTagKey[] = ["德育", "智育", "體育", "群育", "美育", "靈育"];

const LEGACY_TO_VIRTUE: Record<string, AcornTagKey> = {
  "德育": "德育", "體適能": "德育", "moral": "德育", "faith": "德育", "德": "德育",
  "智育": "智育", "認知": "智育", "intellectual": "智育", "academic": "智育", "智": "智育",
  "體育": "體育", "協作": "體育", "physical": "體育", "realm": "體育", "體": "體育",
  "群育": "群育", "社群": "群育", "social": "群育", "collaborative": "群育", "群": "群育",
  "美育": "美育", "創意": "美育", "aesthetic": "美育", "opportunity": "美育", "美": "美育",
  "靈育": "靈育", "領導": "靈育", "spiritual": "靈育", "nurturing": "靈育", "靈": "靈育",
};

function normalizeVirtueTag(raw: string): AcornTagKey | null {
  const k = raw.trim();
  return LEGACY_TO_VIRTUE[k] || LEGACY_TO_VIRTUE[k.toLowerCase()] || null;
}

function parseFlexibleDateToken(raw: string): string {
  const p = raw.trim().replace(/[（(]星期[一二三四五六日天][)）]/g, "").trim();
  // 8-digit compact YYYYMMDD (e.g. 20251001)
  const m8 = p.match(/^(20\d{2})(\d{2})(\d{2})$/);
  if (m8) return `${m8[1]}-${m8[2]}-${m8[3]}`;

  // Chinese YYYY年M月D日
  const mc = p.match(/^(20\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日$/);
  if (mc) return `${mc[1]}-${mc[2].padStart(2, "0")}-${mc[3].padStart(2, "0")}`;

  // Chinese YYYY年M月(上旬|中旬|下旬)?
  const mc2 = p.match(/^(20\d{2})\s*年\s*(\d{1,2})\s*月\s*(上旬|中旬|下旬|初|底)?$/);
  if (mc2) {
    const day = mc2[3] === "中旬" ? "15" : mc2[3] === "下旬" || mc2[3] === "底" ? "25" : "01";
    return `${mc2[1]}-${mc2[2].padStart(2, "0")}-${day}`;
  }

  // YYYY-MM-DD or YYYY/M/D or YYYY.M.D
  const mIso = p.match(/^(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})$/);
  if (mIso) return `${mIso[1]}-${mIso[2].padStart(2, "0")}-${mIso[3].padStart(2, "0")}`;

  // D/M/YYYY or D-M-YY
  const mDmy = p.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})$/);
  if (mDmy) {
    let y = Number(mDmy[3]);
    if (y < 100) y += 2000;
    return `${String(y).padStart(4, "0")}-${mDmy[2].padStart(2, "0")}-${mDmy[1].padStart(2, "0")}`;
  }

  return "";
}

function parseScheduleLocal(text: string): Stage[] {
  const lines = text.split(/\r?\n+/).map(l => l.trim()).filter(Boolean);
  const out: Stage[] = [];
  for (const line of lines) {
    if (/^(階段|stage|日期|date)/i.test(line)) continue;
    const parts = line.split(/[\t|,;，；]+/).map(p => p.trim()).filter(Boolean);
    if (!parts.length) continue;
    let date = "";
    let zh = "";
    let en = "";
    for (const p of parts) {
      const parsedDate = parseFlexibleDateToken(p);
      if (parsedDate) {
        date = parsedDate;
        continue;
      }
      if (!zh && /[\u4e00-\u9fff]/.test(p)) { zh = p; continue; }
      if (!en) en = p;
    }
    if (!zh && !en) zh = parts[0];
    if (!date && parts.length === 1) {
      // Also support space-separated single line like "初賽 20251001"
      const sp = line.split(/\s+/).filter(Boolean);
      if (sp.length >= 2) {
        const lastDt = parseFlexibleDateToken(sp[sp.length - 1]);
        if (lastDt) {
          date = lastDt;
          zh = sp.slice(0, -1).join(" ");
          en = zh;
        }
      }
    }
    if (date || parts.length >= 2) {
      out.push({
        id: `s${Date.now()}-${out.length}`,
        label: zh || en,
        labelEn: en || zh,
        date,
      });
    }
  }
  return out;
}

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "active", label: "進行中 Active" },
  { value: "paused", label: "暫停 Paused" },
  { value: "completed", label: "已完結 Completed" },
  { value: "draft", label: "籌備中 Draft" },
];

const EDIT_CATEGORIES = ["比賽", "體育", "文藝", "學術", "服務"];
const ACTIVITY_NATURES = ["比賽", "獎項", "課程", "活動"];
const STUDENT_ACTIVITY_TAGS = [
  "智育", "語文", "體育", "視藝", "音樂", "文化", "服務",
  "信仰", "德育", "國教", "生涯", "興趣", "學科", "STEAM",
];
const PRESET_DEPARTMENTS = [
  { code: "ECA", label: "ECA 課外活動組" },
  { code: "L&T", label: "L&T 學與教組" },
  { code: "S-CHI", label: "S-CHI 中文科" },
  { code: "S-ENG", label: "S-ENG 英文科" },
  { code: "S-MAT", label: "S-MAT 數學科" },
  { code: "S-SCI", label: "S-SCI 科學/STEAM" },
  { code: "S-PE", label: "S-PE 體育科" },
  { code: "S-MUS", label: "S-MUS 音樂科" },
  { code: "S-VA", label: "S-VA 視藝科" },
  { code: "C-LLG", label: "C-LLG 生涯規劃組" },
  { code: "C-MCE", label: "C-MCE 德育及公民教育組" },
  { code: "C-REL", label: "C-REL 宗教及靈育組" },
  { code: "C-PTA", label: "C-PTA 家教會" },
  { code: "C-AKM", label: "C-AKM 校友/其他委員會" },
  { code: "其他", label: "其他" },
];

const DEFAULT_FORMS = ["F1", "F2", "F3", "F4", "F5", "F6", "All"];
const DEFAULT_YEARS = ["2026/27", "2025/26", "2024/25", "2023/24"];

type LockableField =
  | "nameZh" | "nameEn" | "clubId" | "category" | "nature" | "activityTags"
  | "departments" | "year" | "teachers" | "forms" | "organizer" | "coOrganizer"
  | "competitionTrack" | "venue" | "externalUrl" | "issueDate" | "stages"
  | "virtues" | "levelId";

const inputStyle: React.CSSProperties = {
  width: "100%", padding: "9px 12px",
  border: `1px solid ${ERP.colors.border}`,
  borderRadius: ERP.radius.md, fontSize: 13,
  fontFamily: F, color: ERP.colors.textPrimary,
  background: ERP.colors.surface, outline: "none",
  boxSizing: "border-box",
};

function LockBadge({
  locked, onToggle,
}: {
  locked: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={locked ? "已鎖定：AI 智能解析不會覆蓋此欄（點擊解鎖）" : "未鎖定：AI 智能解析可自動填入此欄（點擊鎖定）"}
      style={{
        display: "inline-flex", alignItems: "center", gap: 3,
        padding: "1px 6px", borderRadius: ERP.radius.full,
        border: `1px solid ${locked ? "#F59E0B" : ERP.colors.border}`,
        background: locked ? "#FEF3C7" : "#F8FAFC",
        color: locked ? "#B45309" : ERP.colors.textMuted,
        fontSize: 10, fontWeight: 700, fontFamily: F, cursor: "pointer",
        marginLeft: "auto",
      }}
    >
      {locked ? <Lock size={10} /> : <Unlock size={10} />}
      {locked ? "已鎖定" : "可預填"}
    </button>
  );
}

function Section({
  label, sub, rightAction, children,
}: {
  label: string;
  sub?: string;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div style={{
      background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
      borderRadius: ERP.radius.lg, padding: "20px 22px", marginBottom: 16,
      boxShadow: ERP.shadow.xs,
    }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
        paddingBottom: 10, marginBottom: 16,
        borderBottom: `1px solid ${ERP.colors.border}`, flexWrap: "wrap",
      }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: ERP.colors.textPrimary, letterSpacing: "0.03em" }}>{label}</span>
          {sub && <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>{sub}</span>}
        </div>
        {rightAction}
      </div>
      {children}
    </div>
  );
}

function Field({
  label, hint, locked, onToggleLock, children,
}: {
  label: string;
  hint?: string;
  locked?: boolean;
  onToggleLock?: () => void;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
        <label style={{ fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary }}>{label}</label>
        {hint && (
          <span style={{
            fontSize: 10, color: ERP.colors.textMuted, background: ERP.colors.pageBg,
            border: `1px solid ${ERP.colors.border}`, borderRadius: ERP.radius.xs, padding: "1px 5px",
          }}>{hint}</span>
        )}
        {onToggleLock && <LockBadge locked={!!locked} onToggle={onToggleLock} />}
      </div>
      {children}
    </div>
  );
}

export const Screen_ActivityForm: React.FC<{
  teachers?: TeacherOpt[];
  clubs?: ClubOpt[];
  academicYears?: string[];
  targetForms?: string[];
  achievementLevels?: AchievementLevel[];
  activityTagOptions?: string[];
  departmentOptions?: Array<{ code: string; label: string }>;
  enrollmentCount?: number;
  walkInCount?: number;
  walkInsUrl?: string;
  attendanceUrl?: string;
  rosterUrl?: string;
  storeUrl?: string;
  listUrl?: string;
  ocrUrl?: string;
  parseScheduleUrl?: string;
  parseDocumentUrl?: string;
  activityId?: number | null;
  initialActivity?: InitialActivity | null;
  scanUrl?: string;
  flashSuccess?: string;
  flashError?: string;
}> = ({
  teachers = [],
  clubs = [],
  academicYears = DEFAULT_YEARS,
  targetForms = DEFAULT_FORMS,
  achievementLevels = [],
  activityTagOptions,
  departmentOptions,
  enrollmentCount = 0,
  walkInCount = 0,
  walkInsUrl = "",
  attendanceUrl = "",
  rosterUrl = "",
  storeUrl = "/activities/store",
  listUrl = "/activities",
  ocrUrl = "/activity/ocr",
  parseScheduleUrl = "/activities/parse-schedule",
  parseDocumentUrl = "/activities/parse-document",
  activityId = null,
  initialActivity = null,
  scanUrl = "/api/attendance/scan",
  flashSuccess,
  flashError,
}) => {
  const isEdit = !!activityId && activityId > 0;
  const fileRef = useRef<HTMLInputElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const availableActivityTags = useMemo(
    () => (activityTagOptions && activityTagOptions.length > 0 ? activityTagOptions : STUDENT_ACTIVITY_TAGS),
    [activityTagOptions]
  );
  const availableDepartments = useMemo(
    () => (departmentOptions && departmentOptions.length > 0 ? departmentOptions : PRESET_DEPARTMENTS),
    [departmentOptions]
  );

  const [nameZh, setNameZh] = useState(initialActivity?.name_zh_hk || "");
  const [nameEn, setNameEn] = useState(initialActivity?.name_en || "");
  const [category, setCategory] = useState(initialActivity?.category || "比賽");
  const [activityNature, setActivityNature] = useState(initialActivity?.activity_nature || "比賽");
  const [activityTags, setActivityTags] = useState<string[]>(() => initialActivity?.activity_tags || []);
  const [departments, setDepartments] = useState<string[]>(() => initialActivity?.department_codes || []);
  const [customDeptInput, setCustomDeptInput] = useState("");
  const [year, setYear] = useState(initialActivity?.academic_year || academicYears[0] || "2026/27");
  const [clubId, setClubId] = useState<string>(
    initialActivity?.club_id ? String(initialActivity.club_id) : ""
  );
  const [teacherSearch, setTeacherSearch] = useState("");
  const [teacherMenuOpen, setTeacherMenuOpen] = useState(false);
  const teacherBoxRef = useRef<HTMLDivElement>(null);
  const [teacherIds, setTeacherIds] = useState<string[]>(() => {
    if (initialActivity?.teacher_ids?.length) return initialActivity.teacher_ids.map(String);
    if (initialActivity?.teacher_in_charge_id) return [String(initialActivity.teacher_in_charge_id)];
    return [];
  });
  const [forms, setForms] = useState<string[]>(() => {
    if (initialActivity?.forms?.length) return initialActivity.forms;
    return isEdit ? [] : ["All"];
  });

  // Normalize initial acorn_tags & weights to canonical 六育 ("德育".."靈育")
  const initialVirtueState = useMemo(() => {
    const rawWeights = initialActivity?.acorn_weights || {};
    const normW: Record<string, number> = {};
    Object.entries(rawWeights).forEach(([k, v]) => {
      const nk = normalizeVirtueTag(k);
      if (nk) normW[nk] = (normW[nk] || 0) + Number(v || 0);
    });
    const normTags: AcornTagKey[] = [];
    (initialActivity?.acorn_tags || Object.keys(rawWeights)).forEach(t => {
      const nk = normalizeVirtueTag(String(t));
      if (nk && !normTags.includes(nk)) normTags.push(nk);
    });
    if (!isEdit && normTags.length === 0) {
      return {
        tags: [...CANONICAL_VIRTUES],
        weights: { 德育: 17, 智育: 17, 體育: 17, 群育: 17, 美育: 16, 靈育: 16 } as Record<string, number>,
      };
    }
    if (normTags.length > 0 && Object.keys(normW).length === 0) {
      const base = Math.floor(100 / normTags.length);
      const rem = 100 - base * normTags.length;
      normTags.forEach((t, i) => { normW[t] = base + (i === 0 ? rem : 0); });
    }
    return { tags: normTags, weights: normW };
  }, [initialActivity, isEdit]);

  const [acornTags, setAcornTags] = useState<AcornTagKey[]>(initialVirtueState.tags);
  const [acornWeights, setAcornWeights] = useState<Record<string, number>>(initialVirtueState.weights);

  const [levelId, setLevelId] = useState<string>(
    initialActivity?.achievement_level_id ? String(initialActivity.achievement_level_id) : ""
  );
  const [status, setStatus] = useState(() => {
    const s = (initialActivity?.status || "draft").toLowerCase();
    if (s === "planning") return "draft";
    if (["active", "paused", "completed", "draft"].includes(s)) return s;
    return "draft";
  });
  const [stages, setStages] = useState<Stage[]>(() => {
    const src = initialActivity?.stages || [];
    return src.map((s, i) => {
      const dbId = typeof s.id === "number" && s.id > 0 ? s.id : undefined;
      return {
        id: dbId ? `db-${dbId}` : `s${i}-${Date.now()}`,
        dbId,
        label: s.stage_name_zh_hk || "",
        labelEn: s.stage_name_en || "",
        date: s.date || "",
        endDate: s.end_date || "",
        startTime: s.start_time || "",
        endTime: s.end_time || "",
        timeSlot: s.time_slot || "",
      };
    });
  });
  const [deletedSchedules, setDeletedSchedules] = useState<number[]>([]);
  const [schedulePaste, setSchedulePaste] = useState("");
  const [organizer, setOrganizer] = useState(initialActivity?.organizer || "");
  const [coOrganizer, setCoOrganizer] = useState(initialActivity?.co_organizer || "");
  const [competitionTrack, setCompetitionTrack] = useState(initialActivity?.competition_track || "");
  const [venue, setVenue] = useState(initialActivity?.venue || "");
  const [externalUrl, setExternalUrl] = useState(initialActivity?.external_url || "");
  const [issueDate, setIssueDate] = useState(initialActivity?.issue_date || "");
  const [signatory, setSignatory] = useState(initialActivity?.signatory_name_title || "");
  const [aiBusy, setAiBusy] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [uploadedFileNames, setUploadedFileNames] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(flashError || null);
  const [okMsg, setOkMsg] = useState<string | null>(flashSuccess || null);
  const [qrOpen, setQrOpen] = useState(false);

  // Per-field locks: in Edit mode, auto-lock fields that already contain confirmed non-empty titles/values
  // so teachers uploading supplementary circulars never lose their confirmed Activity Name!
  const [lockedFields, setLockedFields] = useState<Record<LockableField, boolean>>(() => ({
    nameZh: !!(isEdit && initialActivity?.name_zh_hk?.trim()),
    nameEn: !!(isEdit && initialActivity?.name_en?.trim() && initialActivity?.name_en !== initialActivity?.name_zh_hk),
    clubId: !!(isEdit && initialActivity?.club_id),
    category: false,
    nature: false,
    activityTags: false,
    departments: !!(isEdit && initialActivity?.department_codes?.length),
    year: !!(isEdit && initialActivity?.academic_year),
    teachers: !!(isEdit && (initialActivity?.teacher_ids?.length || initialActivity?.teacher_in_charge_id)),
    forms: false,
    organizer: !!(isEdit && initialActivity?.organizer?.trim()),
    coOrganizer: !!(isEdit && initialActivity?.co_organizer?.trim()),
    competitionTrack: !!(isEdit && initialActivity?.competition_track?.trim()),
    venue: !!(isEdit && initialActivity?.venue?.trim()),
    externalUrl: !!(isEdit && initialActivity?.external_url?.trim()),
    issueDate: !!(isEdit && initialActivity?.issue_date?.trim()),
    stages: !!(isEdit && initialActivity?.stages?.length),
    virtues: false,
    levelId: false,
  }));

  const lockedFieldsRef = useRef(lockedFields);
  lockedFieldsRef.current = lockedFields;

  const toggleLock = (field: LockableField) => {
    setLockedFields(prev => {
      const next = { ...prev, [field]: !prev[field] };
      lockedFieldsRef.current = next;
      return next;
    });
  };

  const lockedCount = Object.values(lockedFields).filter(Boolean).length;
  const setAllLocks = (val: boolean) => {
    const next: Record<LockableField, boolean> = {
      nameZh: val, nameEn: val, clubId: val, category: val, nature: val,
      activityTags: val, departments: val, year: val, teachers: val, forms: val,
      organizer: val, coOrganizer: val, competitionTrack: val, venue: val,
      externalUrl: val, issueDate: val, stages: val, virtues: val, levelId: val,
    };
    lockedFieldsRef.current = next;
    setLockedFields(next);
  };

  const [dynamicTeachers, setDynamicTeachers] = useState<TeacherOpt[]>(teachers || []);
  const [aiTrack, setAiTrack] = useState<"file" | "text">("file");
  const [aiDirectText, setAiDirectText] = useState("");
  const [aiCustomPrompt, setAiCustomPrompt] = useState("");
  useEffect(() => {
    if (teachers && teachers.length > 0) {
      setDynamicTeachers(prev => {
        const byId = new Map<number, TeacherOpt>();
        [...teachers, ...prev].forEach(t => {
          const id = Number(t.id);
          if (id > 0) byId.set(id, t);
        });
        return Array.from(byId.values());
      });
    }
  }, [teachers]);

  const teacherOpts = useMemo(() => {
    return (dynamicTeachers || []).map(t => {
      const id = Number(t.id);
      const label = t.label
        || t.name
        || [t.name_zh_hk, t.name_en].filter(Boolean).join(" / ")
        || (id ? `Staff #${id}` : "");
      return { id, label };
    }).filter(t => t.id > 0 && t.label);
  }, [dynamicTeachers]);

  const teacherFiltered = useMemo(() => {
    const q = teacherSearch.trim().toLowerCase();
    return teacherOpts.filter(t => {
      if (teacherIds.includes(String(t.id))) return false;
      if (!q) return true;
      return t.label.toLowerCase().includes(q);
    });
  }, [teacherOpts, teacherIds, teacherSearch]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!teacherBoxRef.current?.contains(e.target as Node)) setTeacherMenuOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const formOptions = DEFAULT_FORMS;

  const toggleForm = (code: string) => {
    setForms(prev => {
      if (code === "All") {
        return prev.includes("All") ? [] : ["All"];
      }
      const next = prev.filter(f => f !== "All");
      return next.includes(code) ? next.filter(f => f !== code) : [...next, code];
    });
  };

  const toggleActivityTag = (tag: string) => {
    setActivityTags(prev => prev.includes(tag) ? prev.filter(x => x !== tag) : [...prev, tag]);
  };

  const toggleDepartment = (code: string) => {
    setDepartments(prev => prev.includes(code) ? prev.filter(x => x !== code) : [...prev, code]);
  };

  const addCustomDepartment = () => {
    const c = customDeptInput.trim();
    if (!c) return;
    if (!departments.includes(c)) {
      setDepartments(prev => [...prev, c]);
    }
    setCustomDeptInput("");
  };

  const rebalanceEvenly = (tags: AcornTagKey[]) => {
    if (tags.length === 0) { setAcornWeights({}); return; }
    const base = Math.floor(100 / tags.length);
    const rem  = 100 - base * tags.length;
    const w: Record<string, number> = {};
    tags.forEach((t, i) => { w[t] = base + (i === 0 ? rem : 0); });
    setAcornWeights(w);
  };

  const toggleAcorn = (tag: AcornTagKey) => {
    setAcornTags(prev => {
      const next = prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag];
      rebalanceEvenly(next);
      return next;
    });
  };

  const handleWeightChange = (changedTag: AcornTagKey, newVal: number) => {
    const clamped = Math.max(0, Math.min(100, newVal));
    const others = acornTags.filter(t => t !== changedTag);
    if (others.length === 0) { setAcornWeights({ [changedTag]: 100 }); return; }
    const remaining = 100 - clamped;
    const othersOldSum = others.reduce((s, t) => s + (acornWeights[t] ?? 0), 0);
    const newW: Record<string, number> = { [changedTag]: clamped };
    let distributed = 0;
    others.forEach((t, i) => {
      if (i < others.length - 1) {
        const share = othersOldSum > 0
          ? Math.round((acornWeights[t] ?? 0) / othersOldSum * remaining)
          : Math.round(remaining / others.length);
        newW[t] = share;
        distributed += share;
      } else {
        newW[t] = Math.max(0, remaining - distributed);
      }
    });
    setAcornWeights(newW);
  };

  const goList = () => { window.location.href = listUrl; };

  const applyClubLink = (nextClubId: string) => {
    setClubId(nextClubId);
    if (!nextClubId) return;
    const club = clubs.find(c => String(c.id) === nextClubId);
    if (club?.achievementLevelId) {
      setLevelId(String(club.achievementLevelId));
      setOkMsg("已連結學會並繼承其成就環境級別 (L1–L4)。");
    } else {
      setOkMsg("已連結學會。");
    }
  };

  const toggleTeacher = (id: string) => {
    setTeacherIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleSmartParseSchedule = async () => {
    const appendStages = (incoming: Stage[]) => {
      if (!incoming.length) return;
      setStages(prev => [...prev, ...incoming]);
      setOkMsg(`已新增 ${incoming.length} 個賽程階段（附加至現有列表）。`);
      setMsg(null);
      setSchedulePaste("");
    };
    const local = parseScheduleLocal(schedulePaste);
    if (local.length > 0) {
      appendStages(local);
      return;
    }
    try {
      const res = await fetch(parseScheduleUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ text: schedulePaste }),
      });
      const json = await parseJsonOrFallback(res, {});
      const stagesRaw = (json.stages || []) as Array<{ stage_name_zh_hk?: string; stage_name_en?: string; date?: string }>;
      if (!stagesRaw.length) {
        setMsg("未能解析賽程，請確認每行包含階段名稱與日期（例如：初賽, 20251001 或 決賽, 2025-10-15）。");
        return;
      }
      appendStages(stagesRaw.map((s, i) => ({
        id: `s${Date.now()}-${i}`,
        label: s.stage_name_zh_hk || "",
        labelEn: s.stage_name_en || "",
        date: s.date || "",
      })));
    } catch {
      setMsg("賽程解析失敗，請重試。");
    }
  };

  const addQueuedFiles = (fileList?: FileList | File[] | null) => {
    const incoming = fileList ? Array.from(fileList) : [];
    if (incoming.length === 0) return;
    setQueuedFiles(prev => {
      const seen = new Set(prev.map(f => `${f.name}::${f.size}::${f.lastModified}`));
      const next = [...prev];
      incoming.forEach(f => {
        const key = `${f.name}::${f.size}::${f.lastModified}`;
        if (!seen.has(key)) {
          seen.add(key);
          next.push(f);
        }
      });
      return next;
    });
    setMsg(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const removeQueuedFile = (idx: number) => {
    setQueuedFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleAiDocuments = async (fileList?: FileList | File[] | null, demoMode = false) => {
    const files = fileList ? Array.from(fileList) : [];
    const directTxt = aiDirectText.trim();
    if (demoMode && files.length === 0 && directTxt === "") {
      if (!lockedFields.nameZh) setNameZh(prev => prev || "全港科學創意大賽（AI 預填示例）");
      if (!lockedFields.nameEn) setNameEn(prev => prev || "HKACE Science Competition (AI Demo)");
      if (!lockedFields.category) setCategory("比賽");
      if (!lockedFields.nature) setActivityNature("比賽");
      if (!lockedFields.activityTags) setActivityTags(["STEAM", "智育"]);
      if (!lockedFields.virtues) {
        setAcornTags(["智育", "群育", "美育"]);
        rebalanceEvenly(["智育", "群育", "美育"]);
      }
      if (!lockedFields.stages) {
        setStages([
          { id: `s${Date.now()}-1`, label: "初賽", labelEn: "Heats", date: "" },
          { id: `s${Date.now()}-2`, label: "決賽", labelEn: "Finals", date: "" },
        ]);
        setDeletedSchedules([]);
      }
      setOkMsg("✨ AI 預填示例已套用（已略過鎖定欄位）。");
      return;
    }

    if (files.length === 0 && directTxt === "") {
      setMsg("請先加入活動檔案，或切換至「軌道 A：純文字極速貼上」貼上通告／課節時間表內容。");
      return;
    }

    setAiBusy(true);
    setMsg(null);
    setUploadedFileNames(files.length > 0 ? files.map(f => f.name) : ["純文字貼上內容"]);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append("files[]", f));
      if (files.length === 1) {
        fd.append("file", files[0]);
      }
      if (directTxt) {
        fd.append("direct_text", directTxt);
      }
      if (aiCustomPrompt.trim()) {
        fd.append("custom_prompt", aiCustomPrompt.trim());
      }
      const res = await fetch(parseDocumentUrl || ocrUrl, {
        method: "POST",
        body: fd,
        headers: { Accept: "application/json" },
      });
      const json = await parseJsonOrFallback(res, {});
      if (!res.ok || json.ok === false) {
        setMsg(json.message || "AI 活動資料解析失敗");
        return;
      }
      const ex = json.extracted || {};
      const locks = lockedFieldsRef.current;
      const skippedLocked: string[] = [];

      const title = String(ex.name_zh_hk || ex.title || "").trim();
      const titleEn = String(ex.name_en || "").trim();
      if (title) {
        if (!locks.nameZh) setNameZh(title);
        else skippedLocked.push("活動名稱（中）");
      }
      if (titleEn) {
        if (!locks.nameEn) setNameEn(titleEn);
        else skippedLocked.push("活動名稱（英）");
      } else if (title) {
        if (!locks.nameEn) setNameEn(title);
        else skippedLocked.push("活動名稱（英）");
      }

      if (ex.category && EDIT_CATEGORIES.includes(String(ex.category))) {
        if (!locks.category) setCategory(String(ex.category));
        else skippedLocked.push("主類別");
      }
      if (ex.activity_nature && ACTIVITY_NATURES.includes(String(ex.activity_nature))) {
        if (!locks.nature) setActivityNature(String(ex.activity_nature));
        else skippedLocked.push("活動性質");
      }
      if (Array.isArray(ex.activity_tags) && ex.activity_tags.length > 0) {
        if (!locks.activityTags) {
          setActivityTags(ex.activity_tags.map(String).filter((t: string) => availableActivityTags.includes(t)));
        } else {
          skippedLocked.push("學生活動類別");
        }
      }
      if (Array.isArray(ex.department_codes) && ex.department_codes.length > 0) {
        if (!locks.departments) {
          setDepartments(ex.department_codes.map(String));
        } else {
          skippedLocked.push("負責科組／部門");
        }
      }
      if (ex.academic_year && typeof ex.academic_year === "string") {
        if (!locks.year) setYear(String(ex.academic_year));
        else skippedLocked.push("學年");
      }
      if (Array.isArray(ex.forms) && ex.forms.length > 0) {
        if (!locks.forms) setForms(ex.forms.map(String));
        else skippedLocked.push("開放參與級別");
      }
      if (Array.isArray(ex.teachers) && ex.teachers.length > 0) {
        setDynamicTeachers(ex.teachers);
      }
      if (Array.isArray(ex.teacher_ids) && ex.teacher_ids.length > 0) {
        if (!locks.teachers) {
          setTeacherIds(ex.teacher_ids.map((id: number | string) => String(id)));
        } else {
          skippedLocked.push("負責教師");
        }
      }
      if (ex.club_id != null && ex.club_id !== "") {
        if (!locks.clubId) setClubId(String(ex.club_id));
        else skippedLocked.push("連結學會");
      }
      if (ex.achievement_level_id != null && ex.achievement_level_id !== "") {
        if (!locks.levelId) setLevelId(String(ex.achievement_level_id));
        else skippedLocked.push("成就環境級別");
      }
      if (typeof ex.organizer === "string" && ex.organizer.trim() !== "") {
        if (!locks.organizer) setOrganizer(ex.organizer.trim());
        else skippedLocked.push("主辦機構");
      }
      if (typeof ex.co_organizer === "string" && ex.co_organizer.trim() !== "") {
        if (!locks.coOrganizer) setCoOrganizer(ex.co_organizer.trim());
        else skippedLocked.push("協辦機構");
      }
      if (typeof ex.competition_track === "string" && ex.competition_track.trim() !== "") {
        if (!locks.competitionTrack) setCompetitionTrack(ex.competition_track.trim());
        else skippedLocked.push("比賽組別 / 項目");
      }
      if (typeof ex.venue === "string" && ex.venue.trim() !== "") {
        if (!locks.venue) setVenue(ex.venue.trim());
        else skippedLocked.push("地點");
      }
      if (typeof ex.external_url === "string" && ex.external_url.trim() !== "") {
        if (!locks.externalUrl) setExternalUrl(ex.external_url.trim());
        else skippedLocked.push("官方網址");
      }
      if (typeof ex.issue_date === "string" && ex.issue_date.trim() !== "") {
        if (!locks.issueDate) setIssueDate(ex.issue_date.trim());
        else skippedLocked.push("開始 / 簽發日期");
      }

      const rawVirtues = (ex.acorn_tags || []) as string[];
      const validTags: AcornTagKey[] = [];
      rawVirtues.forEach(t => {
        const nk = normalizeVirtueTag(String(t));
        if (nk && !validTags.includes(nk)) validTags.push(nk);
      });
      if (validTags.length > 0) {
        if (!locks.virtues) {
          setAcornTags(validTags);
          rebalanceEvenly(validTags);
        } else {
          skippedLocked.push("六育預設維度");
        }
      }

      const st = (ex.stages || []) as Array<{
        stage_name_zh_hk?: string;
        stage_name_en?: string;
        date?: string;
        end_date?: string;
        start_time?: string;
        end_time?: string;
        time_slot?: string;
      }>;
      if (st.length) {
        if (!locks.stages) {
          setStages(st.map((s, i) => ({
            id: `ai-${Date.now()}-${i}`,
            label: s.stage_name_zh_hk || "",
            labelEn: s.stage_name_en || "",
            date: s.date || "",
            endDate: s.end_date || "",
            startTime: s.start_time || "",
            endTime: s.end_time || "",
            timeSlot: s.time_slot || "",
          })));
        } else {
          skippedLocked.push("賽程日程");
        }
      }

      const teacherSummary = Array.isArray(ex.teacher_names) && ex.teacher_names.length > 0
        ? `（負責老師：${ex.teacher_names.join("、")}）`
        : "";
      const lockNote = skippedLocked.length > 0
        ? `；已保護鎖定欄位：${skippedLocked.join("、")}`
        : "";
      setOkMsg(`✨ 已由 GB10 智能解析 ${files.length} 份活動資料「${title || files.map(f => f.name).join("、")}」並自動預填${teacherSummary}${lockNote}，請核對後儲存。`);
    } catch (err) {
      const detail = err instanceof Error && err.message ? `（${err.message}）` : "";
      setMsg(`AI 活動資料解析失敗${detail}，請確認網絡連線後重試。`);
    } finally {
      setAiBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const removeStage = (ev: Stage) => {
    if (ev.dbId && ev.dbId > 0) {
      setDeletedSchedules(prev => (prev.includes(ev.dbId!) ? prev : [...prev, ev.dbId!]));
    }
    setStages(p => p.filter(s => s.id !== ev.id));
  };

  const handleSave = async () => {
    if (!nameZh.trim() && !nameEn.trim()) {
      setMsg("請填寫活動名稱。");
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(storeUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name_zh_hk: nameZh.trim(),
          name_en: nameEn.trim() || nameZh.trim(),
          category,
          activity_nature: activityNature,
          activity_tags: activityTags,
          department_codes: departments,
          academic_year: year,
          club_id: clubId === "" ? null : Number(clubId),
          teacher_ids: teacherIds.map(Number).filter(n => n > 0),
          forms,
          stages: stages.map(s => ({
            id: s.dbId || undefined,
            stage_name_zh_hk: s.label,
            stage_name_en: s.labelEn,
            date: s.date,
            end_date: s.endDate || "",
            start_time: s.startTime || "",
            end_time: s.endTime || "",
            time_slot: s.timeSlot || "",
          })),
          deleted_schedules: deletedSchedules,
          acorn_tags: acornTags,
          acorn_weights: acornWeights,
          achievement_level_id: levelId === "" ? null : Number(levelId),
          status,
          organizer: organizer.trim(),
          co_organizer: coOrganizer.trim(),
          competition_track: competitionTrack.trim(),
          venue: venue.trim(),
          external_url: externalUrl.trim(),
          issue_date: issueDate.trim(),
          signatory_name_title: signatory.trim(),
        }),
      });
      const json = await parseJsonOrFallback(res, {});
      if (!res.ok || json.ok === false) {
        setMsg(json.message || "儲存失敗");
        return;
      }
      setOkMsg(json.message || "已儲存");
      window.location.href = json.redirect || listUrl;
    } catch {
      setMsg("儲存失敗，請重試。");
    } finally {
      setSaving(false);
    }
  };

  const totalWeight = acornTags.reduce((acc, t) => acc + (acornWeights[t] ?? 0), 0);

  return (
    <div style={{
      fontFamily: F, background: ERP.colors.pageBg, minHeight: "100%",
      padding: "20px 24px 48px",
    }}>
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <button
          type="button"
          onClick={goList}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 14,
            padding: "6px 10px", border: `1px solid ${ERP.colors.border}`,
            borderRadius: ERP.radius.md, background: ERP.colors.surface,
            color: ERP.colors.textSecondary, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: F,
          }}
        >
          <ArrowLeft size={13} /> 返回活動總表
        </button>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 18, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: ERP.radius.md,
              background: isEdit ? ERP.colors.accentPale : ERP.colors.successLight,
              border: `1px solid ${isEdit ? ERP.colors.accentLight : "#6EE7B7"}`,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {isEdit ? <Layers size={18} color={ERP.colors.accent} /> : <Plus size={18} color={ERP.colors.success} />}
            </div>
            <div>
              <div style={{ fontSize: 11, color: ERP.colors.textMuted, letterSpacing: "0.06em", textTransform: "uppercase" as const }}>
                {isEdit ? "編輯活動 Edit Activity" : "新增活動 Create Activity"}
              </div>
              <h1 style={{ margin: "2px 0 0", fontSize: 22, fontWeight: 800, color: ERP.colors.textPrimary }}>
                {nameZh || nameEn || (isEdit ? `活動 #${activityId}` : "填寫活動資料")}
              </h1>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => setAllLocks(lockedCount === 0)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                padding: "8px 12px", borderRadius: ERP.radius.md,
                border: `1px solid ${lockedCount > 0 ? "#F59E0B" : ERP.colors.border}`,
                background: lockedCount > 0 ? "#FFFBEB" : ERP.colors.surface,
                color: lockedCount > 0 ? "#B45309" : ERP.colors.textSecondary,
                fontWeight: 700, fontSize: 12, cursor: "pointer", fontFamily: F,
              }}
            >
              {lockedCount > 0 ? <Unlock size={13} /> : <Lock size={13} />}
              {lockedCount > 0 ? `一鍵解鎖全部欄位 (${lockedCount})` : "一鍵鎖定全部欄位"}
            </button>
            {isEdit && (
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "8px 14px", borderRadius: ERP.radius.md,
                  border: "1px solid #99F6E4", background: "#F0FDFA",
                  color: "#0F766E", fontWeight: 700, fontSize: 13,
                  cursor: "pointer", fontFamily: F,
                }}
              >
                <QrCode size={15} /> 📱 QR 簽到
              </button>
            )}
          </div>
        </div>

        {(okMsg || msg) && (
          <div style={{
            marginBottom: 14, padding: "10px 14px", borderRadius: ERP.radius.md,
            background: msg ? "#FEF2F2" : "#F0FDF4",
            border: `1px solid ${msg ? "#FECACA" : "#BBF7D0"}`,
            color: msg ? "#991B1B" : "#166534", fontSize: 13, fontWeight: 600,
          }}>
            {msg || okMsg}
          </div>
        )}

        {/* Global AI Multi-Document Parse Dropzone (supports incremental queuing across multiple picks) */}
        <div
          onClick={() => { if (!aiBusy) fileRef.current?.click(); }}
          onDragOver={e => { e.preventDefault(); e.stopPropagation(); }}
          onDrop={e => {
            e.preventDefault();
            if (!aiBusy && e.dataTransfer.files?.length) addQueuedFiles(e.dataTransfer.files);
          }}
          style={{
            marginBottom: 16, padding: "18px 20px", borderRadius: ERP.radius.lg, cursor: aiBusy ? "default" : "pointer",
            border: `1.5px dashed ${ERP.colors.accent}`,
            background: "linear-gradient(135deg, #EEF2FF 0%, #F0FDF4 100%)",
            display: "flex", flexDirection: "column" as const, gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14, flexWrap: "wrap" as const }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 42, height: 42, borderRadius: ERP.radius.md, background: "#fff",
                border: `1px solid ${ERP.colors.accentLight}`,
                display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
              }}>
                <Sparkles size={18} color={ERP.colors.accent} />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 800, color: ERP.colors.textPrimary }}>
                  ✨ 上載活動資料 (AI 智能解析預填 · 支援分次累加多檔案)
                </div>
                <div style={{ fontSize: 11, color: ERP.colors.textMuted, marginTop: 2 }}>
                  可一次選取或分次逐個加入多份通告、比賽章程、訓練時間表或圖片 (PDF / Word / JPG / PNG) · 已鎖定欄位不會被覆蓋
                </div>
                {uploadedFileNames.length > 0 && (
                  <div style={{ fontSize: 11, color: ERP.colors.accent, fontWeight: 700, marginTop: 4 }}>
                    {aiBusy ? "⏳ 正在由 GB10 合併解析：" : "📄 最近已解析："}
                    {uploadedFileNames.join("、")}
                  </div>
                )}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" as const }}>
              <button
                type="button"
                disabled={aiBusy}
                onClick={e => { e.stopPropagation(); handleAiDocuments(null); }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 12px",
                  borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
                  background: "#fff", fontSize: 12, fontWeight: 700, fontFamily: F, cursor: "pointer",
                }}
              >
                <Sparkles size={13} /> 模擬預填
              </button>
              <button
                type="button"
                disabled={aiBusy}
                onClick={e => { e.stopPropagation(); fileRef.current?.click(); }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px",
                  borderRadius: ERP.radius.md, border: queuedFiles.length > 0 ? `1px solid ${ERP.colors.accent}` : "none",
                  background: queuedFiles.length > 0 ? "#fff" : ERP.colors.accent,
                  color: queuedFiles.length > 0 ? ERP.colors.accent : "#fff",
                  fontSize: 12, fontWeight: 700, fontFamily: F, cursor: "pointer",
                }}
              >
                <Upload size={13} /> {queuedFiles.length > 0 ? "+ 繼續加入檔案" : "選擇檔案（可分次加入）"}
              </button>
              {queuedFiles.length > 0 && (
                <button
                  type="button"
                  disabled={aiBusy}
                  onClick={e => { e.stopPropagation(); void handleAiDocuments(queuedFiles); }}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 16px",
                    borderRadius: ERP.radius.md, border: "none",
                    background: "linear-gradient(135deg, #2563EB 0%, #059669 100%)",
                    color: "#fff", fontSize: 12, fontWeight: 800, fontFamily: F, cursor: "pointer",
                    boxShadow: "0 2px 8px rgba(37,99,235,0.28)",
                  }}
                >
                  <Sparkles size={13} /> {aiBusy ? "GB10 解析中…" : `開始 AI 合併解析 (${queuedFiles.length} 份)`}
                </button>
              )}
            </div>
          </div>

          {queuedFiles.length > 0 && (
            <div
              onClick={e => e.stopPropagation()}
              style={{
                display: "flex", flexWrap: "wrap" as const, gap: 6, alignItems: "center",
                paddingTop: 10, borderTop: `1px dashed ${ERP.colors.accentLight}`,
              }}
            >
              <span style={{ fontSize: 11, fontWeight: 700, color: ERP.colors.textSecondary }}>
                已加入佇列 ({queuedFiles.length})：
              </span>
              {queuedFiles.map((f, idx) => (
                <span
                  key={`${f.name}-${f.size}-${idx}`}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    padding: "4px 9px", borderRadius: ERP.radius.full,
                    background: "#fff", border: `1px solid ${ERP.colors.accentLight}`,
                    fontSize: 11, fontWeight: 700, color: ERP.colors.textPrimary,
                  }}
                >
                  <span>{f.name}</span>
                  <span style={{ fontSize: 10, color: ERP.colors.textMuted }}>
                    ({f.size >= 1024 * 1024 ? `${(f.size / 1024 / 1024).toFixed(1)}MB` : `${Math.max(1, Math.round(f.size / 1024))}KB`})
                  </span>
                  <button
                    type="button"
                    disabled={aiBusy}
                    aria-label={`移除 ${f.name}`}
                    onClick={() => removeQueuedFile(idx)}
                    style={{
                      border: "none", background: "transparent", cursor: "pointer",
                      display: "inline-flex", padding: 0, color: ERP.colors.textMuted,
                    }}
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
              <button
                type="button"
                disabled={aiBusy}
                onClick={() => setQueuedFiles([])}
                style={{
                  marginLeft: "auto", padding: "3px 8px", borderRadius: ERP.radius.sm,
                  border: `1px solid ${ERP.colors.border}`, background: "#fff",
                  fontSize: 11, fontWeight: 600, color: ERP.colors.textMuted, cursor: "pointer", fontFamily: F,
                }}
              >
                清空列表
              </button>
            </div>
          )}

          {/* Dual-track switcher: Track B Multi-File vs Track A Direct Text Paste + AI Override Prompt */}
          <div
            onClick={e => e.stopPropagation()}
            style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 10, borderTop: `1px dashed ${ERP.colors.accentLight}` }}
          >
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" as const, alignItems: "center" }}>
              <button
                type="button"
                onClick={() => setAiTrack("file")}
                style={{
                  padding: "5px 11px", borderRadius: ERP.radius.full, fontSize: 11.5, fontWeight: 700, fontFamily: F, cursor: "pointer",
                  border: `1px solid ${aiTrack === "file" ? ERP.colors.accent : ERP.colors.border}`,
                  background: aiTrack === "file" ? ERP.colors.accent : "#fff",
                  color: aiTrack === "file" ? "#fff" : ERP.colors.textSecondary,
                }}
              >
                📁 軌道 B：多檔案上載辨識
              </button>
              <button
                type="button"
                onClick={() => setAiTrack("text")}
                style={{
                  padding: "5px 11px", borderRadius: ERP.radius.full, fontSize: 11.5, fontWeight: 700, fontFamily: F, cursor: "pointer",
                  border: `1px solid ${aiTrack === "text" ? "#059669" : ERP.colors.border}`,
                  background: aiTrack === "text" ? "#059669" : "#fff",
                  color: aiTrack === "text" ? "#fff" : ERP.colors.textSecondary,
                }}
              >
                ⚡ 軌道 A：貼上通告／課節文字極速解析（支援 1p–10p）
              </button>
            </div>

            {aiTrack === "text" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <textarea
                  value={aiDirectText}
                  onChange={e => setAiDirectText(e.target.value)}
                  rows={4}
                  placeholder={"請貼上複製的通告文字、比賽章程或課節時間表（例：24/11 7p-8p 禮堂 中四至中五講座）...\n支援本校 1p–10p 課節時間矩陣自動換算 24 小時制 HH:mm"}
                  style={{ ...inputStyle, resize: "vertical", fontSize: 12, background: "#fff", minHeight: 82 }}
                />
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" as const }}>
                  <button
                    type="button"
                    disabled={aiBusy || (!aiDirectText.trim() && queuedFiles.length === 0)}
                    onClick={() => void handleAiDocuments(queuedFiles)}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 15px",
                      borderRadius: ERP.radius.md, border: "none",
                      background: "linear-gradient(135deg, #059669 0%, #2563EB 100%)",
                      color: "#fff", fontSize: 12, fontWeight: 800, fontFamily: F,
                      cursor: aiBusy || (!aiDirectText.trim() && queuedFiles.length === 0) ? "not-allowed" : "pointer",
                      opacity: aiBusy || (!aiDirectText.trim() && queuedFiles.length === 0) ? 0.55 : 1,
                    }}
                  >
                    <Sparkles size={13} /> {aiBusy ? "GB10 極速解析中…" : "⚡ 開始 AI 純文字極速解析"}
                  </button>
                  {aiDirectText.trim() && (
                    <button
                      type="button"
                      onClick={() => setAiDirectText("")}
                      style={{
                        padding: "6px 10px", borderRadius: ERP.radius.sm, border: `1px solid ${ERP.colors.border}`,
                        background: "#fff", color: ERP.colors.textMuted, fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: F,
                      }}
                    >清空文字</button>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" as const }}>
              <span style={{ fontSize: 11.5, fontWeight: 700, color: ERP.colors.textSecondary, whiteSpace: "nowrap" as const }}>
                🤖 AI 額外指令（選填・最高優先）：
              </span>
              <input
                type="text"
                value={aiCustomPrompt}
                onChange={e => setAiCustomPrompt(e.target.value)}
                placeholder="例：所有場次時間統一填 16:15-18:15 ／ 開放級別只限 F4-F5"
                style={{ ...inputStyle, flex: 1, minWidth: 220, padding: "6px 10px", fontSize: 12, background: "#fff" }}
              />
            </div>
          </div>

          {/* Omit strict accept filter so Android Chrome never hides PDF/DOC/DOCX in native file picker; backend validates via magic bytes */}
          <input
            ref={fileRef}
            type="file"
            multiple
            style={{ display: "none" }}
            onChange={e => addQueuedFiles(e.target.files)}
          />
        </div>

        <Section label="基本資訊" sub="Basic Info">
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
            <Field label="活動名稱（中）" hint="必填" locked={lockedFields.nameZh} onToggleLock={() => toggleLock("nameZh")}>
              <input value={nameZh} onChange={e => setNameZh(e.target.value)} placeholder="例：第十九屆黃大仙區傑出學生選舉" style={inputStyle} />
            </Field>
            <Field label="活動名稱（英）" locked={lockedFields.nameEn} onToggleLock={() => toggleLock("nameEn")}>
              <input value={nameEn} onChange={e => setNameEn(e.target.value)} placeholder="e.g. 19th Wong Tai Sin Outstanding Student Election" style={inputStyle} />
            </Field>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
            <Field label="連結學會 Linked Club" hint="Optional" locked={lockedFields.clubId} onToggleLock={() => toggleLock("clubId")}>
              <div style={{ position: "relative" }}>
                <select
                  name="club_id"
                  value={clubId}
                  onChange={e => applyClubLink(e.target.value)}
                  style={{ ...inputStyle, paddingRight: 28, appearance: "none" as const, cursor: "pointer" }}
                >
                  <option value="">— 不連結學會 —</option>
                  {clubs.map(c => (
                    <option key={c.id} value={String(c.id)}>
                      {c.label || c.zhName || c.enName || `Club #${c.id}`}
                    </option>
                  ))}
                </select>
                <ChevronDown size={13} color={ERP.colors.textMuted} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </Field>

            <Field label="學年" hint="Academic Year" locked={lockedFields.year} onToggleLock={() => toggleLock("year")}>
              <div style={{ position: "relative" }}>
                <select
                  name="academic_year"
                  value={year}
                  onChange={e => setYear(e.target.value)}
                  style={{ ...inputStyle, paddingRight: 28, appearance: "none" as const, cursor: "pointer" }}
                >
                  {academicYears.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
                <ChevronDown size={13} color={ERP.colors.textMuted} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </Field>
          </div>

          <Field label="活動性質" hint="比賽 / 獎項 / 課程 / 活動" locked={lockedFields.nature} onToggleLock={() => toggleLock("nature")}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
              {ACTIVITY_NATURES.map(n => {
                const active = activityNature === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setActivityNature(n)}
                    style={{
                      padding: "9px 8px", borderRadius: ERP.radius.md, cursor: "pointer",
                      border: `1.5px solid ${active ? ERP.colors.accent : ERP.colors.border}`,
                      background: active ? ERP.colors.accentPale : ERP.colors.pageBg,
                      color: active ? ERP.colors.accent : ERP.colors.textSecondary,
                      fontSize: 13, fontWeight: 700, fontFamily: F,
                    }}
                  >
                    {n}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="學生活動類別（可多選）" hint="校本活動標籤 · 可於系統設定管理" locked={lockedFields.activityTags} onToggleLock={() => toggleLock("activityTags")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center" }}>
              {availableActivityTags.map(t => {
                const active = activityTags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleActivityTag(t)}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "5px 11px", borderRadius: ERP.radius.full, cursor: "pointer",
                      border: `1.5px solid ${active ? ERP.colors.accent : ERP.colors.border}`,
                      background: active ? ERP.colors.accentPale : ERP.colors.pageBg,
                      color: active ? ERP.colors.accent : ERP.colors.textSecondary,
                      fontSize: 12, fontWeight: 700, fontFamily: F,
                    }}
                  >
                    {active ? <Check size={11} /> : <Tag size={10} />}
                    {t}
                  </button>
                );
              })}
              <a
                href="/teacher/activity-categories"
                style={{
                  marginLeft: 4, fontSize: 11, fontWeight: 700, color: ERP.colors.accent,
                  textDecoration: "none", padding: "4px 8px", borderRadius: ERP.radius.sm,
                  border: `1px dashed ${ERP.colors.accentLight}`, background: "#F8FAFC",
                }}
              >
                ⚙️ 管理選項
              </a>
            </div>
          </Field>

          <Field label="負責科組／部門（選填・可多選）" hint="Department / Committee · 可於系統設定管理" locked={lockedFields.departments} onToggleLock={() => toggleLock("departments")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8, alignItems: "center" }}>
              {availableDepartments.map(d => {
                const active = departments.includes(d.code);
                return (
                  <button
                    key={d.code}
                    type="button"
                    onClick={() => toggleDepartment(d.code)}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 4,
                      padding: "5px 10px", borderRadius: ERP.radius.md, cursor: "pointer",
                      border: `1.5px solid ${active ? "#0F766E" : ERP.colors.border}`,
                      background: active ? "#F0FDFA" : ERP.colors.pageBg,
                      color: active ? "#0F766E" : ERP.colors.textSecondary,
                      fontSize: 11, fontWeight: 700, fontFamily: F,
                    }}
                  >
                    {active ? <Check size={11} /> : <Building2 size={11} />}
                    {d.label}
                  </button>
                );
              })}
              {departments.filter(c => !availableDepartments.some(p => p.code === c)).map(custom => (
                <button
                  key={custom}
                  type="button"
                  onClick={() => toggleDepartment(custom)}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 4,
                    padding: "5px 10px", borderRadius: ERP.radius.md, cursor: "pointer",
                    border: "1.5px solid #0F766E", background: "#F0FDFA", color: "#0F766E",
                    fontSize: 11, fontWeight: 700, fontFamily: F,
                  }}
                >
                  <Check size={11} /> {custom} <X size={11} />
                </button>
              ))}
              <a
                href="/teacher/departments"
                style={{
                  marginLeft: 4, fontSize: 11, fontWeight: 700, color: "#0F766E",
                  textDecoration: "none", padding: "4px 8px", borderRadius: ERP.radius.sm,
                  border: "1px dashed #99F6E4", background: "#F0FDFA",
                }}
              >
                ⚙️ 管理科組
              </a>
            </div>
            <div style={{ display: "flex", gap: 8, maxWidth: 360 }}>
              <input
                value={customDeptInput}
                onChange={e => setCustomDeptInput(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addCustomDepartment(); } }}
                placeholder="自訂科組代碼（如 S-HIST / C-STEM）後按新增…"
                style={{ ...inputStyle, padding: "6px 10px", fontSize: 12 }}
              />
              <button
                type="button"
                onClick={addCustomDepartment}
                style={{
                  padding: "6px 12px", borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
                  background: ERP.colors.surface, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: F, whiteSpace: "nowrap",
                }}
              >
                + 新增科組
              </button>
            </div>
          </Field>

          <Field label="負責教師（可多選）" hint="Teachers in Charge · 觸控友善標籤選擇" locked={lockedFields.teachers} onToggleLock={() => toggleLock("teachers")}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <UserCog size={13} color={ERP.colors.textMuted} />
              <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>已選 {teacherIds.length} 位 · 點擊標籤或搜尋加入（無需 Ctrl）</span>
            </div>
            {teacherIds.map(id => (
              <input key={`tid-${id}`} type="hidden" name="teacher_ids[]" value={id} />
            ))}
            <div ref={teacherBoxRef} style={{ position: "relative" }}>
              <div
                style={{
                  display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center",
                  minHeight: 44, padding: "6px 10px", borderRadius: ERP.radius.md,
                  border: `1.5px solid ${teacherMenuOpen ? ERP.colors.accent : ERP.colors.border}`,
                  background: ERP.colors.surface, cursor: "text",
                }}
                onClick={() => setTeacherMenuOpen(true)}
              >
                {teacherIds.map(id => {
                  const t = teacherOpts.find(o => String(o.id) === id);
                  if (!t) return null;
                  return (
                    <span key={id} style={{
                      display: "inline-flex", alignItems: "center", gap: 4, padding: "4px 8px",
                      borderRadius: ERP.radius.full, fontSize: 12, fontWeight: 700, fontFamily: F,
                      background: ERP.colors.accentPale, color: ERP.colors.accent,
                      border: `1px solid ${ERP.colors.accentLight}`,
                    }}>
                      {t.label}
                      <button
                        type="button"
                        aria-label={`移除 ${t.label}`}
                        onClick={e => { e.stopPropagation(); toggleTeacher(id); }}
                        style={{
                          border: "none", background: "transparent", cursor: "pointer",
                          display: "inline-flex", padding: 0, color: ERP.colors.accent,
                        }}
                      >
                        <X size={12} />
                      </button>
                    </span>
                  );
                })}
                <input
                  value={teacherSearch}
                  onChange={e => { setTeacherSearch(e.target.value); setTeacherMenuOpen(true); }}
                  onFocus={() => setTeacherMenuOpen(true)}
                  placeholder={teacherIds.length ? "繼續搜尋加入…" : "搜尋教師姓名…"}
                  style={{
                    flex: 1, minWidth: 120, border: "none", outline: "none",
                    background: "transparent", fontSize: 13, fontFamily: F, padding: "4px 0",
                  }}
                />
              </div>
              {teacherMenuOpen && (
                <div style={{
                  position: "absolute", left: 0, right: 0, top: "100%", marginTop: 4, zIndex: 30,
                  maxHeight: 220, overflowY: "auto", background: ERP.colors.surface,
                  border: `1px solid ${ERP.colors.border}`, borderRadius: ERP.radius.md,
                  boxShadow: "0 8px 24px rgba(15,23,42,0.12)",
                }}>
                  {teacherFiltered.length === 0 ? (
                    <div style={{ padding: 12, fontSize: 12, color: ERP.colors.textMuted }}>
                      {teacherOpts.length === teacherIds.length ? "已選取全部教師" : "沒有符合的教師"}
                    </div>
                  ) : teacherFiltered.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        toggleTeacher(String(t.id));
                        setTeacherSearch("");
                        setTeacherMenuOpen(true);
                      }}
                      style={{
                        display: "flex", width: "100%", textAlign: "left" as const,
                        padding: "10px 12px", border: "none", background: "transparent",
                        borderBottom: `1px solid ${ERP.colors.border}`,
                        fontSize: 13, fontWeight: 600, fontFamily: F, cursor: "pointer",
                        color: ERP.colors.textPrimary,
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Field>

          <Field label="開放參與級別 Eligible Forms" hint="F1–F6 / All · 不是班別" locked={lockedFields.forms} onToggleLock={() => toggleLock("forms")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(targetForms.length ? targetForms : formOptions).map(code => {
                const active = forms.includes(code);
                return (
                  <label
                    key={code}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 6,
                      padding: "7px 12px", borderRadius: ERP.radius.md, cursor: "pointer",
                      border: `1.5px solid ${active ? ERP.colors.accent : ERP.colors.border}`,
                      background: active ? ERP.colors.accentPale : ERP.colors.pageBg,
                      color: active ? ERP.colors.accent : ERP.colors.textSecondary,
                      fontSize: 12, fontWeight: 700, fontFamily: F,
                    }}
                  >
                    <input
                      type="checkbox"
                      name="forms[]"
                      value={code}
                      checked={active}
                      onChange={() => toggleForm(code)}
                      style={{ accentColor: ERP.colors.accent }}
                    />
                    {code === "All" ? "全校 All" : code}
                  </label>
                );
              })}
            </div>
            <div style={{ fontSize: 11, color: ERP.colors.textMuted, marginTop: 8 }}>
              可參與年級（Form），例如 F3 涵蓋 3A / 3B / 3C。已選：{forms.map(f => f === "All" ? "全校 All" : f).join("、") || "（無）"}
            </div>
          </Field>
        </Section>

        <Section label="外部 / 官方資料" sub="External / Official Details">
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
            <Field label="主辦機構 Organizer" hint="必填（校外比賽）" locked={lockedFields.organizer} onToggleLock={() => toggleLock("organizer")}>
              <input
                value={organizer}
                onChange={e => setOrganizer(e.target.value)}
                placeholder="例：東九龍青年社"
                style={inputStyle}
              />
            </Field>
            <Field label="協辦機構 Co-organizer" hint="Optional" locked={lockedFields.coOrganizer} onToggleLock={() => toggleLock("coOrganizer")}>
              <input
                value={coOrganizer}
                onChange={e => setCoOrganizer(e.target.value)}
                placeholder="例：黃大仙區傑出學生協會"
                style={inputStyle}
              />
            </Field>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
            <Field label="比賽組別 / 項目 Competition Track" hint="Optional" locked={lockedFields.competitionTrack} onToggleLock={() => toggleLock("competitionTrack")}>
              <input
                value={competitionTrack}
                onChange={e => setCompetitionTrack(e.target.value)}
                placeholder="例：初中組 (F1–F3) 及 高中組 (F4–F6)"
                style={inputStyle}
              />
            </Field>
            <Field label="地點 Venue" locked={lockedFields.venue} onToggleLock={() => toggleLock("venue")}>
              <input
                value={venue}
                onChange={e => setVenue(e.target.value)}
                placeholder="例：慈雲山中央遊樂場硬地五人足球場"
                style={inputStyle}
              />
            </Field>
          </div>
          <Field label="官方網址 External URL" hint="Optional" locked={lockedFields.externalUrl} onToggleLock={() => toggleLock("externalUrl")}>
            <input
              type="url"
              value={externalUrl}
              onChange={e => setExternalUrl(e.target.value)}
              placeholder="https://"
              style={inputStyle}
            />
          </Field>
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 14 }}>
            <Field label="開始 / 簽發日期 Issue Date" locked={lockedFields.issueDate} onToggleLock={() => toggleLock("issueDate")}>
              <input
                type="date"
                value={issueDate}
                onChange={e => setIssueDate(e.target.value)}
                style={inputStyle}
              />
            </Field>
            <Field label="簽發人姓名及職銜 Signatory" hint="Optional">
              <input
                value={signatory}
                onChange={e => setSignatory(e.target.value)}
                placeholder="例：陳大文 主席"
                style={inputStyle}
              />
            </Field>
          </div>
        </Section>

        <Section
          label="賽程 / 日程"
          sub="Sub-events & Schedule"
          rightAction={<LockBadge locked={lockedFields.stages} onToggle={() => toggleLock("stages")} />}
        >
          <div style={{
            marginBottom: 14, padding: 14, borderRadius: ERP.radius.md,
            border: `1px solid ${ERP.colors.border}`, background: ERP.colors.pageBg,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, flexWrap: "wrap" }}>
              <Zap size={14} color="#D97706" />
              <span style={{ fontSize: 12, fontWeight: 800 }}>賽程/日程 快速貼上區</span>
              <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>
                支援 YYYY-MM-DD、YYYYMMDD（如 20251001）、D/M/YYYY 或 2026年5月24日
              </span>
            </div>
            <textarea
              value={schedulePaste}
              onChange={e => setSchedulePaste(e.target.value)}
              rows={3}
              placeholder={"初賽, 20251001\n決賽, Final, 2025-10-15\n頒獎典禮, 2026年10月25日"}
              style={{
                ...inputStyle, resize: "vertical", fontFamily: ERP.font.mono, fontSize: 12,
                background: "#FAFBFC", minHeight: 72,
              }}
            />
            <div style={{ marginTop: 8, display: "flex", gap: 8, flexWrap: "wrap" as const }}>
              <button
                type="button"
                onClick={() => navigator.clipboard.readText().then(t => setSchedulePaste(t)).catch(() => {})}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px",
                  borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
                  background: "#fff", fontSize: 12, fontWeight: 700, fontFamily: F, cursor: "pointer",
                }}
              >
                <ClipboardPaste size={13} /> 貼上
              </button>
              <button
                type="button"
                onClick={handleSmartParseSchedule}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6, padding: "7px 12px",
                  borderRadius: ERP.radius.md, border: "1px solid #FDE68A",
                  background: "#FFFBEB", color: "#92400E", fontSize: 12, fontWeight: 700, fontFamily: F, cursor: "pointer",
                }}
              >
                <Zap size={13} /> ⚡ 智能解析 (Smart Parse)
              </button>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {deletedSchedules.map(id => (
              <input key={`del-${id}`} type="hidden" name="deleted_schedules[]" value={id} />
            ))}
            {stages.length === 0 && (
              <div style={{
                padding: "14px 12px", textAlign: "center" as const, fontSize: 12,
                color: ERP.colors.textMuted, border: `1px dashed ${ERP.colors.border}`,
                borderRadius: ERP.radius.md, background: "#FAFBFC",
              }}>
                尚未設定賽程階段（單次活動可留空）。可新增階段，或貼上文字後智能解析。
              </div>
            )}
            {stages.map((ev, idx) => (
              <div
                key={ev.id}
                className="schedule-row row gx-2 align-items-center flex-nowrap flex-md-wrap"
                data-schedule-id={ev.dbId || ""}
                style={{
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  alignItems: isMobile ? "stretch" : "center",
                  flexWrap: isMobile ? "wrap" : "nowrap",
                  gap: 8,
                  padding: "10px 12px",
                  background: ERP.colors.pageBg,
                  border: `1px solid ${ERP.colors.border}`,
                  borderRadius: ERP.radius.md,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, width: isMobile ? "100%" : "auto", flexShrink: 0 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: ERP.radius.sm, flexShrink: 0,
                    background: ERP.colors.accentPale, border: `1px solid ${ERP.colors.accentLight}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, fontWeight: 800, color: ERP.colors.accent,
                  }}>{idx + 1}</div>
                  <input
                    value={ev.label}
                    placeholder="階段名稱（中文）"
                    onChange={e => setStages(p => p.map(s => s.id === ev.id ? { ...s, label: e.target.value } : s))}
                    style={{ ...inputStyle, flex: isMobile ? 1 : "0 0 150px", minWidth: isMobile ? 0 : 150, padding: "6px 8px" }}
                  />
                </div>
                <input
                  value={ev.labelEn}
                  placeholder="English name"
                  onChange={e => setStages(p => p.map(s => s.id === ev.id ? { ...s, labelEn: e.target.value } : s))}
                  style={{ ...inputStyle, flex: 1, minWidth: 0, padding: "6px 8px", width: isMobile ? "100%" : undefined }}
                />
                <div style={{
                  display: "flex", alignItems: "center", gap: 5,
                  width: isMobile ? "100%" : "auto", flexShrink: 0,
                }}>
                  <Calendar size={12} color={ERP.colors.textMuted} />
                  <input
                    type="date"
                    value={ev.date}
                    onChange={e => setStages(p => p.map(s => s.id === ev.id ? { ...s, date: e.target.value } : s))}
                    style={{
                      ...inputStyle,
                      flex: isMobile ? 1 : "0 0 132px",
                      minWidth: 126,
                      width: isMobile ? "100%" : 132,
                      maxWidth: "100%",
                      padding: "6px 7px",
                      boxSizing: "border-box",
                    }}
                  />
                  <input
                    type="time"
                    value={ev.startTime || ""}
                    title="開始時間 (HH:mm)"
                    onChange={e => setStages(p => p.map(s => s.id === ev.id ? { ...s, startTime: e.target.value } : s))}
                    style={{
                      ...inputStyle,
                      flex: "0 0 92px",
                      width: 92,
                      padding: "6px 6px",
                      fontSize: 12,
                      boxSizing: "border-box",
                    }}
                  />
                  <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>–</span>
                  <input
                    type="time"
                    value={ev.endTime || ""}
                    title="結束時間 (HH:mm)"
                    onChange={e => setStages(p => p.map(s => s.id === ev.id ? { ...s, endTime: e.target.value } : s))}
                    style={{
                      ...inputStyle,
                      flex: "0 0 92px",
                      width: 92,
                      padding: "6px 6px",
                      fontSize: 12,
                      boxSizing: "border-box",
                    }}
                  />
                  {ev.timeSlot && (
                    <span style={{
                      fontSize: 10.5, fontWeight: 700, padding: "2px 6px", borderRadius: ERP.radius.xs,
                      background: "#FEF3C7", color: "#92400E", whiteSpace: "nowrap" as const,
                    }}>{ev.timeSlot}</span>
                  )}
                  {ev.endDate && ev.endDate !== ev.date && (
                    <span style={{
                      fontSize: 10.5, fontWeight: 700, padding: "2px 6px", borderRadius: ERP.radius.xs,
                      background: "#EFF6FF", color: "#1D4ED8", whiteSpace: "nowrap" as const,
                    }}>至 {ev.endDate}</span>
                  )}
                  <button type="button" onClick={() => removeStage(ev)} title="刪除階段" style={{
                    width: isMobile ? 36 : 28, height: isMobile ? 36 : 28,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    border: `1px solid ${ERP.colors.border}`, borderRadius: ERP.radius.sm,
                    background: "transparent", color: ERP.colors.textMuted, cursor: "pointer", flexShrink: 0,
                  }}><X size={12} /></button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setStages(p => [...p, { id: `s${Date.now()}`, label: "", labelEn: "", date: "" }])}
              style={{
                display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                padding: "9px 12px", border: `1.5px dashed ${ERP.colors.accentLight}`,
                borderRadius: ERP.radius.md, background: ERP.colors.accentPale,
                color: ERP.colors.accent, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: F,
              }}
            >
              <Plus size={13} color={ERP.colors.accent} /> ➕ 新增賽程 (Add Session)
            </button>
          </div>
        </Section>

        <Section
          label="六育預設維度"
          sub="Six Virtues (德智體群美靈)"
          rightAction={<LockBadge locked={lockedFields.virtues} onToggle={() => toggleLock("virtues")} />}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {CANONICAL_VIRTUES.map(tag => {
              const s = ERP.acornTags[tag];
              const selected = acornTags.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleAcorn(tag)}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    padding: "6px 12px",
                    background: selected ? s.bg : ERP.colors.pageBg,
                    color: selected ? s.color : ERP.colors.textMuted,
                    border: `1.5px solid ${selected ? s.border : ERP.colors.border}`,
                    borderRadius: ERP.radius.full, fontSize: 12, fontWeight: 700,
                    cursor: "pointer", fontFamily: F,
                  }}
                >
                  {selected && <Check size={11} />}
                  {s.label || tag}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setAcornTags([...CANONICAL_VIRTUES]);
                rebalanceEvenly([...CANONICAL_VIRTUES]);
              }}
              style={{
                padding: "6px 10px", borderRadius: ERP.radius.full,
                border: `1px dashed ${ERP.colors.border}`, background: "#fff",
                color: ERP.colors.textSecondary, fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: F,
              }}
            >
              全選六育並均分
            </button>
          </div>
          <div style={{ fontSize: 11, color: ERP.colors.textMuted, marginTop: 10 }}>
            點擊標籤以選取。目前已選：{acornTags.join("、") || "（無）"}
          </div>

          {acornTags.length > 0 && (
            <div style={{ marginTop: 18, paddingTop: 16, borderTop: `1px solid ${ERP.colors.border}` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                <Sliders size={13} color={ERP.colors.accent} />
                <span style={{ fontSize: 12, fontWeight: 800, color: ERP.colors.textPrimary }}>六育權重分配</span>
                <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>Weight Distribution · 合計須為 100%</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                {acornTags.map(tag => {
                  const s = ERP.acornTags[tag];
                  const val = Math.max(0, Math.min(100, acornWeights[tag] ?? 0));
                  return (
                    <div key={tag}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: s.color }}>{s.label || tag}</span>
                        <span style={{
                          fontSize: 12, fontWeight: 800, fontFamily: ERP.font.mono,
                          color: s.color, background: s.bg, border: `1px solid ${s.border}`,
                          padding: "1px 8px", borderRadius: ERP.radius.full,
                        }}>{val}%</span>
                      </div>
                      <input
                        type="range"
                        className="sts-virtue-range"
                        min={0}
                        max={100}
                        value={val}
                        onChange={e => handleWeightChange(tag, Number(e.target.value))}
                        style={{
                          "--virtue-color": s.color,
                          background: `linear-gradient(to right, ${s.color} 0%, ${s.color} ${val}%, #E2E8F0 ${val}%, #E2E8F0 100%)`,
                        } as React.CSSProperties}
                      />
                    </div>
                  );
                })}
              </div>
              <div style={{ marginTop: 10, fontSize: 11, fontWeight: 700, color: totalWeight === 100 ? ERP.colors.success : ERP.colors.red }}>
                合計 {totalWeight}%
              </div>
            </div>
          )}
        </Section>

        <Section
          label="成就環境級別"
          sub="Achievement Level · 決定積點倍率"
          rightAction={<LockBadge locked={lockedFields.levelId} onToggle={() => toggleLock("levelId")} />}
        >
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 10 }}>
            {achievementLevels.map(lv => {
              const selected = String(lv.id) === levelId;
              return (
                <label key={lv.id} style={{
                  display: "flex", flexDirection: "column", gap: 4, cursor: "pointer",
                  padding: "12px 10px", borderRadius: ERP.radius.md, textAlign: "center" as const,
                  border: `1.5px solid ${selected ? ERP.colors.accent : ERP.colors.border}`,
                  background: selected ? ERP.colors.accentPale : ERP.colors.pageBg,
                }}>
                  <input type="radio" name="achievement_level_id" value={String(lv.id)} checked={selected} onChange={() => setLevelId(String(lv.id))} style={{ accentColor: ERP.colors.accent, alignSelf: "center" }} />
                  <span style={{ fontSize: 13, fontWeight: 800, color: selected ? ERP.colors.accent : ERP.colors.textPrimary, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                    <Trophy size={12} /> {lv.code}
                  </span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: ERP.colors.textSecondary }}>{lv.name_zh_hk}</span>
                  <span style={{ fontSize: 10, color: ERP.colors.textMuted }}>{lv.name_en} · {lv.base_points ?? 0} pts</span>
                </label>
              );
            })}
            {achievementLevels.length === 0 && (
              <div style={{ gridColumn: "1 / -1", fontSize: 12, color: ERP.colors.textMuted }}>尚未設定成就級別。請先執行 AchievementLevelSeeder。</div>
            )}
          </div>
        </Section>

        <Section label="狀態與名單" sub="Status & Roster">
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16, alignItems: "start" }}>
            <Field label="活動狀態 Status">
              <div style={{ position: "relative" }}>
                <select value={status} onChange={e => setStatus(e.target.value)} style={{ ...inputStyle, paddingRight: 28, appearance: "none" as const, cursor: "pointer" }}>
                  {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
                <ChevronDown size={13} color={ERP.colors.textMuted} style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} />
              </div>
            </Field>
            <div>
              <div style={{ fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 6 }}>參與名單 Manage Roster</div>
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
                padding: "12px 14px", borderRadius: ERP.radius.md,
                border: `1px solid ${ERP.colors.border}`, background: ERP.colors.pageBg,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: ERP.radius.md,
                    background: ERP.colors.accentPale, border: `1px solid ${ERP.colors.accentLight}`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                  }}>
                    <Users size={16} color={ERP.colors.accent} />
                  </div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: ERP.colors.textPrimary }}>已報名學生</div>
                    <div style={{ fontSize: 11, color: ERP.colors.textMuted }}>Enrolled participants</div>
                  </div>
                </div>
                <span style={{
                  fontSize: 14, fontWeight: 800, color: ERP.colors.accent,
                  background: ERP.colors.accentLight, borderRadius: ERP.radius.full, padding: "2px 10px",
                }}>{enrollmentCount}</span>
              </div>
              {isEdit && rosterUrl ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 10 }}>
                  <a href={rosterUrl} style={{
                    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                    width: "100%", boxSizing: "border-box", padding: "9px 14px",
                    borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.accentLight}`,
                    background: ERP.colors.accentPale, color: ERP.colors.accent,
                    fontSize: 13, fontWeight: 700, fontFamily: F, textDecoration: "none",
                  }}>
                    <Users size={14} /> 管理名單
                  </a>
                  {walkInCount > 0 && walkInsUrl && (
                    <a
                      href={walkInsUrl}
                      className="btn btn-danger"
                      style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                        width: "100%", boxSizing: "border-box", padding: "9px 14px",
                        borderRadius: ERP.radius.md, border: "1px solid #FECACA",
                        background: "#DC2626", color: "#fff",
                        fontSize: 13, fontWeight: 800, fontFamily: F, textDecoration: "none",
                        boxShadow: "0 2px 8px rgba(220,38,38,0.35)",
                        animation: "walkInPulse 1.6s ease-in-out infinite",
                      }}
                    >
                      🚨 未報名學生 ({walkInCount})
                    </a>
                  )}
                  {attendanceUrl && (
                    <a
                      href={attendanceUrl}
                      className="btn btn-outline-success w-100 mt-2"
                      style={{
                        display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 6,
                        width: "100%", boxSizing: "border-box", padding: "9px 14px", marginTop: 0,
                        borderRadius: ERP.radius.md, border: "1.5px solid #6EE7B7",
                        background: "#ECFDF5", color: "#047857",
                        fontSize: 13, fontWeight: 800, fontFamily: F, textDecoration: "none",
                      }}
                    >
                      📅 簽到紀錄 (Attendance Records)
                    </a>
                  )}
                </div>
              ) : (
                <div style={{ marginTop: 8, fontSize: 11, color: ERP.colors.textMuted }}>儲存活動後即可管理參與名單。</div>
              )}
              <style>{`@keyframes walkInPulse { 0%,100%{ transform:scale(1); } 50%{ transform:scale(1.015); } }`}</style>
            </div>
          </div>
        </Section>

        <div style={{
          display: "flex", justifyContent: "flex-end", gap: 10,
          padding: "16px 0 8px",
        }}>
          <button type="button" onClick={goList} style={{
            padding: "10px 18px", border: `1px solid ${ERP.colors.border}`,
            borderRadius: ERP.radius.md, background: ERP.colors.surface,
            color: ERP.colors.textSecondary, cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: F,
          }}>
            取消 Cancel
          </button>
          <button type="button" disabled={saving} onClick={handleSave} style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "10px 22px", border: "none", borderRadius: ERP.radius.md,
            background: ERP.colors.accent, color: "#fff",
            cursor: saving ? "default" : "pointer", fontSize: 13, fontWeight: 700, fontFamily: F,
            boxShadow: `0 2px 8px ${ERP.colors.accent}40`, opacity: saving ? 0.7 : 1,
          }}>
            <Save size={14} /> {saving ? "儲存中…" : "儲存變更 Save"}
          </button>
        </div>
      </div>

      {isEdit && activityId != null && activityId > 0 && (
        <AttendanceScanner
          open={qrOpen}
          onClose={() => setQrOpen(false)}
          entityType="activity"
          entityId={activityId}
          entityLabel={nameZh || nameEn || `活動 #${activityId}`}
          scanUrl={scanUrl}
          schedulesUrl={`/api/attendance/schedules/${activityId}`}
        />
      )}
    </div>
  );
};
