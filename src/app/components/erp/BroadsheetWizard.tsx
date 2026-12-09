// 4-Step eClass 大分紙 Import Wizard + Footer Verification
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  UploadCloud, CheckCircle2, AlertTriangle,
  Download, RefreshCw, History, Shield, Zap,
} from "lucide-react";
import { ERP } from "./erpTokens";
import { useIsMobile, ResponsiveTableWrapper, rwdGrid } from "./erpResponsive";
import { FileDropZone } from "./FileDropZone";
import { WizardActionBar, WizardStepper } from "./ImportWizardChrome";
import {
  ContinueImportButton,
  ImportBatchQueuePanel,
  SessionImportLedger,
  WrongModuleBanner,
} from "./ImportBatchExtras";
import {
  MODULE_LABELS,
  parseFetchJson,
  type ImportModuleId,
  type SessionImportEntry,
} from "./importUxShared";
import { useImportBatchQueue } from "./useImportBatchQueue";

const F = ERP.font.family;
const C = ERP.colors;
const MODULE: ImportModuleId = "scores";
const MODULE_LABEL = MODULE_LABELS.scores;

type ColRole = "identity" | "subject_total" | "subpaper" | "student_summary" | "ignore";
type Column = {
  header: string; index: number; role: ColRole; subject_code?: string | null;
  max_score: number; csv_mean?: number | null; csv_sd?: number | null; csv_pass_rate?: number | null; ignore?: boolean;
};
type FooterStat = {
  id: number; column_header: string; column_role: string; max_score: number; calc_n: number;
  csv_mean: number | null; calc_mean: number | null; csv_sd: number | null; calc_sd: number | null;
  csv_max: number | null; calc_max: number | null; csv_min: number | null; calc_min: number | null;
  csv_pass_rate: number | null; calc_pass_rate: number | null; is_matched: number; diff_notes: string | null;
};
type BatchDetail = {
  batch: Record<string, unknown>;
  footer_stats: FooterStat[];
  verification: { matched: number; total: number; status: string };
};

const ROLE_STYLE: Record<ColRole, { bg: string; color: string; label: string }> = {
  identity: { bg: "#DBEAFE", color: "#1D4ED8", label: "🔵 學生識別" },
  subject_total: { bg: "#DCFCE7", color: "#15803D", label: "🟢 科目總分" },
  subpaper: { bg: "#EDE9FE", color: "#6D28D9", label: "🟣 科目分卷" },
  student_summary: { bg: "#FEF3C7", color: "#B45309", label: "🟡 學生總結與名次" },
  ignore: { bg: "#F1F5F9", color: "#64748B", label: "⚪ 略過" },
};

export type BroadsheetWizardProps = {
  analyzeUrl?: string;
  executeUrl?: string;
  batchesUrl?: string;
  academicYear?: string;
  onAcademicYearChange?: (y: string) => void;
  seedFiles?: File[];
  seedNonce?: number;
  onSeedConsumed?: () => void;
  onRequestTransfer?: (target: ImportModuleId, files: File[]) => void;
  onImportLogged?: (entry: Omit<SessionImportEntry, "id" | "at">) => void;
  ledger?: SessionImportEntry[];
};

export const BroadsheetWizard: React.FC<BroadsheetWizardProps> = ({
  analyzeUrl = "/api/data-import/broadsheet/analyze",
  executeUrl = "/api/data-import/broadsheet/execute",
  batchesUrl = "/api/data-import/broadsheet/batches",
  academicYear,
  onAcademicYearChange,
  seedFiles,
  seedNonce,
  onSeedConsumed,
  onRequestTransfer,
  onImportLogged,
  ledger = [],
}) => {
  const isMobile = useIsMobile();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [year, setYear] = useState(academicYear || "2023/24");
  const [form, setForm] = useState("");
  const [selectedForms, setSelectedForms] = useState<string[]>([]);
  const [term, setTerm] = useState("Annual");
  const [userChangedTerm, setUserChangedTerm] = useState(false);
  const [batchLabel, setBatchLabel] = useState("");
  const [termNote, setTermNote] = useState<string | null>(null);
  const [autoCreate, setAutoCreate] = useState(true);
  const [overwrite, setOverwrite] = useState(false);
  const [columns, setColumns] = useState<Column[]>([]);
  const [subjects, setSubjects] = useState<Array<{ code: string; name_zh_hk: string }>>([]);
  const [previewStats, setPreviewStats] = useState<Record<string, number> | null>(null);
  const [footerCaptured, setFooterCaptured] = useState(false);
  const [result, setResult] = useState<BatchDetail | null>(null);
  const [batches, setBatches] = useState<Array<Record<string, unknown>>>([]);
  const [showHistory, setShowHistory] = useState(false);

  const detectFormFromFilename = useCallback((name: string): string => {
    const m = name.match(/(?:^|[^A-Za-z0-9])([FS][1-6])(?![0-9])/i);
    return m ? `F${m[1].slice(-1)}` : "";
  }, []);

  const detectYearFromFilename = useCallback((name: string): string => {
    const m = name.match(/(20\d{2})[\-_–](?:20)?(\d{2})/);
    return m ? `${m[1]}/${m[2]}` : "";
  }, []);

  useEffect(() => {
    if (academicYear && academicYear !== year) setYear(academicYear);
  }, [academicYear]); // eslint-disable-line react-hooks/exhaustive-deps

  const setYearBoth = (y: string) => {
    setYear(y);
    onAcademicYearChange?.(y);
  };

  const applyPreview = useCallback((json: Record<string, unknown>) => {
    setColumns(((json.columns as Column[]) || []).map((c) => ({ ...c, role: (c.role as ColRole) || "subject_total" })));
    setSubjects((json.subjects as Array<{ code: string; name_zh_hk: string }>) || []);
    setPreviewStats((json.stats_preview as Record<string, number>) || null);
    setFooterCaptured(!!json.footer_captured);
    const ctx = json.context as Record<string, any> | undefined;
    if (ctx) {
      if (ctx.academic_year) setYearBoth(String(ctx.academic_year));
      if (ctx.form) {
        const f = String(ctx.form);
        setForm(f);
        setSelectedForms((prev) => (prev.includes(f) ? prev : [...prev, f].sort()));
      }
      if (ctx.term && (!userChangedTerm || ctx.term_explicit)) {
        setTerm(String(ctx.term));
      }
      setTermNote(ctx.term_note ? String(ctx.term_note) : null);
    }
    if (json.suggest_auto_create_students) setAutoCreate(true);
  }, [userChangedTerm]); // eslint-disable-line react-hooks/exhaustive-deps

  const lastAnalyzedRef = useRef<{
    filename?: string;
    academic_year?: string;
    form?: string;
    term?: string;
    term_explicit?: boolean;
    columns?: Column[];
  } | null>(null);

  const analyzeFile = useCallback(async (f: File) => {
    const fd = new FormData();
    fd.append("file", f);
    const res = await fetch(analyzeUrl, { method: "POST", credentials: "include", body: fd });
    const json = await parseFetchJson(res);
    if (json?.ok) {
      const ctx = (json.context || {}) as Record<string, any>;
      const detectedForm = String(ctx.form || detectFormFromFilename(f.name) || "");
      const detectedYear = String(ctx.academic_year || detectYearFromFilename(f.name) || "");
      lastAnalyzedRef.current = {
        filename: f.name,
        academic_year: detectedYear || undefined,
        form: detectedForm || undefined,
        term: ctx.term ? String(ctx.term) : undefined,
        term_explicit: Boolean(ctx.term_explicit),
        columns: ((json.columns as Column[]) || []).map((c) => ({ ...c, role: (c.role as ColRole) || "subject_total" })),
      };
    }
    return json;
  }, [analyzeUrl, detectFormFromFilename, detectYearFromFilename]);

  const executeImport = useCallback(async () => {
    const snap = lastAnalyzedRef.current;
    const effectiveForm = snap?.form || form || selectedForms[0] || "F1";
    const effectiveYear = snap?.academic_year || year;
    const effectiveTerm = (userChangedTerm && !snap?.term_explicit) ? term : (snap?.term || term);
    const res = await fetch(executeUrl, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        academic_year: effectiveYear,
        form: effectiveForm,
        term: effectiveTerm,
        batch_label: batchLabel,
        auto_create_students: autoCreate,
        overwrite,
        columns: snap?.columns && snap.columns.length ? snap.columns : columns,
      }),
    });
    return parseFetchJson(res);
  }, [executeUrl, year, form, selectedForms, term, userChangedTerm, batchLabel, autoCreate, overwrite, columns]);

  const batch = useImportBatchQueue({
    module: MODULE,
    moduleLabel: MODULE_LABEL,
    academicYear: year,
    analyze: analyzeFile,
    execute: executeImport,
    summarize: (json) => {
      const sp = (json.stats_preview || {}) as Record<string, number>;
      if (sp.student_rows) return `${sp.student_rows} 人 · ${(json.columns as any[])?.length || 0} 欄`;
      const b = (json.batch as any)?.batch || json.batch;
      return b?.id ? `Batch #${b.id}` : "就緒";
    },
    applyPreview,
    onImportLogged,
    seedFiles,
    seedNonce,
    onSeedConsumed,
  });

  const busy = batch.busy;

  const loadBatches = useCallback(async () => {
    try {
      const res = await fetch(batchesUrl, { credentials: "include", headers: { Accept: "application/json" } });
      const json = await parseFetchJson(res);
      if (json?.ok) setBatches((json.batches as Array<Record<string, unknown>>) || []);
    } catch { /* ignore */ }
  }, [batchesUrl]);

  useEffect(() => { void loadBatches(); }, [loadBatches]);

  useEffect(() => {
    if (batch.queue.length === 1) setFile(batch.queue[0].file);
  }, [batch.queue]);

  const editableCols = useMemo(
    () => columns.filter((c) => c.role !== "identity"),
    [columns],
  );

  const normalizeResult = (json: Record<string, unknown>): BatchDetail => ({
    batch: ((json.batch as any)?.batch || json.batch || {}) as Record<string, unknown>,
    footer_stats: ((json.batch as any)?.footer_stats || []) as FooterStat[],
    verification: (json.verification || (json.batch as any)?.verification || { matched: 0, total: 0, status: "pending" }) as BatchDetail["verification"],
  });

  const onExecute = async () => {
    setError(null);
    if (batch.queue.length > 1) {
      const last = await batch.importSequential();
      if (last) {
        if ((last as any).duplicate) {
          setError(String(last.message || "重複批次"));
          setOverwrite(true);
          return;
        }
        setResult(normalizeResult(last));
        setStep(4);
        void loadBatches();
      }
      return;
    }
    batch.setBusy(true);
    try {
      if (batch.queue[0]) {
        const analyzed = await analyzeFile(batch.queue[0].file);
        if (!analyzed?.ok) {
          setError(String(analyzed?.message || "分析失敗"));
          return;
        }
        applyPreview(analyzed);
      }
      const json = await executeImport();
      if ((json as any).duplicate) {
        setError(String(json.message || "重複批次"));
        setOverwrite(true);
        return;
      }
      if (!json?.ok) {
        setError(String(json?.message || "匯入失敗"));
        return;
      }
      setResult(normalizeResult(json));
      setStep(4);
      void loadBatches();
      if (batch.queue[0]) {
        onImportLogged?.({
          filename: batch.queue[0].file.name,
          module: MODULE,
          moduleLabel: MODULE_LABEL,
          academicYear: year,
          batchId: (json.batch as any)?.batch?.id || (json.batch as any)?.id,
          summary: `${form} · ${term}`,
        });
      }
    } catch (e: any) {
      setError(String(e?.message || e));
    } finally {
      batch.setBusy(false);
    }
  };

  const continueImporting = () => {
    batch.clearQueue();
    setFile(null);
    setColumns([]);
    setPreviewStats(null);
    setResult(null);
    setError(null);
    setStep(1);
  };

  const updateMax = async (header: string, max: number) => {
    const batchId = Number((result?.batch as any)?.id || 0);
    if (!batchId) return;
    batch.setBusy(true);
    try {
      const res = await fetch(`${batchesUrl}/${batchId}/update-max-score`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ column_header: header, max_score: max }),
      });
      const json = await parseFetchJson(res);
      if (json?.ok && json.batch) {
        const b = json.batch as any;
        setResult({
          batch: b.batch,
          footer_stats: b.footer_stats,
          verification: b.verification,
        });
      }
    } finally {
      batch.setBusy(false);
    }
  };

  const openBatch = async (id: number) => {
    batch.setBusy(true);
    try {
      const res = await fetch(`${batchesUrl}/${id}`, { credentials: "include" });
      const json = await parseFetchJson(res);
      if (json?.ok) {
        setResult({
          batch: json.batch as Record<string, unknown>,
          footer_stats: json.footer_stats as FooterStat[],
          verification: json.verification as BatchDetail["verification"],
        });
        setStep(4);
        setShowHistory(false);
      }
    } finally {
      batch.setBusy(false);
    }
  };

  const v = result?.verification;
  const btn: React.CSSProperties = {
    display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px",
    borderRadius: 8, border: `1px solid ${C.border}`, background: C.surface,
    fontFamily: F, fontSize: 12, fontWeight: 700, cursor: "pointer", color: C.textPrimary,
  };

  return (
    <div style={{ fontFamily: F }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 15, fontWeight: 800 }}>📊 eClass 大分紙 4 步匯入精靈</div>
          <div style={{ fontSize: 11, color: C.textMuted }}>自動分類分卷／總分 · STDEV.S 對帳 · 歷史學年隔離</div>
        </div>
        <button type="button" style={btn} onClick={() => { setShowHistory((s) => !s); void loadBatches(); }}>
          <History size={14} /> 歷史批次
        </button>
      </div>

      {showHistory && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 10, padding: 12, marginBottom: 12 }}>
          {(batches || []).length === 0 && <div style={{ fontSize: 12, color: C.textMuted }}>尚無匯入批次</div>}
          {(batches || []).map((b) => (
            <button key={String(b.id)} type="button" onClick={() => void openBatch(Number(b.id))}
              style={{ ...btn, width: "100%", justifyContent: "space-between", marginBottom: 6 }}>
              <span>#{String(b.id)} · {String(b.academic_year)} {String(b.form)} {String(b.term)} · {String(b.source_filename)}</span>
              <span style={{ color: b.verification_status === "verified" ? "#15803D" : "#B45309" }}>
                {String(b.matched_columns_count)}/{String(b.total_verified_columns)}
              </span>
            </button>
          ))}
        </div>
      )}

      <div style={{ marginBottom: 12 }}>
        <WizardStepper
          step={step}
          maxReachable={Math.max(step, 1)}
          onJump={(n) => setStep(n)}
          steps={[
            { n: 1, label: "1 上傳與上下文" },
            { n: 2, label: "2 欄位分類與滿分" },
            { n: 3, label: "3 預覽確認" },
            { n: 4, label: "4 對帳報告" },
          ]}
        />
      </div>

      {error && (
        <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", padding: 10, borderRadius: 8, marginBottom: 10, fontSize: 12 }}>
          {error}
        </div>
      )}

      {batch.wrongHint && (
        <div style={{ marginBottom: 10 }}>
          <WrongModuleBanner
            hint={batch.wrongHint}
            onTransfer={() => {
              onRequestTransfer?.(batch.wrongHint!.target, batch.pendingWrongFiles);
              batch.clearQueue();
            }}
            onDismiss={batch.dismissWrong}
          />
        </div>
      )}

      {step === 1 && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
          <FileDropZone
            accept=".csv,.xlsx,.xls"
            multiple
            busy={busy}
            label={batch.queue.length ? `已選 ${batch.queue.length} 個檔案（可繼續追加）` : "拖放或選擇 eClass 大分紙 CSV / XLSX"}
            hint="支援多檔 · .csv · .xls · .xlsx · 每檔獨立 Batch ID"
            icon={<UploadCloud size={28} color={C.accent} />}
            style={{ marginBottom: 14, padding: isMobile ? 20 : 28 }}
            onFiles={(picked) => {
              setResult(null);
              setError(null);
              setStep(1);
              batch.enqueueFiles(picked);
              const detectedForms = Array.from(new Set([
                ...batch.queue.map((q) => detectFormFromFilename(q.file.name)),
                ...picked.map((f) => detectFormFromFilename(f.name)),
              ].filter(Boolean))).sort();
              if (detectedForms.length > 0) {
                setSelectedForms(detectedForms);
                setForm(detectedForms[0]);
              }
              const detectedYears = Array.from(new Set(
                picked.map((f) => detectYearFromFilename(f.name)).filter(Boolean)
              ));
              if (detectedYears.length === 1) {
                setYearBoth(detectedYears[0]);
              }
            }}
          />
          <ImportBatchQueuePanel
            items={batch.queue}
            busy={busy}
            progressLabel={batch.progressLabel}
            progressPct={batch.progressPct}
            onRemove={(id) => {
              batch.setQueue((prev) => {
                const next = prev.filter((q) => q.id !== id);
                const forms = Array.from(new Set(next.map((q) => detectFormFromFilename(q.file.name)).filter(Boolean))).sort();
                setSelectedForms(forms);
                setForm(forms[0] || "");
                return next;
              });
            }}
            onPreviewAll={batch.queue.length > 0 ? () => void batch.previewAll() : undefined}
            onImportAll={batch.queue.length > 0 ? () => void onExecute() : undefined}
            onRetry={(id) => void batch.importSequential([id]).then((last) => {
              if (last) { setResult(normalizeResult(last)); setStep(4); void loadBatches(); }
            })}
          />
          <SessionImportLedger entries={ledger} moduleFilter={MODULE} />

          <div style={{ ...rwdGrid(isMobile, "1fr 1fr", "1fr", "10px", "10px"), marginTop: 12 }}>
            <label style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>學年 Academic Year</div>
              <select value={year} onChange={(e) => setYearBoth(e.target.value)} style={{ width: "100%", padding: 8, borderRadius: 8, border: `1px solid ${C.border}` }}>
                {["2023/24", "2024/25", "2025/26", "2026/27"].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              <div style={{ fontSize: 10, color: "#15803D", marginTop: 4 }}>🔒 歷史學年將與 2025/26 現行資料完全隔離</div>
            </label>
            <div style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 4, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span>年級 Form</span>
                {selectedForms.length > 1 && (
                  <span style={{ fontSize: 10.5, color: "#1D4ED8", fontWeight: 700 }}>
                    已偵測多級（{selectedForms.join(", ")}）· 各檔按自身年級匯入
                  </span>
                )}
              </div>
              {batch.queue.length <= 1 ? (
                <select
                  value={form}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm(v);
                    setSelectedForms(v ? [v] : []);
                    if (lastAnalyzedRef.current) lastAnalyzedRef.current.form = v || undefined;
                  }}
                  style={{ width: "100%", padding: 8, borderRadius: 8, border: `1px solid ${C.border}`, color: form ? C.textPrimary : C.textMuted }}
                >
                  <option value="">— 待上傳檔案自動偵測 —</option>
                  {["F1", "F2", "F3", "F4", "F5", "F6"].map((f) => <option key={f} value={f}>{f}</option>)}
                </select>
              ) : (
                <div style={{
                  display: "flex", gap: 6, flexWrap: "wrap", padding: "6px 8px",
                  borderRadius: 8, border: `1px solid ${C.border}`, background: "#F8FAFC",
                }}>
                  {["F1", "F2", "F3", "F4", "F5", "F6"].map((f) => {
                    const checked = selectedForms.includes(f);
                    return (
                      <button
                        key={f}
                        type="button"
                        onClick={() => {
                          setSelectedForms((prev) => {
                            const next = prev.includes(f) ? prev.filter((x) => x !== f) : [...prev, f].sort();
                            if (next.length > 0) setForm(next[0]);
                            return next;
                          });
                        }}
                        style={{
                          padding: "4px 10px", borderRadius: 999, fontSize: 11.5, fontWeight: 800, cursor: "pointer",
                          border: `1px solid ${checked ? C.primary : C.border}`,
                          background: checked ? C.primary : "#fff",
                          color: checked ? "#fff" : C.textMuted,
                        }}
                      >
                        {checked ? `✓ ${f}` : f}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            <label style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>考期 / 批次</div>
              <select
                value={term}
                onChange={(e) => {
                  setTerm(e.target.value);
                  setUserChangedTerm(true);
                }}
                style={{ width: "100%", padding: 8, borderRadius: 8, border: `1px solid ${C.border}` }}
              >
                <option value="UT1">上學期統一測驗 UT1</option>
                <option value="Exam1">上學期考試 Exam1</option>
                <option value="UT2">下學期統一測驗 UT2</option>
                <option value="Exam2">下學期考試 Exam2</option>
                <option value="Annual">全學年總結 Annual</option>
                <option value="Pre-Mock">中六模擬試前測 Pre-Mock</option>
                <option value="Mock">中六畢業模擬試 Mock</option>
                <option value="T1">上學期 T1（舊制）</option>
                <option value="T2">下學期 T2（舊制）</option>
              </select>
              {termNote && <div style={{ fontSize: 10, color: "#B45309", marginTop: 4 }}>{termNote}</div>}
            </label>
            <label style={{ fontSize: 12 }}>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>自訂批次標籤</div>
              <input value={batchLabel} onChange={(e) => setBatchLabel(e.target.value)} placeholder="例如：第一次總結"
                style={{ width: "100%", boxSizing: "border-box", padding: 8, borderRadius: 8, border: `1px solid ${C.border}` }} />
            </label>
          </div>

          <div style={{ marginTop: 12, fontSize: 12 }}>
            <div style={{ fontWeight: 700, marginBottom: 6 }}>缺漏學生處理</div>
            <label style={{ display: "block", marginBottom: 4 }}>
              <input type="radio" checked={!autoCreate} onChange={() => setAutoCreate(false)} /> 僅匹配現有學生（略過未建檔學號）
            </label>
            <label style={{ display: "block" }}>
              <input type="radio" checked={autoCreate} onChange={() => setAutoCreate(true)} /> 自動以 WebSAMS / 內聯網帳號建立匿名占位學生（推薦）
            </label>
          </div>

          {(file && columns.length > 0) && (
            <WizardActionBar
              onNext={() => setStep(2)}
              nextLabel="下一步：欄位分類"
              nextDisabled={!file || columns.length === 0 || busy}
              onConfirm={() => void onExecute()}
              confirmLabel="🚀 立即確認匯入"
              confirmBusy={busy}
              confirmDisabled={!file || columns.length === 0 || busy}
            />
          )}
        </div>
      )}

      {step === 2 && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
          {footerCaptured && (
            <div style={{ background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46", padding: 10, borderRadius: 8, marginBottom: 12, fontSize: 12 }}>
              ✅ 已自動偵測並分離底部 5 列官方統計（平均數／標準偏差／最高／最低／及格率）及分班尾列，將作為 Step 4 自動對帳基準。
            </div>
          )}
          <ResponsiveTableWrapper>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 640 }}>
              <thead>
                <tr style={{ background: C.pageBg, textAlign: "left" }}>
                  {["欄位", "角色", "科目", "滿分"].map((h) => <th key={h} style={{ padding: 8 }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {editableCols.map((col) => {
                  const st = ROLE_STYLE[col.role] || ROLE_STYLE.ignore;
                  return (
                    <tr key={col.header} style={{ borderTop: `1px solid ${C.border}` }}>
                      <td style={{ padding: 8, fontFamily: ERP.font.mono, fontSize: 11 }}>{col.header}</td>
                      <td style={{ padding: 8 }}>
                        <select
                          value={col.role}
                          onChange={(e) => setColumns((prev) => prev.map((c) => c.header === col.header ? { ...c, role: e.target.value as ColRole } : c))}
                          style={{ padding: 6, borderRadius: 6, border: `1px solid ${C.border}`, background: st.bg, color: st.color, fontWeight: 700 }}
                        >
                          {(Object.keys(ROLE_STYLE) as ColRole[]).map((r) => <option key={r} value={r}>{ROLE_STYLE[r].label}</option>)}
                        </select>
                      </td>
                      <td style={{ padding: 8 }}>
                        {(col.role === "subject_total" || col.role === "subpaper") ? (
                          <select
                            value={col.subject_code || ""}
                            onChange={(e) => setColumns((prev) => prev.map((c) => c.header === col.header ? { ...c, subject_code: e.target.value } : c))}
                            style={{ padding: 6, borderRadius: 6, border: `1px solid ${C.border}` }}
                          >
                            {subjects.map((s) => <option key={s.code} value={s.code}>{s.code} · {s.name_zh_hk}</option>)}
                          </select>
                        ) : "—"}
                      </td>
                      <td style={{ padding: 8 }}>
                        {(col.role === "subject_total" || col.role === "subpaper") ? (
                          <input type="number" value={col.max_score}
                            onChange={(e) => setColumns((prev) => prev.map((c) => c.header === col.header ? { ...c, max_score: Number(e.target.value) || 100 } : c))}
                            style={{ width: 72, padding: 6, borderRadius: 6, border: `1px solid ${C.border}`, fontWeight: col.role === "subpaper" ? 800 : 400 }} />
                        ) : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </ResponsiveTableWrapper>
          <WizardActionBar
            onBack={() => setStep(1)}
            onNext={() => setStep(3)}
            nextLabel="下一步：預覽"
            onConfirm={() => void onExecute()}
            confirmLabel="🚀 立即確認匯入"
            confirmBusy={busy}
            confirmDisabled={busy}
          />
        </div>
      )}

      {step === 3 && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{ ...rwdGrid(isMobile, "repeat(4,1fr)", "repeat(2,1fr)", "10px", "10px"), marginBottom: 14 }}>
            {[
              { label: "有效學生數", value: previewStats?.valid_students ?? "—" },
              { label: "預計新建占位", value: autoCreate ? "依未建檔學號" : "0" },
              { label: "科目與分卷", value: (previewStats?.subject_total_cols ?? 0) + (previewStats?.subpaper_cols ?? 0) },
              { label: "空帳號略過", value: previewStats?.skipped_empty_students ?? "—" },
            ].map((k) => (
              <div key={k.label} style={{ background: C.pageBg, borderRadius: 10, padding: 12, border: `1px solid ${C.border}` }}>
                <div style={{ fontSize: 11, color: C.textMuted }}>{k.label}</div>
                <div style={{ fontSize: 18, fontWeight: 800 }}>{k.value}</div>
              </div>
            ))}
          </div>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, marginBottom: 12 }}>
            <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} />
            若相同學年/年級/考期已存在，覆寫更新此批次
          </label>
          <WizardActionBar
            onBack={() => setStep(2)}
            onConfirm={() => void onExecute()}
            confirmLabel="🚀 確認寫入資料庫"
            confirmBusy={busy}
            confirmDisabled={busy}
          />
        </div>
      )}

      {step === 4 && result && (
        <div style={{ background: C.surface, border: `1px solid ${C.border}`, borderRadius: 12, padding: 16 }}>
          <div style={{
            background: v?.status === "verified" ? "linear-gradient(135deg,#ECFDF5,#D1FAE5)" : "linear-gradient(135deg,#FFFBEB,#FEF3C7)",
            border: `1px solid ${v?.status === "verified" ? "#6EE7B7" : "#FDE68A"}`,
            borderRadius: 12, padding: 16, marginBottom: 14,
          }}>
            <div style={{ fontSize: 16, fontWeight: 800, display: "flex", alignItems: "center", gap: 8 }}>
              {v?.status === "verified" ? <CheckCircle2 color="#059669" /> : <AlertTriangle color="#D97706" />}
              對帳完成：{v?.matched ?? 0} / {v?.total ?? 0} 項指標
              {v?.status === "verified" ? " 100% 吻合" : " 部分需檢查"}（STDEV.S 樣本標準差基準）
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
              <ContinueImportButton moduleLabel={MODULE_LABEL} onClick={continueImporting} />
              <a href={`${batchesUrl}/${(result.batch as any).id}/export-verification`} style={{ ...btn, textDecoration: "none" }}>
                <Download size={14} /> 匯出對帳驗證報告 CSV
              </a>
            </div>
          </div>
          <SessionImportLedger entries={ledger} moduleFilter={MODULE} />

          <ResponsiveTableWrapper>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, minWidth: 900 }}>
              <thead>
                <tr style={{ background: C.pageBg, textAlign: "left" }}>
                  {["科目/分卷", "滿分", "N", "平均數 原檔/系統", "SD STDEV.S 原檔/系統", "最高/最低", "及格率 原檔/系統", "狀態"].map((h) => (
                    <th key={h} style={{ padding: 8 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.footer_stats.map((r) => (
                  <tr key={r.id} style={{ borderTop: `1px solid ${C.border}` }}>
                    <td style={{ padding: 8, fontWeight: 700 }}>{r.column_header}<div style={{ color: C.textMuted }}>{r.column_role}</div></td>
                    <td style={{ padding: 8 }}>
                      {(r.column_role === "subject_total" || r.column_role === "subpaper") ? (
                        <input type="number" defaultValue={r.max_score}
                          onBlur={(e) => void updateMax(r.column_header, Number(e.target.value) || r.max_score)}
                          style={{ width: 64, padding: 4, borderRadius: 6, border: `1px solid ${C.border}` }} />
                      ) : r.max_score}
                    </td>
                    <td style={{ padding: 8 }}>{r.calc_n}</td>
                    <td style={{ padding: 8 }}>{r.csv_mean ?? "—"} / {r.calc_mean ?? "—"}</td>
                    <td style={{ padding: 8 }}>{r.csv_sd ?? "—"} / {r.calc_sd ?? "—"}</td>
                    <td style={{ padding: 8 }}>{r.calc_max ?? "—"} / {r.calc_min ?? "—"}</td>
                    <td style={{ padding: 8 }}>{r.csv_pass_rate ?? "—"}% / {r.calc_pass_rate ?? "—"}%</td>
                    <td style={{ padding: 8, fontWeight: 800, color: r.is_matched ? "#059669" : "#D97706" }}>
                      {r.is_matched ? "✅ 100% 吻合" : "⚠️ 需檢查滿分"}
                      {r.diff_notes && <div style={{ fontWeight: 500, fontSize: 10 }}>{r.diff_notes}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </ResponsiveTableWrapper>
          <div style={{ marginTop: 10, fontSize: 11, color: C.textMuted, display: "flex", alignItems: "center", gap: 6 }}>
            <Shield size={12} /> 寫入之 assessments / scores 使用學年 {String((result.batch as any).academic_year)}，不會覆寫 2025/26 demo。
          </div>
        </div>
      )}
    </div>
  );
};

export default BroadsheetWizard;
