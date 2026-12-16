// ─────────────────────────────────────────────────────────────────────────────
// System Settings — School Branding & Principal Settings
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { ArrowLeft, Save, Tag, Building2, ChevronRight, KeyRound, Copy, Check } from "lucide-react";
import { ERP } from "./erpTokens";

const inputStyle: React.CSSProperties = {
  width: "100%", boxSizing: "border-box",
  padding: "9px 12px", borderRadius: ERP.radius.md,
  border: `1px solid ${ERP.colors.border}`,
  background: ERP.colors.surface, color: ERP.colors.textPrimary,
  fontSize: 13, fontFamily: ERP.font.family, outline: "none",
};

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontSize: 12, fontWeight: 700,
        color: ERP.colors.textSecondary, marginBottom: 6, fontFamily: ERP.font.family,
      }}>
        {label}
        {hint && <span style={{ fontSize: 10, fontWeight: 400, color: ERP.colors.textMuted, marginLeft: 8 }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function FormCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: ERP.colors.surface,
      border: `1px solid ${ERP.colors.border}`,
      borderRadius: ERP.radius.lg,
      padding: "20px 22px",
      boxShadow: ERP.shadow.card,
      flex: 1,
      minWidth: 300,
    }}>
      <h2 style={{ margin: "0 0 4px", fontSize: 15, fontWeight: 800, color: ERP.colors.textPrimary }}>{title}</h2>
      <p style={{ margin: "0 0 16px", fontSize: 12, color: ERP.colors.textMuted, lineHeight: 1.5 }}>{subtitle}</p>
      {children}
    </div>
  );
}

export const Screen_SystemSettings: React.FC<{
  schoolName?: string;
  principalName?: string;
  principalTitle?: string;
  logoUrl?: string;
  logoPath?: string;
  googleClientId?: string;
  googleSecretConfigured?: boolean;
  googleRedirectUri?: string;
  updateUrl?: string;
  overviewUrl?: string;
  csrfName?: string;
  csrfHash?: string;
  flashSuccess?: string | null;
  flashError?: string | null;
}> = ({
  schoolName = "",
  principalName = "",
  principalTitle = "",
  logoUrl = "",
  logoPath = "",
  googleClientId = "",
  googleSecretConfigured = false,
  googleRedirectUri = "",
  updateUrl = "/settings/update",
  overviewUrl = "/admin/settings",
  csrfName,
  csrfHash,
  flashSuccess,
  flashError,
}) => {
  const [name, setName] = useState(schoolName);
  const [pName, setPName] = useState(principalName);
  const [pTitle, setPTitle] = useState(principalTitle);
  const [preview, setPreview] = useState(logoUrl);
  const [gClientId, setGClientId] = useState(googleClientId);
  const [gSecret, setGSecret] = useState("");
  const [clearGSecret, setClearGSecret] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);

  const effectiveRedirectUri =
    googleRedirectUri ||
    (typeof window !== "undefined" ? `${window.location.origin}/auth/google/callback` : "/auth/google/callback");

  const copyRedirectUri = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(effectiveRedirectUri);
      setCopiedUri(true);
      setTimeout(() => setCopiedUri(false), 2000);
    }
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setPreview(URL.createObjectURL(f));
  };

  return (
    <div style={{
      padding: "24px 28px 48px", fontFamily: ERP.font.family,
      minHeight: "100%", height: "auto", background: ERP.colors.pageBg,
    }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: ERP.colors.textPrimary }}>系統設定</h1>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: ERP.colors.textMuted }}>
            System Settings · 學校品牌資產與校長資料設定
          </p>
        </div>
        <a
          href={overviewUrl}
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            padding: "8px 14px", borderRadius: ERP.radius.md,
            border: `1px solid ${ERP.colors.border}`, background: ERP.colors.surface,
            color: ERP.colors.textSecondary, fontSize: 12.5, fontWeight: 700, textDecoration: "none",
          }}
        >
          <ArrowLeft size={13} /> 系統設定總覽
        </a>
      </div>

      {flashSuccess && (
        <div style={{
          padding: "11px 16px", borderRadius: ERP.radius.md, marginBottom: 16,
          background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46", fontSize: 13, fontWeight: 600,
        }}>{flashSuccess}</div>
      )}
      {flashError && (
        <div style={{
          padding: "11px 16px", borderRadius: ERP.radius.md, marginBottom: 16,
          background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B", fontSize: 13, fontWeight: 600,
        }}>{flashError}</div>
      )}

      <form action={updateUrl} method="post" encType="multipart/form-data">
        {csrfName && csrfHash && <input type="hidden" name={csrfName} value={csrfHash} />}

        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: 18 }}>
          <FormCard title="學校資產" subtitle="校徽用於證書預覽與批量產出。建議透明 PNG，邊長 ≥ 256px。">
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <div style={{
                width: 76, height: 76, borderRadius: ERP.radius.md,
                border: `1px solid ${ERP.colors.border}`, background: "#F8FAFC",
                display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0,
              }}>
                {preview
                  ? <img src={preview} alt="School Logo" style={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  : <span style={{ fontSize: 11, color: ERP.colors.textMuted }}>未上傳</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <Field label="校徽上載 Upload School Logo" hint="PNG / JPG / WEBP / GIF，上限 5MB">
                  <input type="file" name="school_logo" accept="image/png,image/jpeg,image/webp,image/gif" onChange={onFile} style={inputStyle} />
                </Field>
                {logoPath && <div style={{ fontSize: 11, color: ERP.colors.textMuted, wordBreak: "break-all" }}>{logoPath}</div>}
              </div>
            </div>
            <Field label="學校名稱 School Name">
              <input type="text" name="school_name" value={name} onChange={e => setName(e.target.value)} style={inputStyle} />
            </Field>
          </FormCard>

          <FormCard title="學校高層" subtitle="校長姓名與職銜會顯示於證書簽名區。">
            <Field label="校長姓名 Principal Name">
              <input type="text" name="principal_name" value={pName} onChange={e => setPName(e.target.value)} style={inputStyle} />
            </Field>
            <Field label="校長職銜 Principal Title">
              <input type="text" name="principal_title" value={pTitle} onChange={e => setPTitle(e.target.value)} style={inputStyle} />
            </Field>
          </FormCard>
        </div>

        <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginBottom: 18 }}>
          <FormCard
            title="Google Workspace SSO 單一登入設定"
            subtitle="供登入頁「以 Google Workspace 登入」使用。系統採白名單制：只有在「系統用戶管理」預先登記 Google 電郵的用戶方可透過 SSO 登入。"
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
              <Field label="Google OAuth Client ID" hint="例如 xxxxx.apps.googleusercontent.com">
                <input
                  type="text"
                  name="google_oauth_client_id"
                  value={gClientId}
                  onChange={e => setGClientId(e.target.value)}
                  placeholder="1234567890-abcdefg.apps.googleusercontent.com"
                  style={{ ...inputStyle, fontFamily: ERP.font.mono, fontSize: 12.5 }}
                />
              </Field>
              <Field
                label="Google OAuth Client Secret"
                hint={googleSecretConfigured ? "已儲存密鑰（留空代表保持不變）" : "由 Google Cloud Console 取得"}
              >
                <div style={{ position: "relative" }}>
                  <KeyRound size={14} color={ERP.colors.textMuted} style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)" }} />
                  <input
                    type="password"
                    name="google_oauth_client_secret"
                    value={gSecret}
                    onChange={e => { setGSecret(e.target.value); if (e.target.value) setClearGSecret(false); }}
                    placeholder={googleSecretConfigured ? "已設定（留空代表保持不變，輸入新值可覆寫）" : "GOCSPX-..."}
                    autoComplete="new-password"
                    style={{ ...inputStyle, paddingLeft: 32, fontFamily: ERP.font.mono, fontSize: 12.5 }}
                  />
                </div>
                {googleSecretConfigured && (
                  <label style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 6, fontSize: 11.5, color: ERP.colors.textMuted, cursor: "pointer" }}>
                    <input
                      type="checkbox"
                      name="clear_google_secret"
                      value="1"
                      checked={clearGSecret}
                      onChange={e => setClearGSecret(e.target.checked)}
                    />
                    清除已儲存的 Client Secret
                  </label>
                )}
              </Field>
            </div>

            <Field
              label="授權回呼網址 Authorized Redirect URI"
              hint="請將此網址完整貼到 Google Cloud Console → OAuth 2.0 憑證的「已授權的重新導向 URI」"
            >
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="text"
                  readOnly
                  value={effectiveRedirectUri}
                  style={{ ...inputStyle, background: "#F8FAFC", fontFamily: ERP.font.mono, fontSize: 12.5, color: ERP.colors.textSecondary }}
                />
                <button
                  type="button"
                  onClick={copyRedirectUri}
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    padding: "9px 14px", borderRadius: ERP.radius.md,
                    border: `1px solid ${ERP.colors.border}`, background: ERP.colors.surface,
                    color: copiedUri ? "#047857" : ERP.colors.textSecondary,
                    fontSize: 12, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", fontFamily: ERP.font.family,
                  }}
                >
                  {copiedUri ? <><Check size={13} /> 已複製</> : <><Copy size={13} /> 複製 URI</>}
                </button>
              </div>
            </Field>
          </FormCard>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginBottom: 24 }}>
          <a
            href={overviewUrl}
            style={{
              padding: "9px 18px", borderRadius: ERP.radius.md,
              border: `1px solid ${ERP.colors.border}`, background: ERP.colors.surface,
              color: ERP.colors.textSecondary, fontSize: 13, fontWeight: 700, textDecoration: "none",
            }}
          >取消</a>
          <button
            type="submit"
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "9px 20px", borderRadius: ERP.radius.md, border: "none",
              background: ERP.colors.accent, color: "#fff",
              fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: ERP.font.family,
            }}
          >
            <Save size={14} /> 儲存基本設定
          </button>
        </div>
      </form>

      {/* Shortcut cards to the two dedicated CRUD modules */}
      <div style={{ borderTop: `1px solid ${ERP.colors.border}`, paddingTop: 20 }}>
        <div style={{ fontSize: 12, fontWeight: 800, color: ERP.colors.textSecondary, marginBottom: 12 }}>
          相關活動分類管理模組（獨立分頁）
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 14 }}>
          <a
            href="/teacher/activity-categories"
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
              padding: "16px 18px", borderRadius: ERP.radius.lg,
              background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
              textDecoration: "none", boxShadow: ERP.shadow.xs,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: ERP.radius.md, background: "#EFF6FF", color: "#1D4ED8", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Tag size={18} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: ERP.colors.textPrimary }}>學生活動類別管理</div>
                <div style={{ fontSize: 12, color: ERP.colors.textMuted }}>獨立管理活動多選標籤、排序、啟用狀態與關聯活動數</div>
              </div>
            </div>
            <ChevronRight size={16} color={ERP.colors.textMuted} />
          </a>
          <a
            href="/teacher/departments"
            style={{
              display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12,
              padding: "16px 18px", borderRadius: ERP.radius.lg,
              background: ERP.colors.surface, border: `1px solid ${ERP.colors.border}`,
              textDecoration: "none", boxShadow: ERP.shadow.xs,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: ERP.radius.md, background: "#F0FDFA", color: "#0F766E", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Building2 size={18} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 800, color: ERP.colors.textPrimary }}>負責科組／部門管理</div>
                <div style={{ fontSize: 12, color: ERP.colors.textMuted }}>獨立管理學科部門、行政組別、代碼與負責人</div>
              </div>
            </div>
            <ChevronRight size={16} color={ERP.colors.textMuted} />
          </a>
        </div>
      </div>
    </div>
  );
};
