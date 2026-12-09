// ─────────────────────────────────────────────────────────────────────────────
// Screen_ActivityCategories — 學生活動類別管理 (1.G.3)
// Dedicated standalone ERP CRUD page for Activity Student Categories
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState, useMemo } from "react";
import {
  Tag, Plus, Search, Pencil, Trash2, ArrowUp, ArrowDown,
  RotateCcw, X, Check, AlertTriangle, Loader2, CheckCircle2,
} from "lucide-react";
import { ERP } from "./erpTokens";
import { parseJsonOrFallback } from "./safeJson";

export interface ActivityCategoryItem {
  name: string;
  name_en: string;
  group: string;
  color: string;
  description: string;
  status: "active" | "disabled";
  usage_count?: number;
}

const GROUPS = ["全人素養", "學科與體藝", "社會與生涯", "其他"] as const;

const COLOR_SWATCHES = [
  { hex: "#2563EB", label: "藍色" },
  { hex: "#0284C7", label: "天藍" },
  { hex: "#0D9488", label: "青綠" },
  { hex: "#16A34A", label: "翠綠" },
  { hex: "#7C3AED", label: "紫色" },
  { hex: "#DB2777", label: "洋紅" },
  { hex: "#EA580C", label: "橙色" },
  { hex: "#DC2626", label: "紅色" },
  { hex: "#D97706", label: "琥珀" },
  { hex: "#4F46E5", label: "靛藍" },
];

const F = ERP.font.family;

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "9px 12px", borderRadius: ERP.radius.md,
  border: `1px solid ${ERP.colors.border}`,
  background: ERP.colors.surface, color: ERP.colors.textPrimary,
  fontSize: 13, fontFamily: F, outline: "none",
};

export const Screen_ActivityCategories: React.FC<{
  initialItems?: ActivityCategoryItem[];
  apiUrl?: string;
  csrfName?: string;
  csrfHash?: string;
}> = ({
  initialItems = [],
  apiUrl = "/api/settings/activity-categories",
  csrfHash: initialCsrfHash,
}) => {
  const [items, setItems] = useState<ActivityCategoryItem[]>(initialItems);
  const [csrfHash, setCsrfHash] = useState<string | undefined>(initialCsrfHash);
  const [search, setSearch] = useState("");
  const [groupFilter, setGroupFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "active" | "disabled">("ALL");

  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingOldName, setEditingOldName] = useState<string | null>(null);
  const [editingUsageCount, setEditingUsageCount] = useState(0);
  const [formName, setFormName] = useState("");
  const [formNameEn, setFormNameEn] = useState("");
  const [formGroup, setFormGroup] = useState<string>("全人素養");
  const [formColor, setFormColor] = useState("#2563EB");
  const [formDesc, setFormDesc] = useState("");
  const [formStatus, setFormStatus] = useState<"active" | "disabled">("active");
  const [cascadeRename, setCascadeRename] = useState(true);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<ActivityCategoryItem | null>(null);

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
        items?: ActivityCategoryItem[];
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
    setEditingOldName(null);
    setEditingUsageCount(0);
    setFormName("");
    setFormNameEn("");
    setFormGroup("學科與體藝");
    setFormColor("#2563EB");
    setFormDesc("");
    setFormStatus("active");
    setCascadeRename(true);
    setModalOpen(true);
  };

  const openEdit = (item: ActivityCategoryItem) => {
    setEditingOldName(item.name);
    setEditingUsageCount(item.usage_count || 0);
    setFormName(item.name);
    setFormNameEn(item.name_en || "");
    setFormGroup(item.group || "其他");
    setFormColor(item.color || "#2563EB");
    setFormDesc(item.description || "");
    setFormStatus(item.status === "disabled" ? "disabled" : "active");
    setCascadeRename(true);
    setModalOpen(true);
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) {
      setToast({ type: "err", text: "請輸入類別中文名稱。" });
      return;
    }
    const ok = await callApi(
      editingOldName
        ? {
            action: "update",
            old_name: editingOldName,
            name: trimmed,
            name_en: formNameEn.trim(),
            group: formGroup,
            color: formColor,
            description: formDesc.trim(),
            status: formStatus,
            cascade_rename: cascadeRename,
          }
        : {
            action: "create",
            name: trimmed,
            name_en: formNameEn.trim(),
            group: formGroup,
            color: formColor,
            description: formDesc.trim(),
            status: formStatus,
          }
    );
    if (ok) setModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const ok = await callApi({ action: "delete", name: deleteTarget.name });
    if (ok) setDeleteTarget(null);
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= items.length) return;
    await callApi({ action: "reorder", from_index: index, to_index: to });
  };

  const handleReset = async () => {
    if (!window.confirm("確定要還原為校本預設的 14 項學生活動類別嗎？")) return;
    await callApi({ action: "reset" });
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        if (groupFilter !== "ALL" && item.group !== groupFilter) return false;
        if (statusFilter !== "ALL" && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.name_en || "").toLowerCase().includes(q) ||
          (item.description || "").toLowerCase().includes(q) ||
          (item.group || "").toLowerCase().includes(q)
        );
      });
  }, [items, search, groupFilter, statusFilter]);

  const activeCount = items.filter(i => i.status === "active").length;
  const disabledCount = items.length - activeCount;
  const totalUsages = items.reduce((acc, i) => acc + (i.usage_count || 0), 0);
  const canReorder = !search.trim() && groupFilter === "ALL" && statusFilter === "ALL";

  return (
    <div style={{ padding: "24px 28px 48px", fontFamily: F, minHeight: "100%", height: "auto", background: ERP.colors.pageBg }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginBottom: 20 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: ERP.colors.textPrimary }}>學生活動類別管理</h1>
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "2px 8px", borderRadius: ERP.radius.full,
              background: "#EFF6FF", color: "#1D4ED8", border: "1px solid #BFDBFE",
            }}>1.G.3</span>
          </div>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: ERP.colors.textMuted }}>
            Activity Categories Management · 管理「新增／編輯活動」表單中的學生活動多選類別標籤，支援新增、編輯、排序、停用與關聯活動同步更名。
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
            <RotateCcw size={13} /> 還原預設類別
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={openCreate}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 16px",
              borderRadius: ERP.radius.md, border: "none",
              background: ERP.colors.accent, color: "#fff",
              fontSize: 13, fontWeight: 700, cursor: busy ? "not-allowed" : "pointer", fontFamily: F,
              boxShadow: "0 2px 6px rgba(37,99,235,0.22)",
            }}
          >
            <Plus size={14} /> 新增活動類別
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
          { label: "總類別數", sub: "Total Categories", value: items.length, color: "#1D4ED8", bg: "#EFF6FF" },
          { label: "啟用中類別", sub: "Active on Form", value: activeCount, color: "#059669", bg: "#ECFDF5" },
          { label: "已停用類別", sub: "Hidden on Form", value: disabledCount, color: "#64748B", bg: "#F1F5F9" },
          { label: "活動套用總次數", sub: "Tagged Activities", value: totalUsages, color: "#7C3AED", bg: "#F5F3FF" },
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
            placeholder="搜尋類別中英文名稱或說明..."
            style={{ ...inputStyle, paddingLeft: 32 }}
          />
        </div>
        <select
          value={groupFilter}
          onChange={e => setGroupFilter(e.target.value)}
          style={{ ...inputStyle, width: "auto", minWidth: 145 }}
        >
          <option value="ALL">全部範疇</option>
          {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
        </select>
        <div style={{ display: "inline-flex", border: `1px solid ${ERP.colors.border}`, borderRadius: ERP.radius.md, overflow: "hidden" }}>
          {(["ALL", "active", "disabled"] as const).map(st => {
            const active = statusFilter === st;
            const label = st === "ALL" ? "全部" : st === "active" ? "啟用" : "停用";
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                style={{
                  padding: "7px 12px", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: F,
                  background: active ? ERP.colors.accent : ERP.colors.surface,
                  color: active ? "#fff" : ERP.colors.textSecondary,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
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
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>類別標籤預覽</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>英文名稱</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>所屬範疇</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted }}>適用說明</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "center" }}>已關聯活動</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "center" }}>狀態</th>
              <th style={{ padding: "12px 14px", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textMuted, textAlign: "right" }}>操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} style={{ padding: "36px 16px", textAlign: "center", color: ERP.colors.textMuted }}>
                  沒有符合篩選條件的學生活動類別。
                </td>
              </tr>
            ) : (
              filtered.map(({ item, idx }) => (
                <tr key={item.name} style={{ borderBottom: `1px solid ${ERP.colors.border}`, opacity: item.status === "disabled" ? 0.62 : 1 }}>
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
                      display: "inline-flex", alignItems: "center", gap: 6,
                      padding: "4px 11px", borderRadius: ERP.radius.full,
                      background: `${item.color || "#2563EB"}15`,
                      border: `1px solid ${item.color || "#2563EB"}45`,
                      color: item.color || "#2563EB",
                      fontSize: 12.5, fontWeight: 700,
                    }}>
                      <Tag size={12} />
                      {item.name}
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px", color: ERP.colors.textSecondary, fontSize: 12.5 }}>
                    {item.name_en || <span style={{ color: ERP.colors.textMuted }}>—</span>}
                  </td>
                  <td style={{ padding: "12px 14px" }}>
                    <span style={{
                      fontSize: 11.5, fontWeight: 700, padding: "3px 8px", borderRadius: ERP.radius.sm,
                      background: "#F1F5F9", color: "#334155",
                    }}>{item.group || "其他"}</span>
                  </td>
                  <td style={{ padding: "12px 14px", color: ERP.colors.textMuted, fontSize: 12, maxWidth: 280 }}>
                    {item.description || "—"}
                  </td>
                  <td style={{ padding: "12px 14px", textAlign: "center" }}>
                    <span style={{
                      fontSize: 12, fontWeight: 700, padding: "3px 9px", borderRadius: ERP.radius.full,
                      background: (item.usage_count || 0) > 0 ? "#EFF6FF" : "#F8FAFC",
                      color: (item.usage_count || 0) > 0 ? "#1D4ED8" : ERP.colors.textMuted,
                    }}>
                      {item.usage_count || 0} 個活動
                    </span>
                  </td>
                  <td style={{ padding: "12px 14px", textAlign: "center" }}>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => callApi({ action: "toggle_status", name: item.name })}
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
              ))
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
            width: "100%", maxWidth: 500, background: ERP.colors.surface,
            borderRadius: ERP.radius.lg, boxShadow: "0 20px 40px rgba(15,23,42,0.2)",
            overflow: "hidden",
          }}>
            <div style={{
              padding: "16px 20px", borderBottom: `1px solid ${ERP.colors.border}`,
              display: "flex", alignItems: "center", justifyContent: "space-between",
            }}>
              <h2 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: ERP.colors.textPrimary }}>
                {editingOldName ? `編輯活動類別：${editingOldName}` : "新增學生活動類別"}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} style={{ border: "none", background: "transparent", cursor: "pointer", color: ERP.colors.textMuted }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveModal} style={{ padding: "18px 20px" }}>
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>
                  類別中文名稱 <span style={{ color: "#DC2626" }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={e => setFormName(e.target.value)}
                  placeholder="例如：創科、環保、領袖培訓"
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>英文名稱</label>
                  <input
                    type="text"
                    value={formNameEn}
                    onChange={e => setFormNameEn(e.target.value)}
                    placeholder="e.g. Innovation & Tech"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>所屬範疇</label>
                  <select value={formGroup} onChange={e => setFormGroup(e.target.value)} style={inputStyle}>
                    {GROUPS.map(g => <option key={g} value={g}>{g}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 6 }}>標籤主題色與預覽</label>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 8 }}>
                  {COLOR_SWATCHES.map(sw => (
                    <button
                      key={sw.hex}
                      type="button"
                      onClick={() => setFormColor(sw.hex)}
                      title={sw.label}
                      style={{
                        width: 24, height: 24, borderRadius: "50%", background: sw.hex,
                        border: formColor === sw.hex ? "3px solid #0F172A" : "2px solid #fff",
                        boxShadow: "0 0 0 1px #CBD5E1", cursor: "pointer",
                      }}
                    />
                  ))}
                  <span style={{
                    marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 5,
                    padding: "4px 11px", borderRadius: ERP.radius.full,
                    background: `${formColor}15`, border: `1px solid ${formColor}45`,
                    color: formColor, fontSize: 12, fontWeight: 700,
                  }}>
                    <Tag size={11} /> {formName.trim() || "標籤預覽"}
                  </span>
                </div>
              </div>

              <div style={{ marginBottom: 14 }}>
                <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 5 }}>適用活動說明</label>
                <input
                  type="text"
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  placeholder="簡述此類別涵蓋的活動類型（選填）"
                  style={inputStyle}
                />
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

              {editingOldName && formName.trim() !== "" && formName.trim() !== editingOldName && (
                <label style={{
                  display: "flex", alignItems: "center", gap: 8, padding: "10px 12px", marginBottom: 14,
                  borderRadius: ERP.radius.md, background: "#FEF3C7", border: "1px solid #FDE68A",
                  fontSize: 12, fontWeight: 600, color: "#92400E", cursor: "pointer",
                }}>
                  <input type="checkbox" checked={cascadeRename} onChange={e => setCascadeRename(e.target.checked)} />
                  同步更新現有活動紀錄中的類別名稱（目前關聯 {editingUsageCount} 個活動）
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
                    background: ERP.colors.accent, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: F,
                  }}
                >
                  {busy ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                  {editingOldName ? "儲存變更" : "確認新增"}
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
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: ERP.colors.textPrimary }}>確認刪除活動類別</h3>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: 13, color: ERP.colors.textSecondary, lineHeight: 1.6 }}>
              確定要刪除類別 <strong>「{deleteTarget.name}」</strong> 嗎？
              {(deleteTarget.usage_count || 0) > 0 && (
                <span style={{ display: "block", marginTop: 6, color: "#B45309", fontWeight: 600 }}>
                  注意：目前有 {deleteTarget.usage_count} 個活動已套用此類別（刪除後不會移除歷史活動上的文字，僅會從表單選項中移除；若只想暫時隱藏建議改為「停用」）。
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
