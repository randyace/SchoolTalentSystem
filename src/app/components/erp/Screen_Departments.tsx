// ─────────────────────────────────────────────────────────────────────────────
// Screen_Departments — 負責科組／部門管理 (1.G.4)
// Dedicated standalone ERP CRUD page for School Departments & Committees
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState, useMemo } from "react";
import {
  Building2, Plus, Search, Pencil, Trash2, ArrowUp, ArrowDown,
  RotateCcw, X, Check, AlertTriangle, Loader2, CheckCircle2,
} from "lucide-react";
import { ERP } from "./erpTokens";
import { parseJsonOrFallback } from "./safeJson";

export interface DepartmentItem {
  code: string;
  name_zh: string;
  name_en: string;
  label: string;
  type: "subject" | "committee" | "other";
  head_name: string;
  status: "active" | "disabled";
  usage_count?: number;
}

const TYPE_META: Record<"subject" | "committee" | "other", { zh: string; bg: string; color: string; border: string }> = {
  subject:   { zh: "學科部門",       bg: "#EFF6FF", color: "#1D4ED8", border: "#BFDBFE" },
  committee: { zh: "行政及功能組別", bg: "#F0FDFA", color: "#0F766E", border: "#99F6E4" },
  other:     { zh: "其他",           bg: "#F1F5F9", color: "#475569", border: "#CBD5E1" },
};

const F = ERP.font.family;

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "9px 12px", borderRadius: ERP.radius.md,
  border: `1px solid ${ERP.colors.border}`,
  background: ERP.colors.surface, color: ERP.colors.textPrimary,
  fontSize: 13, fontFamily: F, outline: "none",
};

export const Screen_Departments: React.FC<{
  initialItems?: DepartmentItem[];
  apiUrl?: string;
  csrfName?: string;
  csrfHash?: string;
}> = ({
  initialItems = [],
  apiUrl = "/api/settings/departments",
  csrfHash: initialCsrfHash,
}) => {
  const [items, setItems] = useState<DepartmentItem[]>(initialItems);
  const [csrfHash, setCsrfHash] = useState<string | undefined>(initialCsrfHash);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "subject" | "committee" | "other">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "active" | "disabled">("ALL");

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOldCode, setEditingOldCode] = useState<string | null>(null);
  const [editingUsageCount, setEditingUsageCount] = useState(0);
  const [formCode, setFormCode] = useState("");
  const [formNameZh, setFormNameZh] = useState("");
  const [formNameEn, setFormNameEn] = useState("");
  const [formType, setFormType] = useState<"subject" | "committee" | "other">("subject");
  const [formHead, setFormHead] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "disabled">("active");
  const [cascadeRename, setCascadeRename] = useState(true);

  const [deleteTarget, setDeleteTarget] = useState<DepartmentItem | null>(null);

  const callApi = async (payload: Record<string, unknown>): Promise<boolean> => {
    setBusy(true);
    setToast(null);
    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Requested-With": "XMLHttpRequest",
      };
      if (csrfHash) headers["X-CSRF-TOKEN"] = csrfHash;
      const res = await fetch(apiUrl, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
        credentials: "same-origin",
      });
      const data = await parseJsonOrFallback<{
        ok?: boolean;
        message?: string;
        items?: DepartmentItem[];
        csrfHash?: string;
      }>(res, {});
      if (data.csrfHash) setCsrfHash(data.csrfHash);
      if (!res.ok || data.ok === false) {
        setToast({ type: "err", text: data.message || `操作失敗 (HTTP ${res.status})` });
        return false;
      }
      if (Array.isArray(data.items)) setItems(data.items);
      setToast({ type: "ok", text: data.message || "已儲存變更。" });
      return true;
    } catch (err) {
      setToast({ type: "err", text: err instanceof Error ? err.message : "網絡錯誤，請重試。" });
      return false;
    } finally {
      setBusy(false);
    }
  };

  const openCreate = () => {
    setEditingOldCode(null);
    setEditingUsageCount(0);
    setFormCode("");
    setFormNameZh("");
    setFormNameEn("");
    setFormType("subject");
    setFormHead("");
    setFormStatus("active");
    setCascadeRename(true);
    setModalOpen(true);
  };

  const openEdit = (item: DepartmentItem) => {
    setEditingOldCode(item.code);
    setEditingUsageCount(item.usage_count || 0);
    setFormCode(item.code);
    setFormNameZh(item.name_zh || item.label || "");
    setFormNameEn(item.name_en || "");
    setFormType(item.type || "committee");
    setFormHead(item.head_name || "");
    setFormStatus(item.status === "disabled" ? "disabled" : "active");
    setCascadeRename(true);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = formCode.trim();
    const nameZh = formNameZh.trim();
    if (!code || !nameZh) {
      setToast({ type: "err", text: "請填寫科組代碼及中文名稱。" });
      return;
    }
    const ok = await callApi(
      editingOldCode
        ? {
            action: "update",
            old_code: editingOldCode,
            code,
            name_zh: nameZh,
            name_en: formNameEn.trim(),
            type: formType,
            head_name: formHead.trim(),
            status: formStatus,
            cascade_rename: cascadeRename,
          }
        : {
            action: "create",
            code,
            name_zh: nameZh,
            name_en: formNameEn.trim(),
            type: formType,
            head_name: formHead.trim(),
            status: formStatus,
          }
    );
    if (ok) setModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const ok = await callApi({ action: "delete", code: deleteTarget.code });
    if (ok) setDeleteTarget(null);
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    await callApi({ action: "reorder", from_index: index, to_index: to });
  };

  const handleReset = async () => {
    if (!window.confirm("確定要還原為校本預設的 46 項負責科組／部門嗎？")) return;
    await callApi({ action: "reset" });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
        if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.code.toLowerCase().includes(q) ||
          (item.name_zh || "").toLowerCase().includes(q) ||
          (item.name_en || "").toLowerCase().includes(q) ||
          (item.head_name || "").toLowerCase().includes(q)
        );
      });
  }, [items, search, typeFilter, statusFilter]);

  const subjectCount = items.filter(i => i.type === "subject").length;
  const committeeCount = items.filter(i => i.type === "committee").length;
  const totalUsages = items.reduce((acc, i) => acc + (i.usage_count || 0), 0);
  const canReorder = !search.trim() && typeFilter === "ALL" && statusFilter === "ALL";
  const previewLabel = formCode.trim() === "其他" || formCode.trim() === formNameZh.trim()
    ? (formNameZh.trim() || formCode.trim() || "標籤預覽")
    : `${formCode.trim()} ${formNameZh.trim()}`.trim() || "標籤預覽";

  return (
    <div style={{ padding: "24px 28px 48px", fontFamily: F, minHeight: "100%", height: "auto", background: ERP.colors.pageBg }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: ERP.colors.textPrimary }}>負責科組／部門管理</h1>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: ERP.radius.full,
              background: "#F0FDFA", color: "#0F766E", border: "1px solid #99F6E4",
            }}>1.G.4</span>
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: ERP.colors.textMuted }}>
            Departments &amp; Committees Management · 管理全校學科部門、行政功能組別及委員會清單，同步套用於活動表單「負責科組／部門」選項。
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            disabled={busy}
            onClick={handleReset}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 14px",
              borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
              background: ERP.colors.surface, color: ERP.colors.textSecondary,
              fontSize: 12.5, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer", fontFamily: F,
            }}
          >
            <RotateCcw size={13} /> 還原預設科組
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={openCreate}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px",
              borderRadius: ERP.radius.md, border: "none",
              background: "#0F766E", color: "#fff",
              fontSize: 13, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer", fontFamily: F,
              boxShadow: "0 2px 6px rgba(15,118,110,0.22)",
            }}
          >
            <Plus size={14} /> 新增科組／部門
          </button>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
          padding: "11px 16px", borderRadius: ERP.radius.md, marginBottom: 16,
          background: toast.type === "ok" ? "#ECFDF5" : "#FEF2F2",
          border: `1px solid ${toast.type === "ok" ? "#A7F3D0" : "#FECACA"}`,
          color: toast.type === "ok" ? "#065F46" : "#991B1B",
          fontSize: 13, fontWeight: 600,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {toast.type === "ok" ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}
            <span>{toast.text}</span>
          </div>
          <button type="button" onClick={() => setToast(null)} style={{ border: "none", background: "transparent", cursor: "pointer", color: "inherit" }}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginBottom: 18 }}>
        {[
          { label: "總科組／部門", sub: "Total Departments", value: items.length, color: "#0F766E" },
          { label: "學科部門", sub: "Academic Subjects (S-*)", value: subjectCount, color: "#1D4ED8" },
          { label: "行政及功能組別", sub: "Committees (C-* / ECA)", value: committeeCount, color: "#7C3AED" },
          { label: "已關聯活動次數", sub: "Linked Activities", value: totalUsages, color: "#D97706" },
        ].map(card => (
          <div key={card.label} style={{
            background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
            borderRadius: ERP.radius.lg, padding: "16px 18px", boxShadow: ERP.shadow.xs,
          }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary }}>{card.label}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: card.color, marginTop: 4, lineHeight: 1.2 }}>{card.value}</div>
            <div style={{ fontSize: 11, color: ERP.colors.textMuted, marginTop: 2 }}>{card.sub}</div>
          </div>
        ))}
      </div>

      {/* Filter Toolbar */}
      <div style={{
        background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
        borderRadius: ERP.radius.lg, padding: "14px 16px", marginBottom: 16,
        display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap",
      }}>
        <div style={{ position: "relative", flex: 1, minWidth: 220 }}>
          <Search size={14} color={ERP.colors.textMuted} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="搜尋科組代碼、中英文名稱或負責人..."
            style={{ ...inputStyle, paddingLeft: 32 }}
          />
        </div>
        <div style={{ display: "inline-flex", border: `1px solid ${ERP.colors.border}`, borderRadius: ERP.radius.md, overflow: "hidden" }}>
          {(["ALL", "subject", "committee", "other"] as const).map(tp => {
            const active = typeFilter === tp;
            const label = tp === "ALL" ? "全部性質" : TYPE_META[tp].zh;
            return (
              <button
                key={tp}
                type="button"
                onClick={() => setTypeFilter(tp)}
                style={{
                  padding: "7px 11px", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: F,
                  background: active ? "#0F766E" : ERP.colors.surface,
                  color: active ? "#fff" : ERP.colors.textSecondary,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value as "ALL" | "active" | "disabled")}
          style={{ ...inputStyle, width: "auto", minWidth: 110 }}
        >
          <option value="ALL">全部狀態</option>
          <option value="active">啟用中</option>
          <option value="disabled">已停用</option>
        </select>
      </div>

      {/* ERP Table */}
      <div style={{
        background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
        borderRadius: ERP.radius.lg, boxShadow: ERP.shadow.card, overflowX: "auto",
      }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "#F8FAFC", borderBottom: `1px solid ${ERP.colors.border}`, textAlign: "left" }}>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, width: 88 }}>排序</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>科組代碼</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>科組／部門名稱</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>部門性質</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>科主任／負責人</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>表單標籤預覽</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "center" }}>已關聯活動</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "center" }}>狀態</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "right" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ padding: "36px 16px", textAlign: "center", color: ERP.colors.textMuted }}>
                  沒有符合篩選條件的科組／部門。
                </td>
              </tr>
            ) : (
              filtered.map(({ item, idx }) => {
                const tm = TYPE_META[item.type] || TYPE_META.other;
                return (
                  <tr key={item.code} style={{ borderBottom: `1px solid ${ERP.colors.border}`, opacity: item.status === "disabled" ? 0.62 : 1 }}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <span style={{ fontSize: 12, fontWeight: 700, color: ERP.colors.textMuted, minWidth: 20 }}>{idx + 1}</span>
                        {canReorder && (
                          <>
                            <button
                              type="button"
                              disabled={busy || idx === 0}
                              onClick={() => handleReorder(idx, -1)}
                              title="上移"
                              style={{
                                padding: 3, borderRadius: 4, border: `1px solid ${ERP.colors.border}`,
                                background: "#fff", cursor: idx === 0 ? "not-allowed" : "pointer",
                                opacity: idx === 0 ? 0.35 : 1, color: ERP.colors.textSecondary,
                              }}
                            ><ArrowUp size={11} /></button>
                            <button
                              type="button"
                              disabled={busy || idx === items.length - 1}
                              onClick={() => handleReorder(idx, 1)}
                              title="下移"
                              style={{
                                padding: 3, borderRadius: 4, border: `1px solid ${ERP.colors.border}`,
                                background: "#fff", cursor: idx === items.length - 1 ? "not-allowed" : "pointer",
                                opacity: idx === items.length - 1 ? 0.35 : 1, color: ERP.colors.textSecondary,
                              }}
                            ><ArrowDown size={11} /></button>
                          </>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{
                        fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 12, fontWeight: 800, padding: "3px 8px", borderRadius: ERP.radius.sm,
                        background: "#F1F5F9", color: "#0F172A", border: `1px solid ${ERP.colors.border}`,
                      }}>{item.code}</span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 700, color: ERP.colors.textPrimary }}>{item.name_zh}</div>
                      {item.name_en && <div style={{ fontSize: 11.5, color: ERP.colors.textMuted, marginTop: 1 }}>{item.name_en}</div>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{
                        fontSize: 11.5, fontWeight: 700, padding: "3px 9px", borderRadius: ERP.radius.full,
                        background: tm.bg, color: tm.color, border: `1px solid ${tm.border}`,
                      }}>{tm.zh}</span>
                    </td>
                    <td style={{ padding: "12px 14px", color: ERP.colors.textSecondary, fontSize: 12.5 }}>
                      {item.head_name || <span style={{ color: ERP.colors.textMuted }}>—</span>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "4px 10px", borderRadius: ERP.radius.md,
                        background: "#F0FDFA", border: "1px solid #99F6E4", color: "#0F766E",
                        fontSize: 12, fontWeight: 700,
                      }}>
                        <Building2 size={12} /> {item.label}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "center" }}>
                      <span style={{
                        fontSize: 12, fontWeight: 700, padding: "3px 9px", borderRadius: ERP.radius.full,
                        background: (item.usage_count || 0) > 0 ? "#F0FDFA" : "#F8FAFC",
                        color: (item.usage_count || 0) > 0 ? "#0F766E" : ERP.colors.textMuted,
                      }}>
                        {item.usage_count || 0} 個活動
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "center" }}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => callApi({ action: "toggle_status", code: item.code })}
                        style={{
                          padding: "4px 10px", borderRadius: ERP.radius.full, border: "none", cursor: "pointer",
                          fontSize: 11.5, fontWeight: 700, fontFamily: F,
                          background: item.status === "active" ? "#DCFCE7" : "#F1F5F9",
                          color: item.status === "active" ? "#15803D" : "#64748B",
                        }}
                      >
                        {item.status === "active" ? "● 啟用" : "○ 停用"}
                      </button>
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "right", whiteSpace: "nowrap" }}>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => openEdit(item)}
                        title="編輯"
                        style={{
                          padding: "6px 9px", borderRadius: ERP.radius.sm, border: `1px solid ${ERP.colors.border}`,
                          background: "#fff", color: ERP.colors.textSecondary, cursor: "pointer", marginRight: 6,
                        }}
                      ><Pencil size={13} /></button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => setDeleteTarget(item)}
                        title="刪除"
                        style={{
                          padding: "6px 9px", borderRadius: ERP.radius.sm, border: "1px solid #FECACA",
                          background: "#FEF2F2", color: "#DC2626", cursor: "pointer",
                        }}
                      ><Trash2 size={13} /></button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15,23,42,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div style={{
            width: "100%", maxWidth: 520, background: ERP.colors.surface,
            borderRadius: ERP.radius.lg, boxShadow: "0 20px 40px rgba(15,23,42,0.2)",
            overflow: "hidden",
          }}>
            <div style={{
              padding: "16px 20px", borderBottom: `1px solid ${ERP.colors.border}`,
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: ERP.colors.textPrimary }}>
                {editingOldCode ? `編輯科組／部門：${editingOldCode}` : "新增負責科組／部門"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} style={{ border: "none", background: "transparent", cursor: "pointer", color: ERP.colors.textMuted }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveModal} style={{ padding: "18px 20px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>
                    科組代碼 Code <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={e => setFormCode(e.target.value)}
                    placeholder="例如：S-HIST / C-STEM"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>
                    中文名稱 <span style={{ color: "#DC2626" }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formNameZh}
                    onChange={e => setFormNameZh(e.target.value)}
                    placeholder="例如：歷史科 / 創科教育組"
                    style={inputStyle}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>英文名稱</label>
                  <input
                    type="text"
                    value={formNameEn}
                    onChange={e => setFormNameEn(e.target.value)}
                    placeholder="e.g. History Department"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>部門性質</label>
                  <select value={formType} onChange={e => setFormType(e.target.value as "subject" | "committee" | "other")} style={inputStyle}>
                    <option value="subject">學科部門 (S-*)</option>
                    <option value="committee">行政及功能組別 (C-* / ECA)</option>
                    <option value="other">其他</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>科主任／組長姓名（選填）</label>
                <input
                  type="text"
                  value={formHead}
                  onChange={e => setFormHead(e.target.value)}
                  placeholder="例如：陳大文老師"
                  style={inputStyle}
                />
              </div>

              <div style={{
                padding: "10px 12px", borderRadius: ERP.radius.md, background: "#F8FAFC",
                border: `1px solid ${ERP.colors.border}`, marginBottom: 14,
                display: "flex", alignItems: "center", justifyContent: "space-between",
              }}>
                <span style={{ fontSize: 12, color: ERP.colors.textMuted, fontWeight: 600 }}>活動表單顯示預覽：</span>
                <span style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "4px 10px", borderRadius: ERP.radius.md,
                  background: "#F0FDFA", border: "1px solid #99F6E4", color: "#0F766E",
                  fontSize: 12, fontWeight: 700,
                }}>
                  <Building2 size={12} /> {previewLabel}
                </span>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>狀態</label>
                <div style={{ display: "flex", gap: 10 }}>
                  {(["active", "disabled"] as const).map(st => (
                    <label key={st} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12.5, cursor: "pointer" }}>
                      <input type="radio" checked={formStatus === st} onChange={() => setFormStatus(st)} />
                      {st === "active" ? "啟用（顯示於活動表單）" : "停用（隱藏，但保留歷史紀錄）"}
                    </label>
                  ))}
                </div>
              </div>

              {editingOldCode && formCode.trim() !== "" && formCode.trim() !== editingOldCode && (
                <label style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", marginBottom: 14,
                  borderRadius: ERP.radius.md, background: "#FEF3C7", border: "1px solid #FDE68A",
                  fontSize: 12, fontWeight: 600, color: "#92400E", cursor: "pointer",
                }}>
                  <input type="checkbox" checked={cascadeRename} onChange={e => setCascadeRename(e.target.checked)} />
                  同步更新現有活動紀錄中的科組代碼（目前關聯 {editingUsageCount} 個活動）
                </label>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 6 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{
                    padding: "8px 14px", borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
                    background: "#fff", color: ERP.colors.textSecondary, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                  }}
                >取消</button>
                <button
                  type="submit"
                  disabled={busy}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "8px 18px", borderRadius: ERP.radius.md, border: "none",
                    background: "#0F766E", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                  }}
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  {editingOldCode ? "儲存變更" : "確認新增"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div style={{
          position: "fixed", inset: 0, zIndex: 1000, background: "rgba(15,23,42,0.45)",
          display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div style={{ width: "100%", maxWidth: 420, background: "#fff", borderRadius: ERP.radius.lg, padding: "20px 22px", boxShadow: "0 20px 40px rgba(15,23,42,0.2)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <AlertTriangle size={20} color="#DC2626" />
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: ERP.colors.textPrimary }}>確認刪除負責科組／部門</h3>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: 13, color: ERP.colors.textSecondary, lineHeight: 1.6 }}>
              確定要刪除 <strong>「{deleteTarget.label}」</strong> 嗎？
              {(deleteTarget.usage_count || 0) > 0 && (
                <span style={{ display: "block", marginTop: 6, color: "#B45309", fontWeight: 600 }}>
                  注意：目前有 {deleteTarget.usage_count} 個活動已關聯此科組（若只想暫時隱藏建議改為「停用」）。
                </span>
              )}
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                style={{
                  padding: "8px 14px", borderRadius: ERP.radius.md, border: `1px solid ${ERP.colors.border}`,
                  background: "#fff", color: ERP.colors.textSecondary, fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                }}
              >取消</button>
              <button
                type="button"
                disabled={busy}
                onClick={handleConfirmDelete}
                style={{
                  padding: "8px 16px", borderRadius: ERP.radius.md, border: "none",
                  background: "#DC2626", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                }}
              >確認刪除</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
