// ─────────────────────────────────────────────────────────────────────────────
// Screen_AccountProfile.tsx — 帳戶管理 (Account Settings & Google Workspace SSO)
// Rendered inside canonical Frame02_AppShell via Figma Bridge
// ─────────────────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import {
  User, Mail, ShieldCheck, KeyRound, Link2, Unlink, CheckCircle2,
  AlertCircle, ArrowLeft, LogOut, Clock, Save, Eye, EyeOff,
} from "lucide-react";
import { ERP } from "./erpTokens";

export interface AccountProfileData {
  id: number;
  username: string;
  name: string;
  email: string;
  google_email?: string;
  effective_sso_email?: string;
  google_id?: string | null;
  google_bound?: boolean;
  avatar_url?: string | null;
  role: string;
  role_label?: string;
  status?: string;
  two_factor_enabled?: boolean;
  last_login_at?: string | null;
  last_login_ip?: string | null;
}

const ROLE_BADGE: Record<string, { bg: string; color: string; bd: string; label: string }> = {
  super_admin: { bg: "#FEF2F2", color: "#B91C1C", bd: "#FECACA", label: "Super Admin" },
  admin:       { bg: "#FFF7ED", color: "#C2410C", bd: "#FED7AA", label: "System Admin" },
  staff:       { bg: "#EFF6FF", color: "#1D4ED8", bd: "#BFDBFE", label: "Teacher / Staff" },
  student:     { bg: "#ECFDF5", color: "#047857", bd: "#A7F3D0", label: "Student" },
  parent:      { bg: "#F5F3FF", color: "#6D28D9", bd: "#DDD6FE", label: "Parent" },
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "9px 12px",
  borderRadius: ERP.radius.md,
  border: `1.5px solid ${ERP.colors.border}`,
  background: ERP.colors.surface,
  color: ERP.colors.textPrimary,
  fontSize: 13,
  fontFamily: ERP.font.family,
  outline: "none",
};

export const Screen_AccountProfile: React.FC<{
  account?: AccountProfileData | null;
  googleConfigured?: boolean;
  bindGoogleUrl?: string;
  unbindGoogleUrl?: string;
  updateProfileUrl?: string;
  changePasswordUrl?: string;
  dashboardUrl?: string;
  logoutUrl?: string;
  csrfName?: string;
  csrfHash?: string;
  flashSuccess?: string | null;
  flashError?: string | null;
}> = ({
  account,
  googleConfigured = true,
  bindGoogleUrl = "/auth/google/login",
  unbindGoogleUrl = "/profile/unbind-google",
  updateProfileUrl = "/profile/update",
  changePasswordUrl = "/profile/change-password",
  dashboardUrl = "/dashboard",
  logoutUrl = "/logout",
  csrfName,
  csrfHash,
  flashSuccess,
  flashError,
}) => {
  const F = ERP.font.family;
  const user: AccountProfileData = account || {
    id: 0,
    username: "",
    name: "User",
    email: "",
    role: "staff",
  };

  const [displayName, setDisplayName] = useState(user.name || "");
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const badge = ROLE_BADGE[user.role] || ROLE_BADGE.staff;
  const initial = (user.name || user.username || "U").trim().slice(0, 1).toUpperCase();
  const ssoEmail = (user.google_email && user.google_email.trim()) || user.effective_sso_email || user.email;
  const bound = !!user.google_bound || !!(user.google_id && user.google_id.trim());

  return (
    <div style={{
      padding: "24px 28px 48px",
      fontFamily: F,
      minHeight: "100%",
      height: "auto",
      background: ERP.colors.pageBg,
    }}>
      {/* Header */}
      <div style={{
        display: "flex", alignItems: "flex-start", justifyContent: "space-between",
        marginBottom: 20, flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <div style={{
            fontSize: 10.5, fontWeight: 700, color: ERP.colors.accent,
            letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4,
          }}>
            ACCOUNT SETTINGS · 個人帳戶設定
          </div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: ERP.colors.textPrimary }}>
            帳戶管理
          </h1>
          <p style={{ margin: "4px 0 0", fontSize: 12.5, color: ERP.colors.textMuted }}>
            管理您的個人顯示名稱、Google Workspace 單一登入綁定狀態與登入密碼
          </p>
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <a
            href={dashboardUrl}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: ERP.radius.md,
              border: `1px solid ${ERP.colors.border}`, background: ERP.colors.surface,
              color: ERP.colors.textSecondary, fontSize: 12.5, fontWeight: 700, textDecoration: "none",
            }}
          >
            <ArrowLeft size={13} /> 返回工作台
          </a>
          <a
            href={logoutUrl}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              padding: "8px 14px", borderRadius: ERP.radius.md,
              border: "1px solid #FECACA", background: "#FEF2F2",
              color: "#B91C1C", fontSize: 12.5, fontWeight: 700, textDecoration: "none",
            }}
          >
            <LogOut size={13} /> 登出系統
          </a>
        </div>
      </div>

      {flashSuccess && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "11px 16px", borderRadius: ERP.radius.md, marginBottom: 16,
          background: "#ECFDF5", border: "1px solid #A7F3D0", color: "#065F46",
          fontSize: 13, fontWeight: 600,
        }}>
          <CheckCircle2 size={16} /> {flashSuccess}
        </div>
      )}

      {flashError && (
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          padding: "11px 16px", borderRadius: ERP.radius.md, marginBottom: 16,
          background: "#FEF2F2", border: "1px solid #FECACA", color: "#991B1B",
          fontSize: 13, fontWeight: 600,
        }}>
          <AlertCircle size={16} /> {flashError}
        </div>
      )}

      {/* Main Grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: 18,
        alignItems: "start",
      }}>
        {/* Left Card: Profile Identity & Display Name */}
        <div style={{
          background: ERP.colors.surface,
          border: `1px solid ${ERP.colors.border}`,
          borderRadius: ERP.radius.lg,
          padding: "22px 24px",
          boxShadow: ERP.shadow.card,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
            {user.avatar_url ? (
              <img
                src={user.avatar_url}
                alt=""
                width={60}
                height={60}
                style={{ width: 60, height: 60, borderRadius: "50%", objectFit: "cover", flexShrink: 0, border: `2px solid ${ERP.colors.border}` }}
              />
            ) : (
              <div style={{
                width: 60, height: 60, borderRadius: "50%", flexShrink: 0,
                background: `linear-gradient(135deg, ${ERP.colors.accent}, #4F46E5)`,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: "#fff", fontSize: 22, fontWeight: 800,
              }}>
                {initial}
              </div>
            )}
            <div style={{ minWidth: 0 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <span style={{ fontSize: 17, fontWeight: 800, color: ERP.colors.textPrimary }}>
                  {user.name || user.username}
                </span>
                <span style={{
                  padding: "2px 10px", borderRadius: 999, fontSize: 11, fontWeight: 700,
                  background: badge.bg, color: badge.color, border: `1px solid ${badge.bd}`,
                }}>
                  {user.role_label || badge.label}
                </span>
              </div>
              <div style={{ fontSize: 12.5, color: ERP.colors.textMuted, marginTop: 4, fontFamily: ERP.font.mono }}>
                {user.email}
              </div>
            </div>
          </div>

          <div style={{
            display: "grid", gridTemplateColumns: "110px 1fr", rowGap: 10, columnGap: 12,
            padding: "14px 16px", borderRadius: ERP.radius.md,
            background: "#F8FAFC", border: `1px solid ${ERP.colors.border}`,
            fontSize: 12.5, marginBottom: 18,
          }}>
            <span style={{ color: ERP.colors.textMuted, fontWeight: 600 }}>系統帳號</span>
            <span style={{ color: ERP.colors.textPrimary, fontFamily: ERP.font.mono, fontWeight: 600 }}>{user.username || "—"}</span>

            <span style={{ color: ERP.colors.textMuted, fontWeight: 600 }}>主電郵地址</span>
            <span style={{ color: ERP.colors.textPrimary, fontFamily: ERP.font.mono, wordBreak: "break-all" }}>{user.email || "—"}</span>

            <span style={{ color: ERP.colors.textMuted, fontWeight: 600 }}>SSO 授權帳號</span>
            <span style={{ color: "#1D4ED8", fontFamily: ERP.font.mono, wordBreak: "break-all" }}>{ssoEmail || "—"}</span>

            <span style={{ color: ERP.colors.textMuted, fontWeight: 600 }}>最後登入</span>
            <span style={{ color: ERP.colors.textSecondary, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <Clock size={12} />
              {user.last_login_at || "—"}
              {user.last_login_ip ? ` (${user.last_login_ip})` : ""}
            </span>
          </div>

          <form method="post" action={updateProfileUrl}>
            {csrfName && csrfHash && <input type="hidden" name={csrfName} value={csrfHash} />}
            <label style={{ display: "block", fontSize: 12, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 6 }}>
              <User size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
              顯示姓名 Display Name
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="text"
                name="name"
                required
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                style={inputStyle}
              />
              <button
                type="submit"
                style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  padding: "9px 16px", borderRadius: ERP.radius.md, border: "none",
                  background: ERP.colors.accent, color: "#fff",
                  fontSize: 12.5, fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap", fontFamily: F,
                }}
              >
                <Save size={13} /> 更新姓名
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Google Workspace SSO + Password */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {/* Google Workspace SSO Card */}
          <div style={{
            background: ERP.colors.surface,
            border: `1px solid ${ERP.colors.border}`,
            borderRadius: ERP.radius.lg,
            padding: "22px 24px",
            boxShadow: ERP.shadow.card,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <ShieldCheck size={18} color={ERP.colors.accent} />
              <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: ERP.colors.textPrimary }}>
                Google Workspace 單一登入 (SSO)
              </h2>
            </div>
            <p style={{ margin: "0 0 16px", fontSize: 12, color: ERP.colors.textMuted, lineHeight: 1.5 }}>
              系統採用白名單預先登記制。當您的學校 Google 帳戶已於後台登記或完成綁定後，即可在登入頁一鍵登入。
            </p>

            {bound ? (
              <div style={{
                padding: "14px 16px", borderRadius: ERP.radius.md,
                background: "#ECFDF5", border: "1px solid #A7F3D0",
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 800, color: "#065F46" }}>
                      <CheckCircle2 size={15} /> 已綁定 Google Workspace 帳戶
                    </div>
                    <div style={{ fontSize: 12, color: "#047857", marginTop: 4, fontFamily: ERP.font.mono }}>
                      <Mail size={12} style={{ verticalAlign: "-2px", marginRight: 5 }} />
                      {ssoEmail}
                    </div>
                  </div>
                  <form
                    method="post"
                    action={unbindGoogleUrl}
                    onSubmit={e => {
                      if (!window.confirm("確定要解除 Google 帳戶綁定？解除後仍可由已預先登記的 SSO 電郵或系統密碼登入。")) {
                        e.preventDefault();
                      }
                    }}
                  >
                    {csrfName && csrfHash && <input type="hidden" name={csrfName} value={csrfHash} />}
                    <button
                      type="submit"
                      style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        padding: "7px 12px", borderRadius: ERP.radius.md,
                        border: "1px solid #FECACA", background: "#fff",
                        color: "#B91C1C", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: F,
                      }}
                    >
                      <Unlink size={13} /> 解除綁定
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div style={{
                padding: "14px 16px", borderRadius: ERP.radius.md,
                background: "#F8FAFC", border: `1px solid ${ERP.colors.border}`,
              }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: ERP.colors.textPrimary, marginBottom: 4 }}>
                  尚未完成首次 Google OAuth 綁定
                </div>
                <div style={{ fontSize: 12, color: ERP.colors.textMuted, lineHeight: 1.5, marginBottom: 12 }}>
                  您目前的 SSO 授權電郵為 <code style={{ color: "#1D4ED8", fontWeight: 700 }}>{ssoEmail}</code>。點擊下方按鈕可立即驗證並綁定您的 Google 帳戶。
                </div>
                {googleConfigured ? (
                  <a
                    href={bindGoogleUrl}
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 7,
                      padding: "8px 14px", borderRadius: ERP.radius.md,
                      border: `1px solid ${ERP.colors.accent}`, background: "#EFF6FF",
                      color: ERP.colors.accent, fontSize: 12.5, fontWeight: 700, textDecoration: "none",
                    }}
                  >
                    <Link2 size={14} /> 立即綁定 Google Workspace 帳戶
                  </a>
                ) : (
                  <div style={{ fontSize: 12, color: "#B45309", fontWeight: 600 }}>
                    管理員尚未於「系統設定」配置 Google OAuth 憑證。
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Password Change Card */}
          <div style={{
            background: ERP.colors.surface,
            border: `1px solid ${ERP.colors.border}`,
            borderRadius: ERP.radius.lg,
            padding: "22px 24px",
            boxShadow: ERP.shadow.card,
          }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <KeyRound size={17} color={ERP.colors.accent} />
                <h2 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: ERP.colors.textPrimary }}>
                  更改登入密碼
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPwd(v => !v)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 4,
                  border: "none", background: "transparent", color: ERP.colors.accent,
                  fontSize: 11.5, fontWeight: 700, cursor: "pointer", fontFamily: F,
                }}
              >
                {showPwd ? <><EyeOff size={13} /> 隱藏</> : <><Eye size={13} /> 顯示</>}
              </button>
            </div>
            <p style={{ margin: "0 0 14px", fontSize: 12, color: ERP.colors.textMuted }}>
              如您同時使用系統帳號密碼登入，可在此更新密碼（最少 8 位字元）。
            </p>

            <form method="post" action={changePasswordUrl} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {csrfName && csrfHash && <input type="hidden" name={csrfName} value={csrfHash} />}
              <div>
                <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 4 }}>
                  現有密碼 Current Password
                </label>
                <input
                  type={showPwd ? "text" : "password"}
                  name="current_password"
                  required
                  value={curPwd}
                  onChange={e => setCurPwd(e.target.value)}
                  autoComplete="current-password"
                  style={inputStyle}
                />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 4 }}>
                    新密碼 New Password
                  </label>
                  <input
                    type={showPwd ? "text" : "password"}
                    name="new_password"
                    required
                    minLength={8}
                    value={newPwd}
                    onChange={e => setNewPwd(e.target.value)}
                    placeholder="最少 8 位"
                    autoComplete="new-password"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: 11.5, fontWeight: 700, color: ERP.colors.textSecondary, marginBottom: 4 }}>
                    確認新密碼 Confirm
                  </label>
                  <input
                    type={showPwd ? "text" : "password"}
                    name="confirm_password"
                    required
                    minLength={8}
                    value={confirmPwd}
                    onChange={e => setConfirmPwd(e.target.value)}
                    placeholder="再次輸入新密碼"
                    autoComplete="new-password"
                    style={inputStyle}
                  />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 4 }}>
                <button
                  type="submit"
                  style={{
                    display: "inline-flex", alignItems: "center", gap: 6,
                    padding: "9px 18px", borderRadius: ERP.radius.md, border: "none",
                    background: ERP.colors.accent, color: "#fff",
                    fontSize: 12.5, fontWeight: 700, cursor: "pointer", fontFamily: F,
                  }}
                >
                  <KeyRound size={13} /> 更新密碼
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
