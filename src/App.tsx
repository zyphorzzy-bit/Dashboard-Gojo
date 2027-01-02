
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import GifManager from "./GifManager";
import ReportsPage from "./ReportsPage";
import CommunityModulesPage from "./CommunityModulesPage";
import {
  Activity, ArrowUpRight, Bot, Check, ChevronDown, CircleHelp, ClipboardList, Film,
  CreditCard, Crown, Gauge, LayoutDashboard, LogOut, Menu,
  RefreshCw, Server, Settings, Shield, ShieldCheck, Scale,
  Sparkles, Users, X, Zap
} from "lucide-react";

const CONFIG = {
  supabaseUrl: "https://jeroibymnfywfosihilh.supabase.co",
  supabaseKey: "sb_publishable_rUZMY2pM6d-jjYhVTiSQUg_7AfhBl1y",
  redirectUrl: "https://zyphorzzy-bit.github.io/Dashboard-Gojo/",
  apiUrl: "https://gojo-zyphor.fadehost.app",
  supportUrl: "https://discord.gg/7NMvAFPNgD",
  ownerId: "1533306874513068093"
};

const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey, {
  auth: {
    flowType: "pkce",
    detectSessionInUrl: true,
    persistSession: true,
    autoRefreshToken: true
  }
});

type ServerInfo = {
  id: string;
  name: string;
  icon?: string | null;
  memberCount?: number;
  plan?: string;
  permissions?: string;
  owner?: boolean;
};

type Page =
  | "overview"
  | "servers"
  | "settings"
  | "rankings"
  | "economy"
  | "giveaways"
  | "security"
  | "tickets"
  | "reports"
  | "automation"
  | "ai"
  | "instagram"
  | "antiBan"
  | "punishmentDm"
  | "welcome"
  | "verification"
  | "tribunal"
  | "identity"
  | "plans"
  | "owner"
  | "support"
  | "invites" | "birthdays" | "afk" | "reminders" | "suggestions" | "adminNotes"
  | "serverGoals" | "memberStats" | "translation" | "nicknameControl" | "calendar"
  | "fileHub" | "adminPolls" | "reviews" | "contentApproval" | "surveys"
  | "recognition" | "knowledgeBase" | "temporaryAccess" | "automatedReports";

type RankCategorySettings = { enabled: boolean; channelId: string | null; resetPeriod: "never" | "daily" | "weekly" | "monthly"; leaderboardLimit: number; format: "embed" | "components" | "photo"; photoStyle: "dark" | "gradient" | "minimal"; photoBackground: string; photoAccent: string; showAvatars: boolean; showBadges: boolean; showValues: boolean; firstRoleId: string | null; secondRoleId: string | null; thirdRoleId: string | null };
type RankSettings = { economy: RankCategorySettings; messages: RankCategorySettings; calls: RankCategorySettings };
type RankOptions = { channels: Array<{ id: string; name: string }>; roles: Array<{ id: string; name: string }> };
const DEFAULT_RANK_CATEGORY: RankCategorySettings = { enabled: false, channelId: null, resetPeriod: "weekly", leaderboardLimit: 10, format: "embed", photoStyle: "dark", photoBackground: "#171923", photoAccent: "#8b5cf6", showAvatars: true, showBadges: true, showValues: true, firstRoleId: null, secondRoleId: null, thirdRoleId: null };
const DEFAULT_RANKS: RankSettings = { economy: { ...DEFAULT_RANK_CATEGORY }, messages: { ...DEFAULT_RANK_CATEGORY }, calls: { ...DEFAULT_RANK_CATEGORY } };
type EconomySettings = { enabled: boolean; transferEnabled: boolean; currencyName: string; dailyAmount: number; startingBalance: number; maxBalance: number; registeredAccounts: number; transactionCount: number };
type EconomyAccount = { userId: string; balance: number };
type GiveawayEntry = { id: string; title: string; description?: string; prize: string; image?: string | null; channelId: string; winnerCount: number; participants: string[]; winners?: string[]; status: "active" | "ended"; createdAt: number; endsAt: number; endedAt?: number };
type GiveawayChannel = { id: string; name: string; type: number };
const DEFAULT_ECONOMY: EconomySettings = { enabled: true, transferEnabled: true, currencyName: "ZCoins", dailyAmount: 250, startingBalance: 0, maxBalance: 999999999999, registeredAccounts: 0, transactionCount: 0 };

type TicketPanelDraft = { name: string; title: string; description: string; image: string | null; channelId: string | null; buttons: Array<{ id: string; label: string; value: string; emoji: string; style: "primary" | "secondary" | "success" | "danger" }>; menus: Array<{ id: string; placeholder: string; options: Array<{ label: string; description: string; value: string; emoji: string }> }> };
type TicketSettings = { records?: Record<string, { id: string; status?: string; number?: number; userId?: string; channelId?: string }>; enabled: boolean; creationMode: "channel" | "thread"; categoryId: string | null; parentChannelId: string | null; supportRoleId: string | null; supportRoleIds: string[]; logChannelId: string | null; managementMode: "buttons" | "select"; managementActions: { rename: boolean; assume: boolean; release: boolean; transfer: boolean; add: boolean; remove: boolean; close: boolean }; managementEmojis?: Record<string,string>; panels?: Record<string, TicketPanelDraft> };
type TicketOptions = { channels: Array<{ id: string; name: string; type?: number; isForum?: boolean }>; categories: Array<{ id: string; name: string }>; roles: Array<{ id: string; name: string }> };
const DEFAULT_TICKETS: TicketSettings = { enabled: false, creationMode: "channel", categoryId: null, parentChannelId: null, supportRoleId: null, supportRoleIds: [], logChannelId: null, managementMode: "buttons", managementActions: { rename: true, assume: true, release: true, transfer: true, add: true, remove: true, close: true }, managementEmojis: { rename: "✏️", assume: "🧑‍💼", release: "🔓", transfer: "🔁", add: "➕", remove: "➖", close: "🔒" } };

type IdentityConfig = { avatarUrl: string; bannerUrl: string; name: string; bio: string; enabled: { avatar: boolean; banner: boolean; name: boolean; bio: boolean } };
const DEFAULT_IDENTITY: IdentityConfig = { avatarUrl: "", bannerUrl: "", name: "", bio: "", enabled: { avatar: false, banner: false, name: false, bio: false } };
type IdentityCapabilities = { avatar: boolean; banner: boolean; name: boolean; bio: boolean };

type SecurityConfig = {
  enabled: boolean;
  antiSpam: { enabled: boolean; maxMessages: number; intervalMs: number; deleteMessages: boolean; action: string };
  antiFlood: { enabled: boolean; maxDuplicates: number; intervalMs: number; deleteMessages: boolean; action: string };
  antiLinks: { enabled: boolean; blockInvites: boolean; blockExternalLinks: boolean; allowedDomains: string[]; deleteMessages: boolean; action: string };
  antiMentions: { enabled: boolean; maxMentions: number; deleteMessages: boolean; action: string };
  blockedWords: { enabled: boolean; words: string[]; deleteMessages: boolean; action: string };
  ignoredChannels: string[];
  ignoredRoles: string[];
  whitelist: string[];
  logChannelId: string | null;
};

const DEFAULT_SECURITY: SecurityConfig = {
  enabled: true,
  antiSpam: { enabled: true, maxMessages: 6, intervalMs: 5000, deleteMessages: true, action: "timeout" },
  antiFlood: { enabled: true, maxDuplicates: 4, intervalMs: 10000, deleteMessages: true, action: "timeout" },
  antiLinks: { enabled: false, blockInvites: true, blockExternalLinks: false, allowedDomains: [], deleteMessages: true, action: "warn" },
  antiMentions: { enabled: true, maxMentions: 5, deleteMessages: true, action: "timeout" },
  blockedWords: { enabled: false, words: [], deleteMessages: true, action: "warn" },
  ignoredChannels: [],
  ignoredRoles: [],
  whitelist: [],
  logChannelId: null
};

type LogsDashboard = {
  enabled: boolean;
  categoryId: string | null;
  channelMode: "normal" | "forum";
  channels: Record<string, string | null>;
  enabledTypes: Record<string, boolean>;
  accessRoleIds: string[];
  ignoredChannels: string[];
  retentionDays: number;
};
type AutomationPayload = {
  logs?: LogsDashboard;
  roles?: Array<{ id: string; name: string }>;
  channels?: Array<{ id: string; name: string }>;
};
type SniperDashboard = { enabled: boolean; forumId: string | null };
type AISettings = { enabled: boolean; mentionEnabled?: boolean; channelId: string | null; staffChannelId: string | null; ticketEnabled: boolean; allowConfigurationActions: boolean; voiceEnabled: boolean; voiceId?: string; responseIntervalSeconds?: number };
type InstagramSettings = { enabled: boolean; approvalRequired: boolean; feedChannelId: string | null; submissionChannelId: string | null };
type InstagramPost = { id: string; authorId: string; caption: string; mediaUrl: string | null; status: string; createdAt: number };
type AntiBanSettings = { enabled: boolean; protectedRoleId: string | null; authorizedRoleId: string | null };
type PunishmentDmSettings = { enabled: boolean; title: string; imageUrl: string; supportEnabled: boolean; supportLabel: string; supportUrl: string };
const DEFAULT_PUNISHMENT_DM: PunishmentDmSettings = { enabled: true, title: "Você recebeu uma punição", imageUrl: "", supportEnabled: true, supportLabel: "Suporte", supportUrl: CONFIG.supportUrl };
type EmojiSettings = { like: string; trash: string; instagram: string; heart: string; link: string };

type Notice = {
  message: string;
  kind: "success" | "error" | "info";
};

type ApiError = {
  error?: unknown;
  message?: unknown;
};

function readableApiMessage(value: unknown): string {
  if (value instanceof Error && value.message) return readableApiMessage(value.message);

  if (typeof value === "string" && value.trim()) {
    const message = value.trim();
    if (message !== "[object Object]") return message;
    return "A API retornou um objeto de erro sem uma mensagem legível.";
  }

  if (Array.isArray(value)) {
    const messages = value.map(readableApiMessage).filter(Boolean);
    return messages.join(" · ");
  }

  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    for (const key of ["message", "error", "detail", "descricao", "description", "msg", "errors", "data", "cause"]) {
      const nested = item[key];
      if (nested == null || nested === value) continue;
      const message = readableApiMessage(nested);
      if (message && message !== "[object Object]") return message;
    }

    try {
      const serialized = JSON.stringify(value);
      if (serialized && serialized !== "{}") return serialized;
    } catch {
      // Mantém a mensagem segura abaixo.
    }
    return "A API retornou um erro em formato desconhecido. Consulte os logs do Gojo.";
  }

  return value == null ? "" : String(value);
}

type ServerPayload = {
  server?: {
    settings?: {
      settings?: Record<string, unknown>;
      prefix?: string;
      language?: string;
      [key: string]: unknown;
    };
    plan?: {
      id?: string;
      expiresAt?: string;
    };
    [key: string]: unknown;
  };
};

type ServerOptions = {
  channels: Array<{
    id: string;
    name: string;
    type: number;
    parentId: string | null;
  }>;
  roles: Array<{
    id: string;
    name: string;
    position: number;
  }>;
  members: Array<{
    id: string;
    username: string;
    displayName: string;
  }>;
  permissions?: {
    managerUserId?: string | null;
    managerRoleId?: string | null;
  };
  canSetManager?: boolean;
};

type OwnerPlanDefinition = { id: string; name: string; description?: string; durationDays?: number | null; price?: number | null; features?: string[]; limits?: Record<string, number>; active?: boolean };
type OwnerPlans = {
  plans?: OwnerPlanDefinition[];
  servers?: Array<{ guildId: string; serverName?: string; plan?: string; expiresAt?: string | null; status?: string }>;
};

type OwnerMembers = { members?: Array<{ id: string; username: string; avatar?: string | null; updatedAt?: string | null }> };
type OwnerGuilds = { servers?: Array<{ id: string; name: string; icon?: string | null }> };
type PlanRolePayload = { roleId: string | null; roles: Array<{ id: string; name: string; position: number }> };
type OwnerSales = {
  revenue?: number;
  finance?: { grossCents: number; refundedCents: number; feeCents: number | null; netCents: number | null; feesKnown: boolean; totalOrders: number; paidOrders: number; pendingOrders: number };
  sales?: Array<{ id?: string; customerName?: string; userId?: string; guildName?: string; amount?: number; totalCents?: number; status?: string; paymentStatus?: string; deliveryStatus?: string; createdAt?: string | number; planDays?: number }>;
};
type OwnerCoupon = { code: string; type: "percent" | "fixed"; value: number; maxUses: number | null; uses: number; expiresAt: string | null; active: boolean; createdAt: number };
type OwnerEntitlementPlan = { id: string; name: string; description?: string; features: string[]; enabled: boolean };
type OwnerEntitlementGrant = { id: string; type: string; planId?: string; planName?: string; status: string; features: string[]; expiresAt?: number | null; permanent?: boolean; activatedAt?: number | null };
type OwnerAuditEntry = { action: string; planId?: string; guildId?: string; userId?: string; actorId?: string; at?: number; timestamp?: number; details?: Record<string, unknown> };

async function api<T>(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);

  headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");

  if (init.body) {
    headers.set("Content-Type", "application/json");
  }

  let response: Response;

  try {
    response = await fetch(`${CONFIG.apiUrl}/api${path}`, {
      ...init,
      headers,
      cache: "no-store"
    });
  } catch {
    throw new Error(
      "Não foi possível conectar à API do Gojo. Verifique se o bot está online."
    );
  }

  const result = await response.json().catch(() => ({})) as ApiError & T;

  if (!response.ok || result.error) {
    const apiMessage = readableApiMessage(result.error) ||
      readableApiMessage(result.message);

    throw new Error(
      apiMessage || `Erro na API (${response.status})`
    );
  }

  return result as T;
}

const money = (value: unknown) =>
  Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });

const avatarUrl = (server: ServerInfo) => server.icon || "";

const moduleGroups = [
  {
    title: "SEGURANÇA E MODERAÇÃO",
    items: [
      ["security", "Proteção do servidor", ShieldCheck],
      ["antiBan", "Moderação e anti-ban", Shield],
      ["punishmentDm", "Mensagens de punição", Activity]
    ]
  },
  {
    title: "COMUNIDADE",
    items: [
      ["verification", "Verificação", ShieldCheck],
      ["welcome", "Boas-vindas", Users],
      ["tickets", "Tickets e atendimento", CircleHelp],
      ["reports", "Central de Relatórios", ClipboardList],
      ["tribunal", "Tribunal / Proxy", Scale],
      ["giveaways", "Sorteios", Sparkles],
      ["rankings", "Rankings", Crown]
    ]
  },
  {
    title: "AUTOMAÇÕES E INTEGRAÇÕES",
    items: [
      ["automation", "Logs e automações", Zap],
      ["ai", "Inteligência artificial", Bot],
      ["instagram", "Instagram da comunidade", Activity]
    ]
  },
  {
    title: "COMUNIDADE E FERRAMENTAS",
    items: [
      ["invites", "Rastreamento de convites", Users],
      ["birthdays", "Aniversários", Sparkles],
      ["afk", "Sistema AFK", Activity],
      ["reminders", "Lembretes", Activity],
      ["suggestions", "Sugestões privadas", ClipboardList],
      ["adminNotes", "Notas administrativas", ClipboardList],
      ["serverGoals", "Metas do servidor", Gauge],
      ["memberStats", "Estatísticas pessoais", Activity],
      ["translation", "Tradução automática", Sparkles],
      ["nicknameControl", "Controle de apelidos", Users],
      ["calendar", "Calendário do servidor", LayoutDashboard],
      ["fileHub", "Central de arquivos", ClipboardList],
      ["adminPolls", "Votações administrativas", Check],
      ["reviews", "Avaliações", Sparkles],
      ["contentApproval", "Aprovação de conteúdo", ShieldCheck],
      ["surveys", "Pesquisas de satisfação", ClipboardList],
      ["recognition", "Reconhecimento de membros", Crown],
      ["knowledgeBase", "Base de conhecimento / FAQ", CircleHelp],
      ["temporaryAccess", "Acesso temporário", Shield],
      ["automatedReports", "Relatórios automáticos", Activity]
    ]
  },
  {
    title: "ECONOMIA E GESTÃO",
    items: [
      ["economy", "Economia e ZCoins", CreditCard],
      ["identity", "Identidade do Gojo", Sparkles],
      ["settings", "Configurações do servidor", Settings]
    ]
  }
] as const;

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [booting, setBooting] = useState(true);
  const [loggingIn, setLoggingIn] = useState(false);

  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [isOwner, setIsOwner] = useState(false);

  const [page, setPage] = useState<Page>("overview");
  const [selected, setSelected] = useState<ServerInfo | null>(null);

  const [serverData, setServerData] =
    useState<ServerPayload["server"] | null>(null);

  const [serverOptions, setServerOptions] =
    useState<ServerOptions | null>(null);

  const [ticketSettings, setTicketSettings] = useState<TicketSettings>(DEFAULT_TICKETS);
  const [rankSettings, setRankSettings] = useState<RankSettings>(DEFAULT_RANKS);
  const [rankOptions, setRankOptions] = useState<RankOptions>({ channels: [], roles: [] });
  const [rankSavedSnapshot, setRankSavedSnapshot] = useState("");
  const [economySettings, setEconomySettings] = useState<EconomySettings>(DEFAULT_ECONOMY);
  const [economyLeaderboard, setEconomyLeaderboard] = useState<EconomyAccount[]>([]);
  const [economySavedSnapshot, setEconomySavedSnapshot] = useState("");
  const [giveaways, setGiveaways] = useState<GiveawayEntry[]>([]);
  const [giveawayHistory, setGiveawayHistory] = useState<GiveawayEntry[]>([]);
  const [giveawayChannels, setGiveawayChannels] = useState<GiveawayChannel[]>([]);
  const [giveawayDraft, setGiveawayDraft] = useState({ title: "", description: "", prize: "", image: "", channelId: "", winnerCount: 1, duration: 3600000 });
  const [ticketOptions, setTicketOptions] = useState<TicketOptions>({ channels: [], categories: [], roles: [] });
  const [ticketPanelId, setTicketPanelId] = useState("principal");
  const [ticketPanelExists, setTicketPanelExists] = useState(false);
  const [ticketPanel, setTicketPanel] = useState<TicketPanelDraft>({ name: "Atendimento", title: "Central de Atendimento", description: "Selecione abaixo o assunto desejado para abrir um atendimento com nossa equipe.", image: null, channelId: null, buttons: [], menus: [{ id: "principal", placeholder: "Selecione o tipo de atendimento", options: [{ label: "Suporte", description: "Preciso de ajuda.", value: "suporte", emoji: "🎫" }, { label: "Compras", description: "Dúvidas sobre compras.", value: "compras", emoji: "🛒" }, { label: "Pagamento", description: "Problemas com pagamentos.", value: "pagamento", emoji: "💳" }] }] });
  const [securityConfig, setSecurityConfig] =
    useState<SecurityConfig>(DEFAULT_SECURITY);
  const [blockedWordsDraft, setBlockedWordsDraft] = useState("");
  useEffect(() => {
    setBlockedWordsDraft(securityConfig.blockedWords.words.join(", "));
  }, [securityConfig.blockedWords.words]);
  const [identityConfig, setIdentityConfig] = useState<IdentityConfig>(DEFAULT_IDENTITY);
  const [identityCapabilities, setIdentityCapabilities] = useState<IdentityCapabilities>({ avatar: false, banner: false, name: false, bio: false });
  const [logsConfig, setLogsConfig] = useState<LogsDashboard | null>(null);
  const [automationRoles, setAutomationRoles] = useState<Array<{ id: string; name: string }>>([]);
  const [automationChannels, setAutomationChannels] = useState<Array<{ id: string; name: string; type?: number; isForum?: boolean }>>([]);
  const [sniperConfig, setSniperConfig] = useState<SniperDashboard>({ enabled: false, forumId: null });
  const [sniperAvailable, setSniperAvailable] = useState(false);
  const [aiSettings, setAISettings] = useState<AISettings>({ enabled: false, mentionEnabled: true, channelId: null, staffChannelId: null, ticketEnabled: false, allowConfigurationActions: false, voiceEnabled: false, voiceId: "vh-s3-ptbr-beatriz", responseIntervalSeconds: 3 });
  const [aiConfigured, setAIConfigured] = useState(false);
  const [voiceConfigured, setVoiceConfigured] = useState(false);
  const [aiChannels, setAIChannels] = useState<Array<{ id: string; name: string }>>([]);
  const [instagramChannels, setInstagramChannels] = useState<Array<{ id: string; name: string }>>([]);
  const [instagramSettings, setInstagramSettings] = useState<InstagramSettings>({ enabled: false, approvalRequired: false, feedChannelId: null, submissionChannelId: null });
  const [emojiSettings, setEmojiSettings] = useState<EmojiSettings>({ like: "❤️", trash: "🗑️", instagram: "📸", heart: "💗", link: "🔗" });
  const [instagramPosts, setInstagramPosts] = useState<InstagramPost[]>([]);
  const [antiBanSettings, setAntiBanSettings] = useState<AntiBanSettings>({ enabled: false, protectedRoleId: null, authorizedRoleId: null });
  const [punishmentDm, setPunishmentDm] = useState<PunishmentDmSettings>(DEFAULT_PUNISHMENT_DM);
  const [verificationConfig, setVerificationConfig] = useState<any>({ enabled: false, mode: "code", format: "v2", channelId: null, verifiedRoleId: null, logChannelId: null, pendingLogChannelId: null, acceptedLogChannelId: null, rejectedLogChannelId: null, reviewRoleIds: [], rejectAction: "none", rejectReason: "Verificação recusada pela equipe.", buttonLabel: "Iniciar verificação", buttonEmoji: "", buttonStyle: "primary", title: "Verificação", description: "Para acessar o servidor, inicie sua verificação abaixo.", image: "", successMessage: "Sua verificação foi concluída com sucesso!", failureMessage: "Não foi possível concluir sua verificação." });
  const [verificationOptions, setVerificationOptions] = useState<{ channels: Array<{id:string;name:string}>; roles: Array<{id:string;name:string}> }>({ channels: [], roles: [] });
  const [tribunal, setTribunal] = useState<any>({ enabled: false, destinationGuildId: "", destinationChannelId: "", judgeRoleIds: [], staffRoleIds: [], cases: [] });
  const [tribunalOptions, setTribunalOptions] = useState<any>({ channels: [], roles: [], guilds: [] });
  const [tribunalSearch, setTribunalSearch] = useState("");
  const [welcomeConfig, setWelcomeConfig] = useState<any>({ enabled: false, format: "v2", channelId: null, title: "Boas-vindas!", message: "Seja bem-vindo(a), {user}! Você é o membro {memberCount} de {server}!", author: "", footer: "", thumbnail: "", image: "", color: 2281199, deleteAfterSeconds: 0, goodbyeEnabled: false, goodbyeFormat: "v2", goodbyeChannelId: null, goodbyeTitle: "Até logo!", goodbyeMessage: "{username} saiu do servidor.", goodbyeImage: "", goodbyeThumbnail: "", goodbyeDeleteAfterSeconds: 0 });
  const [antiBanRoles, setAntiBanRoles] = useState<Array<{ id: string; name: string; position: number }>>([]);

  const [managerUserId, setManagerUserId] = useState("");
  const [managerRoleId, setManagerRoleId] = useState("");

  const [busy, setBusy] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [notice, setNotice] = useState<Notice | null>(null);

  const [prefix, setPrefix] = useState("z.");
  const [language, setLanguage] = useState("pt-BR");
  const [savedSettingsSnapshot, setSavedSettingsSnapshot] = useState("");
  const [savedSecuritySnapshot, setSavedSecuritySnapshot] = useState("");
  const [savedIdentitySnapshot, setSavedIdentitySnapshot] = useState("");

  const [ownerPlans, setOwnerPlans] = useState<OwnerPlans>({});
  const [ownerSales, setOwnerSales] = useState<OwnerSales>({});
  const [ownerPlanDraft, setOwnerPlanDraft] = useState({ id: "", name: "", description: "", durationDays: "30", price: "", features: "basic_commands,basic_moderation,basic_logs,basic_tickets", ticketPanels: "1", products: "0", giveaways: "2", customPanels: "0" });
  const [editingOwnerPlanId, setEditingOwnerPlanId] = useState("");
  const [ownerAssignGuild, setOwnerAssignGuild] = useState("");
  const [ownerAssignPlan, setOwnerAssignPlan] = useState("vip");
  const [ownerAssignDays, setOwnerAssignDays] = useState("30");
  const [ownerTab, setOwnerTab] = useState<"overview" | "plans" | "sales" | "coupons" | "audit" | "access" | "members" | "gifs" | "emojis" | "streaming" | "logs">("overview");
  const [ownerCoupons, setOwnerCoupons] = useState<OwnerCoupon[]>([]);
  const [ownerAudit, setOwnerAudit] = useState<OwnerAuditEntry[]>([]);
  const [ownerEntitlementPlans, setOwnerEntitlementPlans] = useState<OwnerEntitlementPlan[]>([]);
  const [ownerEntitlementUserId, setOwnerEntitlementUserId] = useState("");
  const [ownerEntitlementGrants, setOwnerEntitlementGrants] = useState<OwnerEntitlementGrant[]>([]);
  const [ownerEntitlementDraft, setOwnerEntitlementDraft] = useState({ id: "", name: "", description: "", features: "vip,tools,orbs" });
  const [editingEntitlementPlanId, setEditingEntitlementPlanId] = useState("");
  const [ownerGrantPlanId, setOwnerGrantPlanId] = useState("");
  const [ownerGrantDays, setOwnerGrantDays] = useState("30");
  const [ownerGrantPermanent, setOwnerGrantPermanent] = useState(false);
  const [ownerGrantFeatures, setOwnerGrantFeatures] = useState("");
  const [couponDraft, setCouponDraft] = useState({ code: "", type: "percent" as "percent" | "fixed", value: "10", maxUses: "", expiresAt: "" });
  const [customEmojis, setCustomEmojis] = useState<Record<string, string>>({});
  const [emojiNameDraft, setEmojiNameDraft] = useState("");
  const [emojiValueDraft, setEmojiValueDraft] = useState("");
  const [emojiSavedSnapshot, setEmojiSavedSnapshot] = useState("");
  const [ownerStreaming, setOwnerStreaming] = useState({ enabled: true, url: "https://www.twitch.tv/discord", interval: 30 });
  const [ownerStreamingSnapshot, setOwnerStreamingSnapshot] = useState("");
  const [ownerAutoLogSetup, setOwnerAutoLogSetup] = useState(false);
  const [ownerAutoLogSnapshot, setOwnerAutoLogSnapshot] = useState("false");
  const [ownerMembers, setOwnerMembers] = useState<OwnerMembers>({});
  const [ownerGuilds, setOwnerGuilds] = useState<OwnerGuilds>({});
  const [memberTargetGuild, setMemberTargetGuild] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<string[]>([]);
  const [planRoleId, setPlanRoleId] = useState("");
  const [planRoleOptions, setPlanRoleOptions] = useState<Array<{ id: string; name: string; position: number }>>([]);
  const [ownerAutoRoleId, setOwnerAutoRoleId] = useState("");
  const [ownerAutoRoleOptions, setOwnerAutoRoleOptions] = useState<Array<{ id: string; name: string; position: number }>>([]);

  const [pix, setPix] = useState<{
    orderId: string;
    pixCode: string;
    qrCode?: string;
    amount: number;
    duration: number;
    paymentStatus: string;
    deliveryStatus: string;
    [key: string]: unknown;
  } | null>(null);
  const [selectedVipDuration, setSelectedVipDuration] = useState<30 | 365 | null>(null);
  const [vipCouponCode, setVipCouponCode] = useState("");
  const [pixSecondsLeft, setPixSecondsLeft] = useState(300);
  const [paymentHistory, setPaymentHistory] = useState<Array<{
    id: string; type: string; guildName: string; amount: number;
    paymentStatus: string; deliveryStatus: string; createdAt?: string | null; paidAt?: string | null;
  }>>([]);

  const token = session?.access_token || "";
  const user = session?.user;
  const confirmedSales = (ownerSales.sales || []).filter(sale =>
    String(sale.paymentStatus || sale.status || "").toLowerCase() === "paid"
  );

  const username =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.user_metadata?.username ||
    "Usuário";

  const userAvatar =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    "https://cdn.discordapp.com/embed/avatars/0.png";

  const notify = useCallback(
    (message: string, kind: Notice["kind"] = "info") => {
      setNotice({ message, kind });

      window.setTimeout(() => {
        setNotice(current =>
          current?.message === message ? null : current
        );
      }, 12000);
    },
    []
  );

  const loadDashboard = useCallback(
    async (currentToken: string) => {
      setBusy(true);

      try {
        const [serverResponse, ownerResponse] =
          await Promise.allSettled([
            api<{ servers?: ServerInfo[] }>(
              "/servers",
              currentToken
            ),
            api<{ owner?: boolean }>(
              "/owner/status",
              currentToken
            )
          ]);

        if (serverResponse.status === "fulfilled") {
          const list = Array.isArray(
            serverResponse.value.servers
          )
            ? serverResponse.value.servers
            : [];

          setServers(list);

          setSelected(current =>
            current
              ? list.find(server => server.id === current.id) || null
              : null
          );
        } else {
          setServers([]);

          notify(
            serverResponse.reason instanceof Error
              ? serverResponse.reason.message
              : "Não foi possível carregar os servidores.",
            "error"
          );
        }

        setIsOwner(
          ownerResponse.status === "fulfilled" &&
          ownerResponse.value.owner === true
        );
      } catch (error) {
        notify(
          error instanceof Error
            ? error.message
            : "Falha ao carregar o dashboard.",
          "error"
        );
      } finally {
        setBusy(false);
      }
    },
    [notify]
  );

  const loadServer = useCallback(
    async (server: ServerInfo) => {
      setSelected(server);
      setPage("settings");
      setBusy(true);

      try {
        const [result, options, securityResult, identityResult, punishmentDmResult] = await Promise.all([
          api<ServerPayload>(
            `/servers/${encodeURIComponent(server.id)}`,
            token
          ),
          api<ServerOptions>(
            `/servers/${encodeURIComponent(server.id)}/options`,
            token
          ).catch(error => {
            notify(
              error instanceof Error
                ? `Não foi possível carregar os canais e cargos do servidor: ${error.message}`
                : "Não foi possível carregar os canais e cargos do servidor.",
              "error"
            );
            return {
              channels: [],
              roles: [],
              members: [],
              permissions: { managerUserId: null, managerRoleId: null },
              canSetManager: false
            };
          }),
          api<{ security?: SecurityConfig }>(
            `/servers/${encodeURIComponent(server.id)}/security`,
            token
          ).catch(() => ({ security: DEFAULT_SECURITY })),
          api<{ identity?: IdentityConfig; capabilities?: IdentityCapabilities }>("/servers/" + encodeURIComponent(server.id) + "/identity", token).catch(() => ({ identity: DEFAULT_IDENTITY, capabilities: { avatar: false, banner: false, name: false, bio: false } })),
          api<{ punishmentDm?: PunishmentDmSettings }>(`/servers/${encodeURIComponent(server.id)}/punishment-dm`, token).catch(() => ({ punishmentDm: DEFAULT_PUNISHMENT_DM }))
        ]);

        const data = result.server || null;

        setServerData(data);
        setServerOptions(options);
        const nextSecurity = { ...DEFAULT_SECURITY, ...(securityResult.security || {}) };
        const nextIdentity = { ...DEFAULT_IDENTITY, ...(identityResult.identity || {}), enabled: { ...DEFAULT_IDENTITY.enabled, ...(identityResult.identity?.enabled || {}) } };
        setSecurityConfig(nextSecurity);
        setSavedSecuritySnapshot(JSON.stringify(nextSecurity));
        setIdentityConfig(nextIdentity);
        setSavedIdentitySnapshot(JSON.stringify(nextIdentity));
        setIdentityCapabilities(identityResult.capabilities || { avatar: false, banner: false, name: false, bio: false });
        setPunishmentDm({ ...DEFAULT_PUNISHMENT_DM, ...(punishmentDmResult.punishmentDm || {}) });

        setManagerUserId(
          options.permissions?.managerUserId || ""
        );

        setManagerRoleId(
          options.permissions?.managerRoleId || ""
        );

        const settings = data?.settings || {};

        setPrefix(
          typeof settings.prefix === "string"
            ? settings.prefix
            : "z."
        );

        setLanguage(
          typeof settings.language === "string"
            ? settings.language
            : "pt-BR"
        );
        setSavedSettingsSnapshot(JSON.stringify({
          language: typeof settings.language === "string" ? settings.language : "pt-BR",
          prefix: typeof settings.prefix === "string" ? settings.prefix : "z.",
          managerUserId: options.permissions?.managerUserId || "",
          managerRoleId: options.permissions?.managerRoleId || ""
        }));
      } catch (error) {
        setServerData(null);

        notify(
          error instanceof Error
            ? error.message
            : "Erro ao carregar servidor.",
          "error"
        );
      } finally {
        setBusy(false);
      }
    },
    [notify, token]
  );

  useEffect(() => {
    let alive = true;

    // Nunca deixe a tela inicial presa caso a restauração da sessão não responda.
    const bootFallback = window.setTimeout(() => {
      if (alive) {
        setBooting(false);
        setNotice({
          message: "A autenticação demorou para responder. Entre novamente com o Discord.",
          kind: "error"
        });
      }
    }, 8000);

    const callbackParams = new URLSearchParams(window.location.search);
    const callbackError = callbackParams.get("error_description") || callbackParams.get("error");
    if (callbackError) {
      setNotice({ message: callbackError, kind: "error" });
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!alive) return;
        window.clearTimeout(bootFallback);
        setSession(data.session);
        setBooting(false);
        setLoggingIn(false);
        if (data.session && (callbackParams.has("code") || window.location.hash.includes("access_token"))) {
          window.history.replaceState({}, document.title, window.location.pathname);
        }
      })
      .catch((error: unknown) => {
        console.error("[ZYPhor auth]", error);
        if (alive) {
          window.clearTimeout(bootFallback);
          setSession(null);
          setBooting(false);
          setNotice({
            message:
              "Não foi possível restaurar a sessão. Entre novamente com o Discord.",
            kind: "error"
          });
        }
      });

    const { data: listener } =
      supabase.auth.onAuthStateChange((_event, next) => {
        if (alive) {
          setSession(next);
          setBooting(false);
          window.clearTimeout(bootFallback);
        }
      });

    return () => {
      alive = false;
      window.clearTimeout(bootFallback);
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (token && session?.provider_token) {
      void api("/oauth/discord", token, {
        method: "POST",
        body: JSON.stringify({ accessToken: session.provider_token, refreshToken: session.provider_refresh_token || "" })
      }).catch(error => console.warn("[ZYPhor OAuth consent]", error));
    }
  }, [token, session?.provider_token, session?.provider_refresh_token]);

  useEffect(() => {
    if (token) {
      void loadDashboard(token);
    } else {
      setServers([]);
      setSelected(null);
      setServerData(null);
      setServerOptions(null);
      setIsOwner(false);
    }
  }, [token, loadDashboard]);

  useEffect(() => {
    if (page !== "owner" || !isOwner || !memberTargetGuild || !token) {
      setOwnerAutoRoleId("");
      setOwnerAutoRoleOptions([]);
      return;
    }
    let active = true;
    api<{ roleId: string | null; roles: Array<{ id: string; name: string; position: number }> }>(
      `/owner/servers/${encodeURIComponent(memberTargetGuild)}/auto-role`,
      token
    ).then(result => {
      if (!active) return;
      setOwnerAutoRoleId(result.roleId || "");
      setOwnerAutoRoleOptions(result.roles || []);
    }).catch(error => {
      if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar os cargos do servidor.", "error");
    });
    return () => { active = false; };
  }, [page, isOwner, memberTargetGuild, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "streaming" || !isOwner || !token) return;
    let active = true;
    api<{ streaming?: { enabled: boolean; url: string; interval: number } }>("/owner/streaming", token)
      .then(result => {
        if (!active) return;
        const next = { enabled: result.streaming?.enabled ?? false, url: result.streaming?.url || "https://www.twitch.tv/discord", interval: result.streaming?.interval || 30 };
        setOwnerStreaming(next);
        setOwnerStreamingSnapshot(JSON.stringify(next));
      })
      .catch(error => { if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar o streaming.", "error"); });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "access" || !isOwner || !token) return;
    let active = true;
    api<{ plans?: OwnerEntitlementPlan[] }>("/owner/entitlement-plans", token)
      .then(result => { if (active) { const plans = result.plans || []; setOwnerEntitlementPlans(plans); if (!ownerGrantPlanId && plans.find(plan => plan.enabled)) setOwnerGrantPlanId(plans.find(plan => plan.enabled)!.id); } })
      .catch(error => { if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar os planos de acesso.", "error"); });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "coupons" || !isOwner || !token) return;
    let active = true;
    api<{ coupons?: OwnerCoupon[] }>("/owner/coupons", token)
      .then(result => { if (active) setOwnerCoupons(result.coupons || []); })
      .catch(error => { if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar os cupons.", "error"); });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "audit" || !isOwner || !token) return;
    let active = true;
    api<{ entries?: OwnerAuditEntry[] }>("/owner/audit", token)
      .then(result => { if (active) setOwnerAudit(result.entries || []); })
      .catch(error => { if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar a auditoria.", "error"); });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "logs" || !isOwner || !token) return;
    let active = true;
    api<{ automaticLogSetup?: boolean }>("/owner/logs-automation", token)
      .then(result => {
        if (!active) return;
        const enabled = result.automaticLogSetup === true;
        setOwnerAutoLogSetup(enabled);
        setOwnerAutoLogSnapshot(String(enabled));
      })
      .catch(error => { if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar a configuração global de logs.", "error"); });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "owner" || ownerTab !== "emojis" || !isOwner || !token) return;
    let active = true;
    api<{ emojis?: Record<string, string> }>("/owner/emojis", token)
      .then(result => {
        if (!active) return;
        const next = result.emojis || {};
        setCustomEmojis(next);
        setEmojiSavedSnapshot(JSON.stringify(next));
      })
      .catch(error => {
        if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar os emojis.", "error");
      });
    return () => { active = false; };
  }, [page, ownerTab, isOwner, token, notify]);

  useEffect(() => {
    if (page === "owner" && isOwner && token) {
      Promise.all([
        api<OwnerPlans>("/owner/plans", token),
        api<OwnerSales>("/owner/sales", token),
        api<OwnerMembers>("/owner/members", token),
        api<OwnerGuilds>("/owner/servers", token)
      ])
        .then(([plans, sales, members, guilds]) => {
          setOwnerPlans(plans);
          setOwnerSales(sales);
          setOwnerMembers(members);
          setOwnerGuilds(guilds);
        })
        .catch(error => {
          notify(
            error instanceof Error
              ? error.message
              : "Falha ao carregar Owner Panel.",
            "error"
          );
        });
    }
  }, [page, isOwner, token, notify]);

  useEffect(() => {
    if (page !== "plans" || !selected || !token) return;
    let active = true;
    api<PlanRolePayload>(`/servers/${encodeURIComponent(selected.id)}/plan-role`, token)
      .then(result => {
        if (!active) return;
        setPlanRoleId(result.roleId || "");
        setPlanRoleOptions(result.roles || []);
      })
      .catch(error => {
        if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar o cargo VIP.", "error");
      });
    return () => { active = false; };
  }, [page, selected?.id, token, notify]);

  useEffect(() => {
    if (!pix?.orderId || !token || ["paid", "expired", "cancelled", "refunded", "failed"].includes(pix.paymentStatus)) return;

    let active = true;
    const checkPayment = async () => {
      try {
        const status = await api<{
          paymentStatus: string;
          deliveryStatus: string;
          vipActivated: boolean;
          amount: number;
        }>(`/orders/${encodeURIComponent(pix.orderId)}/status`, token);

        if (!active) return;
        setPix(current => current && current.orderId === pix.orderId
          ? {
              ...current,
              paymentStatus: status.paymentStatus === "paid" && !status.vipActivated
                ? "processing"
                : status.paymentStatus,
              deliveryStatus: status.deliveryStatus
            }
          : current);

        if (status.paymentStatus === "paid" && status.vipActivated) {
          notify("PIX confirmado! O VIP foi liberado para o servidor.", "success");
          if (selected) {
            const refreshed = await api<ServerPayload>(
              `/servers/${encodeURIComponent(selected.id)}`, token
            );
            if (active) setServerData(refreshed.server || null);
          }
        } else if (["expired", "cancelled", "refunded", "failed"].includes(status.paymentStatus)) {
          notify("Este pagamento não está mais pendente. Gere uma nova cobrança se necessário.", "error");
        }
      } catch (error) {
        console.error("[ZYPhor payment status]", error);
      }
    };

    void checkPayment();
    const interval = window.setInterval(() => void checkPayment(), 4000);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [pix?.orderId, pix?.paymentStatus, token, selected?.id, notify]);


  useEffect(() => {
    if (page !== "automation" || !selected || !token) return;
    let active = true;
    Promise.all([
      api<AutomationPayload>(`/servers/${encodeURIComponent(selected.id)}/logs`, token),
      api<{ available?: boolean; sniper?: SniperDashboard }>(`/servers/${encodeURIComponent(selected.id)}/username-sniper`, token)
    ]).then(([logsResult, sniperResult]) => {
      if (!active) return;
      if (logsResult.logs) setLogsConfig(logsResult.logs);
      setAutomationRoles(logsResult.roles || []);
      setAutomationChannels(logsResult.channels || []);
      setSniperConfig(sniperResult.sniper || { enabled: false, forumId: null });
      setSniperAvailable(sniperResult.available === true);
    }).catch(error => {
      if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar os módulos automáticos.", "error");
    });
    return () => { active = false; };
  }, [page, selected?.id, token, notify]);


  useEffect(() => {
    if (!pix?.orderId || pix.paymentStatus !== "pending") return;
    const timer = window.setInterval(() => {
      setPixSecondsLeft(value => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pix?.orderId, pix?.paymentStatus]);

  useEffect(() => {
    if (page !== "plans" || !token) return;
    let active = true;
    api<{ orders?: typeof paymentHistory }>("/orders", token)
      .then(result => { if (active) setPaymentHistory(result.orders || []); })
      .catch(error => console.error("[ZYPhor order history]", error));
    return () => { active = false; };
  }, [page, token]);


  useEffect(() => {
    if (!selected || !token || !["rankings", "economy", "giveaways", "ai", "instagram", "antiBan", "tickets", "welcome", "tribunal"].includes(page)) return;
    let active = true;
    const guild = encodeURIComponent(selected.id);
    const requests: Promise<unknown>[] = [];
    if (page === "rankings") requests.push(api<{ rankings?: RankSettings; channels?: RankOptions["channels"]; roles?: RankOptions["roles"] }>(`/servers/${guild}/rankings`, token).then(result => {
      if (!active) return;
      const next = { ...DEFAULT_RANKS, ...(result.rankings || {}) };
      setRankSettings(next);
      setRankOptions({ channels: result.channels || [], roles: result.roles || [] });
      setRankSavedSnapshot(JSON.stringify(next));
    }));
    if (page === "economy") requests.push(api<{ economy?: EconomySettings; leaderboard?: EconomyAccount[] }>(`/servers/${guild}/economy`, token).then(result => {
      if (!active) return;
      const next = { ...DEFAULT_ECONOMY, ...(result.economy || {}) };
      setEconomySettings(next);
      setEconomyLeaderboard(result.leaderboard || []);
      setEconomySavedSnapshot(JSON.stringify(next));
    }));
    if (page === "giveaways") requests.push(api<{ active?: GiveawayEntry[]; history?: GiveawayEntry[]; channels?: GiveawayChannel[] }>(`/servers/${guild}/giveaways`, token).then(result => {
      if (!active) return;
      setGiveaways(result.active || []);
      setGiveawayHistory(result.history || []);
      setGiveawayChannels(result.channels || []);
      setGiveawayDraft(current => ({ ...current, channelId: current.channelId || result.channels?.[0]?.id || "" }));
    }));
    if (page === "tickets") requests.push(api<{ tickets?: TicketSettings; channels?: TicketOptions["channels"]; categories?: TicketOptions["categories"]; roles?: TicketOptions["roles"] }>(`/servers/${guild}/tickets`, token).then(result => { if (!active) return; setTicketSettings({ ...DEFAULT_TICKETS, ...(result.tickets || {}) }); setTicketOptions({ channels: result.channels || [], categories: result.categories || [], roles: result.roles || [] });
      const savedPanels = result.tickets?.panels || {};
      const firstPanelId = Object.keys(savedPanels)[0] || "principal";
      setTicketPanelId(firstPanelId);
      setTicketPanelExists(Boolean(savedPanels[firstPanelId]));
      if (savedPanels[firstPanelId]) setTicketPanel({ ...savedPanels[firstPanelId], image: savedPanels[firstPanelId].image || null, channelId: savedPanels[firstPanelId].channelId || null, buttons: Array.isArray(savedPanels[firstPanelId].buttons) ? savedPanels[firstPanelId].buttons : [], menus: Array.isArray(savedPanels[firstPanelId].menus) ? savedPanels[firstPanelId].menus : [] }); }));
    if (page === "ai") requests.push(api<{ ai?: AISettings; configured?: boolean; voiceConfigured?: boolean; channels?: Array<{ id: string; name: string }> }>(`/servers/${guild}/ai`, token).then(result => {
      if (!active) return;
      setAISettings({ enabled: false, mentionEnabled: true, channelId: null, staffChannelId: null, ticketEnabled: false, allowConfigurationActions: false, voiceEnabled: false, voiceId: "vh-s3-ptbr-beatriz", responseIntervalSeconds: 3, ...(result.ai || {}) });
      setAIConfigured(result.configured === true);
      setVoiceConfigured(result.voiceConfigured === true);
      setAIChannels(result.channels || []);
    }));
    if (page === "instagram") requests.push(api<{ instagram?: InstagramSettings; emojiSettings?: EmojiSettings; channels?: Array<{ id: string; name: string }> }>(`/servers/${guild}/instagram`, token).then(result => {
      if (!active) return;
      setInstagramSettings(result.instagram || { enabled: false, approvalRequired: false, feedChannelId: null, submissionChannelId: null });
      setEmojiSettings(result.emojiSettings || { like: "❤️", trash: "🗑️", instagram: "📸", heart: "💗", link: "🔗" });
      setInstagramChannels(result.channels || []);
    }));
    if (page === "instagram") requests.push(api<{ posts?: InstagramPost[] }>(`/servers/${guild}/instagram/posts`, token).then(result => { if (active) setInstagramPosts(result.posts || []); }));
    if (page === "verification") requests.push(api<{ verification?: any; channels?: Array<{id:string;name:string}>; roles?: Array<{id:string;name:string}> }>(`/servers/${guild}/verification`, token).then(result => { if (!active) return; setVerificationConfig((current:any) => ({...current, ...(result.verification || {})})); setVerificationOptions({channels:result.channels||[],roles:result.roles||[]}); }));
    if (page === "welcome") requests.push(api<{ welcome?: any }>(`/servers/${guild}/welcome`, token).then(result => { if (active && result.welcome) setWelcomeConfig(result.welcome); }));
    if (page === "tribunal") requests.push(api<any>(`/servers/${guild}/tribunal`, token).then(result => { if (!active) return; setTribunal(result.tribunal || { enabled:false, destinationGuildId:"", destinationChannelId:"", judgeRoleIds:[], staffRoleIds:[], cases:[] }); setTribunalOptions({channels:result.channels||[],roles:result.roles||[],guilds:result.guilds||[]}); }));
    if (page === "antiBan") requests.push(api<{ antiBan?: AntiBanSettings; roles?: Array<{ id: string; name: string; position: number }> }>(`/servers/${guild}/anti-ban`, token).then(result => {
      if (!active) return;
      setAntiBanSettings(result.antiBan || { enabled: false, protectedRoleId: null, authorizedRoleId: null });
      setAntiBanRoles(result.roles || []);
    }));
    Promise.all(requests).catch(error => {
      if (active) notify(error instanceof Error ? error.message : "Não foi possível carregar este módulo.", "error");
    });
    return () => { active = false; };
  }, [page, selected?.id, token, notify]);

  const pageTitle = useMemo(
    () =>
      ({
        overview: "Visão geral",
        servers: "Meus servidores",
        settings: "Configurações do servidor",
        economy: "Economia ZCoins",
        rankings: "Rankings",
        giveaways: "Sorteios",
        security: "Segurança e Anti",
        tickets: "Tickets",
        reports: "Central de Relatórios",
        automation: "Logs e Username Sniper",
        ai: "Inteligência Artificial",
        instagram: "Instagram da Comunidade",
        antiBan: "Moderação e Proteção",
        punishmentDm: "DMs de punição",
        welcome: "Mensagens e boas-vindas",
        tribunal: "Tribunal / Proxy",
        verification: "Verificação",
        identity: "Personalização do Gojo",
        plans: "Planos VIP",
        owner: "Owner Panel",
        support: "Suporte",
        invites: "Rastreamento de convites",
        birthdays: "Aniversários",
        afk: "AFK",
        reminders: "Lembretes",
        suggestions: "Sugestões privadas",
        adminNotes: "Notas administrativas",
        serverGoals: "Metas do servidor",
        memberStats: "Estatísticas pessoais",
        translation: "Tradução automática",
        nicknameControl: "Controle de apelidos",
        calendar: "Calendário do servidor",
        fileHub: "Central de arquivos",
        adminPolls: "Votações administrativas",
        reviews: "Avaliações",
        contentApproval: "Aprovação de conteúdo",
        surveys: "Pesquisas de satisfação",
        recognition: "Reconhecimento de membros",
        knowledgeBase: "Base de conhecimento / FAQ",
        temporaryAccess: "Acesso temporário",
        automatedReports: "Relatórios automáticos"
      } satisfies Record<Page, string>)[page],
    [page]
  );

  async function login() {
    setLoggingIn(true);
    setNotice(null);

    let timeoutId: number | undefined;

    try {
      const authRequest = supabase.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: CONFIG.redirectUrl,
          skipBrowserRedirect: true,
          scopes:
            "identify email connections guilds guilds.join guilds.members.read"
        }
      });

      const timeoutRequest = new Promise<never>((_, reject) => {
        timeoutId = window.setTimeout(() => {
          reject(new Error("O login do Discord demorou para responder. Verifique a conexão e tente novamente."));
        }, 15000);
      });

      const { data, error } = await Promise.race([
        authRequest,
        timeoutRequest
      ]);

      if (error) throw error;
      if (!data?.url) {
        throw new Error("O provedor não retornou o endereço de login do Discord. Confira a configuração OAuth.");
      }

      window.location.assign(data.url);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Não foi possível iniciar o login com Discord.",
        "error"
      );
      setLoggingIn(false);
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
    }
  }

  async function publishRank(kind: "economy" | "messages" | "calls") {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ message?: string }>(`/servers/${encodeURIComponent(selected.id)}/rankings/${kind}/publish`, token, { method: "POST" });
      notify(result.message || "Painel de ranking publicado.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível publicar o ranking.", "error"); }
    finally { setBusy(false); }
  }

  async function saveRankSettings() {
    if (!selected) return;
    setBusy(true);
    try {
      const payload = rankSettings;
      for (const key of ["economy", "messages", "calls"] as const) {
        const item = payload[key];
        if (!Number.isInteger(Number(item.leaderboardLimit)) || Number(item.leaderboardLimit) < 3 || Number(item.leaderboardLimit) > 100) throw new Error("Cada ranking deve exibir entre 3 e 100 posições.");
      }
      const result = await api<{ rankings?: RankSettings; message?: string }>(`/servers/${encodeURIComponent(selected.id)}/rankings`, token, { method: "PUT", body: JSON.stringify(payload) });
      const next = { ...DEFAULT_RANKS, ...(result.rankings || payload) };
      setRankSettings(next);
      setRankSavedSnapshot(JSON.stringify(next));
      notify(result.message || "Rankings salvos no Gojo.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar os rankings.", "error");
    } finally { setBusy(false); }
  }

  async function saveEconomySettings() {
    if (!selected) return;
    setBusy(true);
    try {
      const payload = {
        enabled: economySettings.enabled,
        transferEnabled: economySettings.transferEnabled,
        currencyName: economySettings.currencyName.trim(),
        dailyAmount: Number(economySettings.dailyAmount),
        startingBalance: Number(economySettings.startingBalance),
        maxBalance: Number(economySettings.maxBalance)
      };
      if (!payload.currencyName || payload.currencyName.length > 24) throw new Error("O nome da moeda deve ter entre 1 e 24 caracteres.");
      if (![payload.dailyAmount, payload.startingBalance, payload.maxBalance].every(value => Number.isSafeInteger(value) && value >= 0) || payload.maxBalance < 1) throw new Error("Informe valores inteiros válidos para a economia.");
      if (payload.dailyAmount > payload.maxBalance || payload.startingBalance > payload.maxBalance) throw new Error("A recompensa diária e o saldo inicial não podem ultrapassar o saldo máximo.");
      const result = await api<{ economy?: EconomySettings; leaderboard?: EconomyAccount[]; message?: string }>(`/servers/${encodeURIComponent(selected.id)}/economy`, token, { method: "PUT", body: JSON.stringify(payload) });
      const next = { ...DEFAULT_ECONOMY, ...(result.economy || payload) };
      setEconomySettings(next);
      setEconomySavedSnapshot(JSON.stringify(next));
      notify(result.message || "Economia salva e sincronizada com o Gojo.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar a economia.", "error");
    } finally { setBusy(false); }
  }

  async function savePlanRole() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/plan-role`, token, { method: "PUT", body: JSON.stringify({ roleId: planRoleId || null }) });
      notify(planRoleId ? "Cargo de comprador VIP salvo." : "Cargo automático desativado.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar o cargo VIP.", "error");
    } finally { setBusy(false); }
  }

  async function saveOwnerAutoRole() {
    if (!memberTargetGuild) {
      notify("Selecione primeiro o servidor de destino.", "error");
      return;
    }
    setBusy(true);
    try {
      await api(`/owner/servers/${encodeURIComponent(memberTargetGuild)}/auto-role`, token, {
        method: "PUT",
        body: JSON.stringify({ roleId: ownerAutoRoleId || null })
      });
      notify(ownerAutoRoleId ? "Cargo automático dos membros salvo." : "Cargo automático desativado.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar o cargo.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function joinAuthorizedMembers() {
    if (!memberTargetGuild || !selectedMemberIds.length) { notify("Selecione o servidor e pelo menos um membro autorizado.", "error"); return; }
    setBusy(true);
    try {
      const result = await api<{ joined: number; failed: number }>("/owner/members/join", token, { method: "POST", body: JSON.stringify({ guildId: memberTargetGuild, userIds: selectedMemberIds }) });
      notify(`${result.joined} membro(s) adicionado(s); ${result.failed} não concluído(s).`, result.failed ? "info" : "success");
      setSelectedMemberIds([]);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível puxar os membros.", "error");
    } finally { setBusy(false); }
  }

  async function logout() {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) throw error;

      setSession(null);
      setPage("overview");
      setSelected(null);
      setServerData(null);
      setServers([]);
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Não foi possível sair da conta.",
        "error"
      );
    }
  }

  async function saveSettings() {
    if (!selected) return;

    setBusy(true);

    try {
      const settings: Record<string, string | null> = {
        language
      };

      if (serverOptions?.canSetManager) {
        settings.managerUserId = managerUserId || null;
        settings.managerRoleId = managerRoleId || null;
      }

      if ((serverData?.plan?.id || "free") === "vip") {
        settings.prefix = prefix.trim();
      }

      if (
        settings.prefix &&
        !/^[^\s]{1,5}$/.test(settings.prefix)
      ) {
        throw new Error(
          "O prefixo deve ter de 1 a 5 caracteres, sem espaços."
        );
      }

      await api(
        `/servers/${encodeURIComponent(selected.id)}/settings`,
        token,
        {
          method: "PUT",
          body: JSON.stringify(settings)
        }
      );

      const refreshed = await api<ServerPayload>(
        `/servers/${encodeURIComponent(selected.id)}`,
        token
      );

      setServerData(refreshed.server || null);
      setSavedSettingsSnapshot(JSON.stringify({ language, prefix, managerUserId, managerRoleId }));

      notify("Configurações salvas.", "success");
    } catch (error) {
      notify(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar.",
        "error"
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveTickets() {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ tickets: TicketSettings }>(`/servers/${encodeURIComponent(selected.id)}/tickets`, token, { method: "PUT", body: JSON.stringify(ticketSettings) });
      setTicketSettings({ ...DEFAULT_TICKETS, ...(result.tickets || ticketSettings) });
      notify("Configuração de tickets salva.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar os tickets.", "error"); }
    finally { setBusy(false); }
  }
  async function closeAllTickets() {
    if (!selected) return;
    const openCount = Object.values(ticketSettings.records || {}).filter(record => ["open", "creating"].includes(String(record.status || "").toLowerCase())).length;
    if (!openCount) { notify("Não há tickets abertos para fechar.", "info"); return; }
    if (!window.confirm("Fechar TODOS os " + openCount + " tickets abertos deste servidor? Os canais serão excluídos e os históricos enviados aos logs quando possível. Esta ação não pode ser desfeita.")) return;
    setBusy(true);
    try {
      const result = await api<{ total: number; closed: number; failed: number }>(`/servers/${encodeURIComponent(selected.id)}/tickets/close-all`, token, { method: "POST", body: JSON.stringify({}) });
      const refreshed = await api<{ tickets?: TicketSettings }>(`/servers/${encodeURIComponent(selected.id)}/tickets`, token);
      setTicketSettings(current => ({ ...current, ...(refreshed.tickets || {}), records: refreshed.tickets?.records || {} }));
      notify("Fechamento concluído: " + result.closed + " canal(is) excluído(s), " + result.failed + " com pendência.", result.failed ? "info" : "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível fechar os tickets.", "error"); }
    finally { setBusy(false); }
  }


  async function saveTicketPanel() {
    if (!selected) return;
    setBusy(true);
    try {
      const base = `/servers/${encodeURIComponent(selected.id)}/tickets/panels`;
      const panelId = ticketPanelId;
      if (!ticketPanelExists) {
        await api(base, token, { method: "POST", body: JSON.stringify({ panelId, panel: { ...ticketPanel, channelId: null, messageId: null } }) });
      } else {
        await api(`${base}/${encodeURIComponent(panelId)}`, token, { method: "PUT", body: JSON.stringify({ ...ticketPanel, channelId: null }) });
      }
      setTicketPanelExists(true);
      notify("Painel de tickets salvo.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar o painel.", "error"); }
    finally { setBusy(false); }
  }

  async function deleteTicketPanel() {
    if (!selected || !ticketPanelExists) return;
    if (!window.confirm("Excluir este painel de tickets salvo? A mensagem já publicada no Discord não será apagada automaticamente.")) return;
    setBusy(true);
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/tickets/panels/${encodeURIComponent(ticketPanelId)}`, token, { method: "DELETE" });
      setTicketPanelExists(false);
      setTicketPanel(current => ({ ...current, channelId: null, messageId: null, buttons: [], menus: [] }));
      notify("Painel removido das configurações.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível remover o painel.", "error"); }
    finally { setBusy(false); }
  }

  async function publishTicketPanel() {
    if (!selected || !ticketPanel.channelId) { notify("Escolha o canal onde o painel será enviado.", "error"); return; }
    setBusy(true);
    try {
      const base = `/servers/${encodeURIComponent(selected.id)}/tickets/panels`;
      if (!ticketPanelExists) {
        await api(base, token, { method: "POST", body: JSON.stringify({ panelId: ticketPanelId, panel: { ...ticketPanel, channelId: null, messageId: null } }) });
      } else {
        await api(`${base}/${encodeURIComponent(ticketPanelId)}`, token, { method: "PUT", body: JSON.stringify({ ...ticketPanel, channelId: null }) });
      }
      const result = await api<{ channelId: string; messageId: string }>(`${base}/${encodeURIComponent(ticketPanelId)}/publish`, token, { method: "POST", body: JSON.stringify({ channelId: ticketPanel.channelId }) });
      setTicketPanelExists(true);
      setTicketPanel(current => ({ ...current, channelId: result.channelId }));
      notify("Painel publicado no canal selecionado.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível publicar o painel.", "error"); }
    finally { setBusy(false); }
  }

  async function saveSecurity() {
    if (!selected) return;
    setBusy(true);
    try {
      // incidents é histórico interno de auditoria: não enviar ao salvar.
      const { incidents: _incidents, ...securityPayload } =
        securityConfig as SecurityConfig & { incidents?: unknown };
      await api(
        `/servers/${encodeURIComponent(selected.id)}/security`,
        token,
        { method: "PUT", body: JSON.stringify(securityPayload) }
      );
      setSavedSecuritySnapshot(JSON.stringify(securityConfig));
      notify("Configurações de segurança salvas e aplicadas.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar a segurança.", "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveIdentity() {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ identity: IdentityConfig }>("/servers/" + encodeURIComponent(selected.id) + "/identity", token, { method: "PUT", body: JSON.stringify(identityConfig) });
      const nextIdentity = { ...DEFAULT_IDENTITY, ...(result.identity || {}), enabled: { ...DEFAULT_IDENTITY.enabled, ...(result.identity?.enabled || {}) } };
      setIdentityConfig(nextIdentity);
      setSavedIdentitySnapshot(JSON.stringify(nextIdentity));
      notify("Personalização deste servidor salva.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar a personalização.", "error");
    } finally { setBusy(false); }
  }



  async function saveAISettings(next: AISettings) {
    if (!selected) return;
    try {
      const result = await api<{ ai: AISettings }>(`/servers/${encodeURIComponent(selected.id)}/ai`, token, {
        method: "PUT", body: JSON.stringify(next)
      });
      setAISettings(result.ai);
      notify("Configuração da IA salva.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar a IA.", "error");
    }
  }

  async function approveInstagramPost(postId: string) {
    if (!selected) return;
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/instagram/posts/${encodeURIComponent(postId)}/approve`, token, { method: "POST" });
      setInstagramPosts(current => current.filter(post => post.id !== postId));
      notify("Publicação aprovada e enviada ao feed.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível aprovar a publicação.", "error");
    }
  }

  async function saveInstagramSettings(next: InstagramSettings, emojis = emojiSettings) {
    if (!selected) return;
    setInstagramSettings(next);
    setEmojiSettings(emojis);
    try {
      const result = await api<{ instagram: InstagramSettings; emojiSettings: EmojiSettings }>(`/servers/${encodeURIComponent(selected.id)}/instagram`, token, {
        method: "PUT", body: JSON.stringify({ ...next, emojis })
      });
      setInstagramSettings(result.instagram);
      setEmojiSettings(result.emojiSettings);
      notify("Instagram, canal e emojis salvos.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar o Instagram.", "error");
    }
  }

  async function saveVerificationConfig(next: any) {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{verification:any}>(`/servers/${encodeURIComponent(selected.id)}/verification`, token, {method:"PUT",body:JSON.stringify(next)});
      setVerificationConfig((current:any)=>({...current,...result.verification}));
      notify("Configuração de verificação salva no Gojo.", "success");
    } catch(error) { notify(error instanceof Error ? error.message : "Não foi possível salvar a verificação.", "error"); }
    finally { setBusy(false); }
  }
  async function publishVerificationPanel() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/verification/publish`, token, {method:"POST",body:JSON.stringify({channelId:verificationConfig.channelId})});
      notify("Painel de verificação publicado no Discord.", "success");
    } catch(error) { notify(error instanceof Error ? error.message : "Não foi possível publicar o painel.", "error"); }
    finally { setBusy(false); }
  }
  async function saveWelcomeConfig(next: any) {
    if (!selected) return;
    const normalizeOptionalImageUrl = (value: unknown) => {
      if (typeof value !== "string" || !value.trim()) return null;
      try {
        const parsed = new URL(value.trim());
        return parsed.protocol === "https:" && parsed.hostname && !parsed.username && !parsed.password && (!parsed.port || parsed.port === "443")
          ? parsed.toString()
          : null;
      } catch { return null; }
    };
    const payload = {
      ...next,
      thumbnail: next.thumbnailEnabled === false ? null : normalizeOptionalImageUrl(next.thumbnail),
      image: next.imageEnabled === false ? null : normalizeOptionalImageUrl(next.image),
      goodbyeThumbnail: next.goodbyeThumbnailEnabled === false ? null : normalizeOptionalImageUrl(next.goodbyeThumbnail),
      goodbyeImage: next.goodbyeImageEnabled === false ? null : normalizeOptionalImageUrl(next.goodbyeImage)
    };
    setBusy(true);
    try {
      const result = await api<{ welcome: any }>(`/servers/${encodeURIComponent(selected.id)}/welcome`, token, { method: "PUT", body: JSON.stringify(payload) });
      setWelcomeConfig(result.welcome);
      notify("Boas-vindas e despedidas salvas.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar as mensagens.", "error");
    } finally { setBusy(false); }
  }

  async function savePunishmentDm(next: PunishmentDmSettings) {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ punishmentDm: PunishmentDmSettings }>("/servers/" + encodeURIComponent(selected.id) + "/punishment-dm", token, { method: "PUT", body: JSON.stringify(next) });
      setPunishmentDm({ ...DEFAULT_PUNISHMENT_DM, ...result.punishmentDm });
      notify("Modelo das DMs de punição salvo.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar as DMs de punição.", "error"); }
    finally { setBusy(false); }
  }
  async function saveAntiBan(next: AntiBanSettings) {
    if (!selected) return;
    setAntiBanSettings(next);
    try {
      const result = await api<{ antiBan: AntiBanSettings }>(`/servers/${encodeURIComponent(selected.id)}/anti-ban`, token, {
        method: "PUT", body: JSON.stringify(next)
      });
      setAntiBanSettings(result.antiBan);
      notify("Proteção anti-ban salva.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar o anti-ban.", "error");
    }
  }

  async function setupLogs() {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ logs: LogsDashboard }>(`/servers/${encodeURIComponent(selected.id)}/logs`, token, {
        method: "PUT",
        body: JSON.stringify({ setup: true, enabled: true, channelMode: logsConfig?.channelMode || "normal" })
      });
      const refreshed = await api<AutomationPayload>(`/servers/${encodeURIComponent(selected.id)}/logs`, token);
      setLogsConfig(refreshed.logs || result.logs);
      setAutomationChannels(refreshed.channels || []);
      setAutomationRoles(refreshed.roles || []);
      notify("Central de logs criada e sincronizada. Os canais já aparecem nos seletores.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível criar os logs.", "error");
    } finally { setBusy(false); }
  }

  async function saveLogs(next: LogsDashboard) {
    if (!selected) return;
    setLogsConfig(next);
    try {
      const result = await api<{ logs: LogsDashboard }>(`/servers/${encodeURIComponent(selected.id)}/logs`, token, {
        method: "PUT",
        body: JSON.stringify({
          enabled: next.enabled,
          enabledTypes: next.enabledTypes,
          channels: next.channels,
          accessRoleIds: next.accessRoleIds,
          ignoredChannels: next.ignoredChannels,
          retentionDays: next.retentionDays
        })
      });
      setLogsConfig(result.logs);
      notify("Configurações de logs salvas.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível salvar os logs.", "error");
    }
  }

  async function toggleSniper(enabled: boolean) {
    if (!selected) return;
    if (!sniperAvailable) {
      notify("Username Sniper exige VIP ativo.", "error");
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ sniper: SniperDashboard }>(`/servers/${encodeURIComponent(selected.id)}/username-sniper`, token, {
        method: "PUT",
        body: JSON.stringify({ enabled })
      });
      setSniperConfig(result.sniper);
      notify(enabled ? "Username Sniper ativado e fórum criado." : "Username Sniper desativado.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível atualizar o Username Sniper.", "error");
    } finally { setBusy(false); }
  }

  async function checkout(days: 30 | 365) {
    if (!selected) {
      notify("Escolha um servidor primeiro.", "info");
      return;
    }

    setBusy(true);

    try {
      const result = await api<typeof pix>(
        `/servers/${encodeURIComponent(selected.id)}/vip/checkout`,
        token,
        {
          method: "POST",
          body: JSON.stringify({ duration: days, couponCode: vipCouponCode.trim().toUpperCase() })
        }
      );

      if (!result?.pixCode || !result.orderId) {
        throw new Error("A API não retornou os dados completos do Pix.");
      }

      setSelectedVipDuration(null);
      notify("Checkout criado. Abrindo a página de pagamento...", "success");
      window.location.assign(`${CONFIG.redirectUrl}?checkout=${encodeURIComponent(result.orderId)}`);
    } catch (error) {
      console.error("[ZYPhor VIP checkout] Falha ao iniciar o pagamento:", error);
      const message = readableApiMessage(error);
      notify(
        message && message !== "[object Object]"
          ? `Falha ao gerar Pix: ${message}`
          : "Falha ao gerar Pix. Verifique os logs da API do Gojo para identificar a resposta da A4therPay.",
        "error"
      );
    } finally {
      setBusy(false);
    }
  }

  async function refreshGiveaways() {
    if (!selected) return;
    setBusy(true);
    try {
      const result = await api<{ active?: GiveawayEntry[]; history?: GiveawayEntry[]; channels?: GiveawayChannel[] }>(`/servers/${encodeURIComponent(selected.id)}/giveaways`, token);
      setGiveaways(result.active || []);
      setGiveawayHistory(result.history || []);
      setGiveawayChannels(result.channels || []);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível atualizar os sorteios.", "error");
    } finally { setBusy(false); }
  }

  async function createGiveaway() {
    if (!selected) return;
    setBusy(true);
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/giveaways`, token, { method: "POST", body: JSON.stringify({ ...giveawayDraft, image: giveawayDraft.image.trim() || null }) });
      setGiveawayDraft(current => ({ ...current, title: "", description: "", prize: "", image: "" }));
      await refreshGiveaways();
      notify("Sorteio publicado no Discord.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível publicar o sorteio.", "error");
    } finally { setBusy(false); }
  }

  async function endGiveaway(id: string) {
    if (!selected || !window.confirm("Deseja encerrar este sorteio agora?")) return;
    setBusy(true);
    try {
      await api(`/servers/${encodeURIComponent(selected.id)}/giveaways/${encodeURIComponent(id)}/end`, token, { method: "POST" });
      await refreshGiveaways();
      notify("Sorteio encerrado.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível encerrar o sorteio.", "error");
    } finally { setBusy(false); }
  }

  async function rerollGiveaway(id: string) {
    if (!selected || !window.confirm("Deseja sortear novos ganhadores para este sorteio encerrado?")) return;
    setBusy(true);
    try {
      const result = await api<{ winners?: string[] }>(`/servers/${encodeURIComponent(selected.id)}/giveaways/${encodeURIComponent(id)}/reroll`, token, { method: "POST" });
      await refreshGiveaways();
      notify(result.winners?.length ? `Novo sorteio realizado: ${result.winners.map(userId => "<@" + userId + ">").join(", ")}` : "Novos ganhadores selecionados.", "success");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Não foi possível sortear novamente.", "error");
    } finally { setBusy(false); }
  }

  function go(next: Page) {
    setPage(next);
    setMobileOpen(false);
    setPix(null);
    setSelectedVipDuration(null);
  }

  useEffect(() => {
    if (!pix || pix.paymentStatus !== "pending") return;
    const timer = window.setInterval(() => {
      setPixSecondsLeft(value => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [pix?.orderId, pix?.paymentStatus]);

  if (booting) {
    return (
      <div className="boot-screen">
        <div className="spinner" />
        <span>Carregando ZYPhor Dashboard...</span>
      </div>
    );
  }

  if (!session) {
    return (
      <main className="login-page">
        <div className="login-glow" />

        <section className="login-card">
          <div className="brand-mark">
            <img src="/Dashboard-Gojo/gojo-mascot.webp?v=668c9d1" alt="Mascote Gojo" />
          </div>

          <div className="eyebrow">ZYPhor</div>
          <h1>Dashboard</h1>

          <p className="login-copy">
            Sua central de controle do Gojo.
            Gerencie seus servidores, planos e recursos
            em um só lugar.
          </p>

          <button
            className="primary-btn login-btn"
            onClick={login}
            disabled={loggingIn}
          >
            {loggingIn
              ? <RefreshCw className="spin" size={18} />
              : <ShieldCheck size={18} />}

            {loggingIn
              ? "Conectando ao Discord..."
              : "Entrar com Discord"}
          </button>

          <div className="secure-note">
            <ShieldCheck size={15} />
            Autenticação protegida pelo Discord e Supabase
          </div>

          {notice && (
            <p className={`notice ${notice.kind}`}>
              {notice.message}
            </p>
          )}
        </section>

        <footer>
          ZYPhor Dashboard · Central oficial do Gojo
        </footer>
      </main>
    );
  }

  return (
    <div className="app-shell">
      {mobileOpen && (
        <button
          className="mobile-scrim"
          aria-label="Fechar menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark small">
            <img src="/Dashboard-Gojo/gojo-mascot.webp?v=668c9d1" alt="Gojo" />
          </div>

          <div>
            <b>ZYPhor</b>
            <small>DASHBOARD</small>
          </div>

          <button
            className="close-menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <button
          className="server-switch"
          onClick={() => go("servers")}
        >
          <div className="server-switch-icon">
            {selected?.icon
              ? <img src={avatarUrl(selected)} alt="" />
              : <Server size={18} />}
          </div>

          <span>
            <b>{selected?.name || "Selecionar servidor"}</b>
            <small>
              {servers.length} servidores disponíveis
            </small>
          </span>

          <ChevronDown size={16} />
        </button>

        <nav className="side-nav">
          <span className="nav-caption">PRINCIPAL</span>

          <NavButton
            active={page === "overview"}
            icon={<LayoutDashboard size={18} />}
            onClick={() => go("overview")}
          >
            Visão geral
          </NavButton>

          <NavButton
            active={page === "servers"}
            icon={<Server size={18} />}
            onClick={() => go("servers")}
          >
            Meus servidores
          </NavButton>

          <NavButton active={page === "plans"} icon={<CreditCard size={18} />} onClick={() => go("plans")}>
            Planos e recursos
          </NavButton>

          {moduleGroups.map(group => (
            <div className="nav-group" key={group.title}>
              <span className="nav-caption">{group.title}</span>
              {group.items.map(([id, label, Icon]) => (
                <NavButton
                  key={id}
                  active={page === id}
                  icon={<Icon size={17} />}
                  onClick={() => {
                    if (!selected) {
                      go("servers");
                      return;
                    }
                    if (["settings", "security", "antiBan", "identity"].includes(id)) {
                      void loadServer(selected).then(() => go(id as Page));
                    } else {
                      go(id as Page);
                    }
                  }}
                >
                  {label}
                </NavButton>
              ))}
            </div>
          ))}

          {isOwner && (
            <>
              <span className="nav-caption">
                ADMINISTRAÇÃO
              </span>

              <NavButton
                active={page === "owner"}
                icon={<Shield size={18} />}
                onClick={() => go("owner")}
              >
                Owner Panel
              </NavButton>
            </>
          )}
        </nav>

        <div className="sidebar-bottom">
          <a
            className="support-link"
            href={CONFIG.supportUrl}
            target="_blank"
            rel="noreferrer"
          >
            <CircleHelp size={18} />
            Central de suporte
            <ArrowUpRight size={15} />
          </a>

          <div className="account-row">
            <img src={userAvatar} alt="" />

            <span>
              <b>{username}</b>
              <small>
                {isOwner
                  ? "Proprietário global"
                  : "Conta conectada"}
              </small>
            </span>

            <button title="Sair" onClick={logout}>
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="menu-toggle"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <h1>{pageTitle}</h1>
              <p>Central de controle ZYPhor</p>
            </div>
          </div>

          <div className="topbar-right">
            <span className="connection">
              <i />
              Sessão conectada
            </span>

            <img src={userAvatar} alt="" />
          </div>
        </header>

        <main className="page-content">
          {page === "overview" && (
            <>
              <section className="hero">
                <div>
                  <span className="hero-tag">
                    <Sparkles size={14} />
                    ZYPHOR DASHBOARD
                  </span>

                  <h2>Olá, {username}.</h2>

                  <p>
                    Controle o Gojo e acompanhe seus
                    servidores em um só lugar.
                  </p>

                  <button
                    className="primary-btn"
                    onClick={() => go("servers")}
                  >
                    Abrir meus servidores
                    <ArrowUpRight size={16} />
                  </button>
                </div>

                <div className="hero-symbol">
                  <img src="/Dashboard-Gojo/gojo-mascot.webp?v=668c9d1" alt="Gojo" />
                </div>
              </section>

              <div className="stats-grid">
                <Stat
                  icon={<Server />}
                  label="Servidores acessíveis"
                  value={String(servers.length)}
                />

                <Stat
                  icon={<ShieldCheck />}
                  label="Nível de acesso"
                  value={isOwner ? "Owner" : "Membro"}
                />

                <Stat
                  icon={<Bot />}
                  label="Assistente"
                  value="Gojo"
                />
              </div>

              <div className="section-heading">
                <div>
                  <h2>Seus servidores</h2>
                  <p>
                    Servidores que sua conta pode gerenciar.
                  </p>
                </div>

                <button
                  className="ghost-btn"
                  onClick={() => void loadDashboard(token)}
                  disabled={busy}
                >
                  <RefreshCw
                    size={15}
                    className={busy ? "spin" : ""}
                  />
                  Atualizar
                </button>
              </div>

              <ServerGrid
                servers={servers.slice(0, 6)}
                onSelect={loadServer}
                empty={
                  busy
                    ? "Carregando servidores..."
                    : "Nenhum servidor disponível para esta conta."
                }
              />
            </>
          )}

          {page === "servers" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>Seus servidores Discord</h2>
                  <p>
                    Escolha um servidor para abrir o painel
                    de gerenciamento.
                  </p>
                </div>

                <button
                  className="ghost-btn"
                  onClick={() => void loadDashboard(token)}
                  disabled={busy}
                >
                  <RefreshCw
                    size={15}
                    className={busy ? "spin" : ""}
                  />
                  Atualizar
                </button>
              </div>

              <ServerGrid
                servers={servers}
                onSelect={loadServer}
                empty={
                  busy
                    ? "Carregando servidores..."
                    : "Nenhum servidor disponível."
                }
              />
            </>
          )}

          {page === "rankings" && (
            <>
              <div className="section-heading"><div><h2>Rankings do servidor</h2><p>Configure separadamente os rankings de ZCoins, mensagens e chamadas.</p></div></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar os rankings." /> : <>
                {([
                  ["economy","Ranking de moedas","Classifica os membros pelo saldo de ZCoins."],
                  ["messages","Ranking de mensagens","Classifica os membros pela atividade de mensagens."],
                  ["calls","Ranking de chamadas","Classifica os membros pelo tempo em chamadas de voz."]
                ] as const).map(([kind,title,description]) => {
                  const config = rankSettings[kind];
                  const update = (changes: Partial<RankCategorySettings>) => setRankSettings(current => ({ ...current, [kind]: { ...current[kind], ...changes } }));
                  return <div className="content-card" key={kind}>
                    <div className="security-master"><div><h3>{title}</h3><p className="card-help">{description}</p></div><Toggle checked={config.enabled} onChange={enabled => update({ enabled })} /></div>
                    <label className="field-label">Canal do ranking<select disabled={!config.enabled} value={config.channelId || ""} onChange={event => update({ channelId: event.target.value || null })}><option value="">Não publicar automaticamente</option>{rankOptions.channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
                    <label className="field-label">Formato de publicação<select disabled={!config.enabled} value={config.format} onChange={event => update({ format: event.target.value as RankCategorySettings["format"] })}><option value="embed">Embed</option><option value="components">Components V2</option><option value="photo">Foto</option></select></label>
                    {config.format === "photo" && <>
                      <label className="field-label">Modelo visual<select disabled={!config.enabled} value={config.photoStyle} onChange={event => update({ photoStyle: event.target.value as RankCategorySettings["photoStyle"] })}><option value="dark">Escuro</option><option value="gradient">Degradê</option><option value="minimal">Minimalista</option></select></label>
                      <div className="form-grid"><label className="field-label">Fundo<input type="color" disabled={!config.enabled} value={config.photoBackground} onChange={event => update({ photoBackground: event.target.value })}/></label><label className="field-label">Destaque<input type="color" disabled={!config.enabled} value={config.photoAccent} onChange={event => update({ photoAccent: event.target.value })}/></label></div>
                      <div className="security-master"><div><h3>Avatares</h3></div><Toggle disabled={!config.enabled} checked={config.showAvatars} onChange={value => update({ showAvatars: value })}/></div>
                      <div className="security-master"><div><h3>Medalhas do pódio</h3></div><Toggle disabled={!config.enabled} checked={config.showBadges} onChange={value => update({ showBadges: value })}/></div>
                      <div className="security-master"><div><h3>Detalhes e pontuação</h3></div><Toggle disabled={!config.enabled} checked={config.showValues} onChange={value => update({ showValues: value })}/></div>
                      <div style={{ background: config.photoStyle === "gradient" ? "linear-gradient(135deg, " + config.photoAccent + ", " + config.photoBackground + ")" : config.photoStyle === "minimal" ? "#ffffff" : config.photoBackground, color: config.photoStyle === "minimal" ? "#171923" : "#ffffff", borderTop: "4px solid " + config.photoAccent, padding: 16, borderRadius: 12, margin: "12px 0" }}>
                        <strong>{title} - Prévia</strong>
                        {["Primeiro colocado", "Segundo colocado", "Terceiro colocado"].map((name, index) => <div key={name} style={{ marginTop: 8, padding: 10, borderRadius: 8, background: config.photoStyle === "minimal" ? "#e2e8f0" : "rgba(255,255,255,.10)", display: "flex", justifyContent: "space-between" }}><span>{config.showAvatars ? "◉ " : ""}{["🥇", "🥈", "🥉"][index]} {name}{config.showBadges ? " ★" : ""}</span><b>{config.showValues ? "1.250" : ""}</b></div>)}
                      </div>
                    </>}
                    <label className="field-label">Posições exibidas<input disabled={!config.enabled} type="number" min="3" max="100" value={config.leaderboardLimit}  onChange={event => update({ leaderboardLimit: Number(event.target.value) })} /></label>
                    <label className="field-label">Reset automático<select disabled={!config.enabled} value={config.resetPeriod}  onChange={event => update({ resetPeriod: event.target.value as RankCategorySettings["resetPeriod"] })}><option value="never">Nunca</option><option value="daily">Diário</option><option value="weekly">Semanal</option><option value="monthly">Mensal</option></select></label>
                    {([["firstRoleId","Cargo do 1º lugar"],["secondRoleId","Cargo do 2º lugar"],["thirdRoleId","Cargo do 3º lugar"]] as const).map(([key,label]) => <label className="field-label" key={key}>{label}<select disabled={!config.enabled} value={config[key] || ""}  onChange={event => update({ [key]: event.target.value || null })}><option value="">Sem cargo</option>{rankOptions.roles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}</select></label>)}
                    <button className="secondary-btn" disabled={!config.enabled || (!config.enabled || (busy || !config.channelId))} onClick={() => void publishRank(kind)}>Enviar painel neste canal</button>
                  </div>;
                })}
                <div className="content-card"><div className="security-savebar"><span>{rankSavedSnapshot === JSON.stringify(rankSettings) ? "Configurações sincronizadas." : "Existem alterações não salvas."}</span><button className="primary-btn" onClick={() => void saveRankSettings()} disabled={busy || rankSavedSnapshot === JSON.stringify(rankSettings)}><Check size={16} /> {busy ? "Salvando..." : "Salvar rankings"}</button></div></div>
                <p className="card-help">As três configurações são independentes e ficam salvas por servidor. A execução automática de publicações, resets e cargos será ativada pelo processamento correspondente no bot.</p>
              </>}
            </>
          )}

          {page === "economy" && (
            <>
              <div className="section-heading">
                <div><h2>Economia ZCoins</h2><p>Configure a moeda e acompanhe os saldos registrados neste servidor.</p></div>
                <span className="plan-pill">{economySettings.enabled ? "ATIVA" : "DESATIVADA"}</span>
              </div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar a economia." /> : (
                <>
                  <div className="content-card">
                    <div className="security-master"><div><h3>Economia do servidor</h3><p className="card-help">As configurações são gravadas na API do Gojo e persistidas pelo bot.</p></div><Toggle checked={economySettings.enabled} onChange={value => setEconomySettings(current => ({ ...current, enabled: value }))} /></div>
                    <div className="security-master"><div><h3>Transferências entre membros</h3><p className="card-help">Permite enviar ZCoins para outros membros.</p></div><Toggle disabled={!economySettings.enabled || (!economySettings.enabled)} checked={economySettings.transferEnabled}  onChange={value => setEconomySettings(current => ({ ...current, transferEnabled: value }))} /></div>
                    <label className="field-label">Nome da moeda<input disabled={!economySettings.enabled} maxLength={24} value={economySettings.currencyName}  onChange={event => setEconomySettings(current => ({ ...current, currencyName: event.target.value }))} placeholder="ZCoins" /></label>
                    <label className="field-label">Recompensa diária<input disabled={!economySettings.enabled} type="number" min="0" step="1" value={economySettings.dailyAmount}  onChange={event => setEconomySettings(current => ({ ...current, dailyAmount: Number(event.target.value) }))} /></label>
                    <label className="field-label">Saldo inicial de novas contas<input disabled={!economySettings.enabled} type="number" min="0" step="1" value={economySettings.startingBalance}  onChange={event => setEconomySettings(current => ({ ...current, startingBalance: Number(event.target.value) }))} /></label>
                    <label className="field-label">Saldo máximo<input disabled={!economySettings.enabled} type="number" min="1" step="1" value={economySettings.maxBalance}  onChange={event => setEconomySettings(current => ({ ...current, maxBalance: Number(event.target.value) }))} /></label>
                    <div className="security-savebar"><span>{economySavedSnapshot === JSON.stringify(economySettings) ? "Configurações sincronizadas." : "Existem alterações não salvas."}</span><button className="primary-btn" onClick={() => void saveEconomySettings()} disabled={!economySettings.enabled || (!economySettings.enabled || (busy || economySavedSnapshot === JSON.stringify(economySettings)))}><Check size={16} /> {busy ? "Salvando..." : "Salvar economia"}</button></div>
                  </div>
                  <div className="content-card">
                    <h3>Resumo da economia</h3>
                    <div className="stats-grid"><div className="stat-card"><span>Contas registradas</span><strong>{economySettings.registeredAccounts.toLocaleString("pt-BR")}</strong></div><div className="stat-card"><span>Transações</span><strong>{economySettings.transactionCount.toLocaleString("pt-BR")}</strong></div></div>
                    <h3 style={{ marginTop: 24 }}>Maiores saldos</h3>
                    {economyLeaderboard.length ? <div className="table-wrap"><table className="data-table"><thead><tr><th>Posição</th><th>ID do membro</th><th>Saldo</th></tr></thead><tbody>{economyLeaderboard.map((account, index) => <tr key={account.userId}><td>#{index + 1}</td><td>{account.userId}</td><td>{account.balance.toLocaleString("pt-BR")} {economySettings.currencyName}</td></tr>)}</tbody></table></div> : <p className="card-help">Ainda não existem contas com saldo registrado neste servidor.</p>}
                  </div>
                </>
              )}
            </>
          )}

          {page === "giveaways" && (
            <>
              <div className="section-heading"><div><h2>Sorteios do servidor</h2><p>Crie e gerencie sorteios publicados pelo Gojo no Discord.</p></div><span className="plan-pill">{giveaways.length} ativo(s)</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para gerenciar os sorteios." /> : <>
                <div className="content-card">
                  <h3>Publicar novo sorteio</h3>
                  <p className="card-help">O Gojo publica o sorteio no canal escolhido e adiciona o botão Participar automaticamente.</p>
                  <label className="field-label">Título<input maxLength={150} value={giveawayDraft.title} onChange={event => setGiveawayDraft(current => ({ ...current, title: event.target.value }))} placeholder="Sorteio especial" /></label>
                  <label className="field-label">Prêmio<input maxLength={300} value={giveawayDraft.prize} onChange={event => setGiveawayDraft(current => ({ ...current, prize: event.target.value }))} placeholder="Descreva o prêmio" /></label>
                  <label className="field-label">Descrição<textarea rows={3} maxLength={2000} value={giveawayDraft.description} onChange={event => setGiveawayDraft(current => ({ ...current, description: event.target.value }))} placeholder="Informações adicionais (opcional)" /></label>
                  <label className="field-label">Imagem HTTPS (opcional)<input type="url" value={giveawayDraft.image} onChange={event => setGiveawayDraft(current => ({ ...current, image: event.target.value }))} placeholder="https://site.com/imagem.png" /></label>
                  <div className="security-fields">
                    <label className="field-label">Canal<select value={giveawayDraft.channelId} onChange={event => setGiveawayDraft(current => ({ ...current, channelId: event.target.value }))}><option value="">Selecione um canal</option>{giveawayChannels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
                    <label className="field-label">Quantidade de ganhadores<input type="number" min="1" max="20" step="1" value={giveawayDraft.winnerCount} onChange={event => setGiveawayDraft(current => ({ ...current, winnerCount: Math.max(1, Math.min(20, Number(event.target.value) || 1)) }))} /></label>
                    <label className="field-label">Duração<select value={giveawayDraft.duration} onChange={event => setGiveawayDraft(current => ({ ...current, duration: Number(event.target.value) }))}><option value={3600000}>1 hora</option><option value={21600000}>6 horas</option><option value={43200000}>12 horas</option><option value={86400000}>24 horas</option><option value={259200000}>3 dias</option><option value={604800000}>7 dias</option><option value={2592000000}>30 dias</option></select></label>
                  </div>
                  <button className="primary-btn" disabled={busy || !giveawayDraft.title.trim() || !giveawayDraft.prize.trim() || !giveawayDraft.channelId} onClick={() => void createGiveaway()}>{busy ? "Publicando..." : "Publicar sorteio no Discord"}</button>
                </div>
                <div className="content-card">
                  <div className="owner-card-heading"><div><h3>Sorteios ativos</h3><p>Você pode encerrar um sorteio ou sortear novamente os ganhadores.</p></div><button className="ghost-btn" disabled={busy} onClick={() => void refreshGiveaways()}>Atualizar</button></div>
                  {giveaways.length ? giveaways.map(item => <div className="data-row" key={item.id}><span><b>{item.title}</b><small>Prêmio: {item.prize} · {item.participants?.length || 0} participante(s) · encerra {new Date(item.endsAt).toLocaleString("pt-BR")}</small></span><button className="danger-btn" disabled={busy} onClick={() => void endGiveaway(item.id)}>Encerrar sorteio</button></div>) : <p className="card-help">Nenhum sorteio ativo neste servidor.</p>}
                </div>
                <div className="content-card"><h3>Histórico recente</h3>{giveawayHistory.length ? giveawayHistory.slice(0, 20).map(item => <div className="data-row" key={item.id}><span><b>{item.title}</b><small>Prêmio: {item.prize} · {item.participants?.length || 0} participante(s) · {item.winners?.length || 0} ganhador(es)</small></span><span className="button-row"><strong>{item.endedAt ? new Date(item.endedAt).toLocaleDateString("pt-BR") : "Encerrado"}</strong><button className="secondary-btn" disabled={busy || !(item.participants?.length)} onClick={() => void rerollGiveaway(item.id)}>Sortear novamente</button></span></div>) : <p className="card-help">Ainda não há sorteios encerrados.</p>}</div>
              </>}
            </>
          )}

          {page === "settings" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>{selected?.name || "Configurações"}</h2>
                  <p>
                    Preferências gerais do Gojo neste servidor.
                  </p>
                </div>

                <span className="plan-pill">
                  {(serverData?.plan?.id || "free").toUpperCase()}
                </span>
              </div>

              {!selected ? (
                <Empty
                  title="Selecione um servidor"
                  detail="Escolha um servidor antes de configurar o Gojo."
                />
              ) : busy && !serverData ? (
                <Empty
                  title="Carregando configurações"
                  detail="Buscando dados do servidor na API do Gojo..."
                />
              ) : (
                <div className="content-card">
                  <h3>Preferências do servidor</h3>

                  <p className="card-help">
                    As alterações são salvas diretamente
                    na API do Gojo.
                  </p>

                  <label className="field-label">
                    Prefixo do Gojo

                    <input
                      value={prefix}
                      maxLength={5}
                      disabled={
                        (serverData?.plan?.id || "free") !== "vip"
                      }
                      onChange={event =>
                        setPrefix(event.target.value)
                      }
                    />

                    <small>
                      Prefixo personalizado disponível no plano VIP.
                    </small>
                  </label>

                  <label className="field-label">
                    Idioma

                    <select
                      value={language}
                      onChange={event =>
                        setLanguage(event.target.value)
                      }
                    >
                      <option value="pt-BR">
                        Português (Brasil)
                      </option>
                      <option value="en-US">
                        English
                      </option>
                    </select>
                  </label>

                  {serverOptions?.canSetManager && (
                    <>
                      <div className="section-heading">
                        <div>
                          <h3>Posse do servidor</h3>
                          <p>
                            Escolha uma pessoa ou um cargo
                            para administrar o Gojo.
                          </p>
                        </div>
                      </div>

                      <label className="field-label">
                        Usuário responsável

                        <select
                          value={managerUserId}
                          onChange={event => {
                            setManagerUserId(event.target.value);

                            if (event.target.value) {
                              setManagerRoleId("");
                            }
                          }}
                        >
                          <option value="">
                            Nenhum usuário específico
                          </option>

                          {serverOptions.members.map(member => (
                            <option
                              key={member.id}
                              value={member.id}
                            >
                              {member.displayName} (@{member.username})
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="field-label">
                        Ou cargo responsável

                        <select
                          value={managerRoleId}
                          onChange={event => {
                            setManagerRoleId(event.target.value);

                            if (event.target.value) {
                              setManagerUserId("");
                            }
                          }}
                        >
                          <option value="">
                            Nenhum cargo específico
                          </option>

                          {serverOptions.roles.map(role => (
                            <option
                              key={role.id}
                              value={role.id}
                            >
                              {role.name}
                            </option>
                          ))}
                        </select>

                        <small>
                          Somente o dono do servidor pode alterar a posse.
                        </small>
                      </label>
                    </>
                  )}

                  {JSON.stringify({ language, prefix, managerUserId, managerRoleId }) !== savedSettingsSnapshot && <button
                    className="primary-btn"
                    onClick={() => void saveSettings()}
                    disabled={busy}
                  >
                    <Check size={16} />
                    {busy
                      ? "Salvando..."
                      : "Salvar configurações"}
                  </button>}
                </div>
              )}
            </>
          )}

          {page === "ai" && (
            <>
              <div className="section-heading"><div><h2>Inteligência Artificial do Gojo</h2><p>Converse no canal escolhido ou mencione @Gojo em outros canais.</p></div><span className={aiSettings.enabled ? "status-pill is-on" : "status-pill is-off"}>{aiSettings.enabled ? "ATIVA" : "DESATIVADA"}</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar a IA." /> : <>
                <div className="content-card">
                  <div className="security-master"><div><h3>Respostas por texto</h3><p className="card-help">{aiConfigured ? "Groq está configurada no bot." : "A chave GROQ_API_KEY ainda não foi detectada pelo bot."}</p></div><Toggle checked={aiSettings.enabled} disabled={!aiConfigured} onChange={value => void saveAISettings({ ...aiSettings, enabled: value })} /></div>
                  <label className="field-label">Canal fixo onde o Gojo responde
                    <select disabled={!aiSettings.enabled || (!aiSettings.enabled)}  value={aiSettings.channelId || ""} onChange={event => void saveAISettings({ ...aiSettings, channelId: event.target.value || null })}>
                      <option value="">Selecione um canal</option>{aiChannels.map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}
                    </select>
                  </label>
                  <div className="security-master"><div><h3>Responder quando mencionarem o Gojo</h3><p className="card-help">Permite conversar normalmente em qualquer canal ao marcar @Gojo, mesmo fora do canal fixo.</p></div><Toggle disabled={!aiSettings.enabled || (!aiSettings.enabled)} checked={aiSettings.mentionEnabled !== false}  onChange={value => void saveAISettings({ ...aiSettings, mentionEnabled: value })} /></div>
                  <label className="field-label">Canal da equipe / staff
                    <select disabled={!aiSettings.enabled || (!aiSettings.enabled)}  value={aiSettings.staffChannelId || ""} onChange={event => void saveAISettings({ ...aiSettings, staffChannelId: event.target.value || null })}>
                      <option value="">Não encaminhar para staff</option>{aiChannels.map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}
                    </select>
                  </label>
                  <small>Quando alguém pedir atendimento humano, o Gojo encaminha a solicitação para o canal da equipe configurado.</small>
                </div>
                <div className="content-card">
                  <div className="security-master"><div><h3>IA dentro dos tickets</h3><p className="card-help">O Gojo também pode responder nos atendimentos abertos.</p></div><Toggle disabled={!aiSettings.enabled || (!aiSettings.enabled)} checked={aiSettings.ticketEnabled}  onChange={value => void saveAISettings({ ...aiSettings, ticketEnabled: value })} /></div>
                </div>
                <div className="content-card">
                  <div className="security-master"><div><h3>Respostas em áudio</h3><p className="card-help">{voiceConfigured ? "VoiceHue conectado · áudio simples em português brasileiro." : "Configure VOICEHUE_API_KEY na hospedagem para liberar o áudio."}</p></div><Toggle checked={aiSettings.voiceEnabled === true} disabled={!aiSettings.enabled || !voiceConfigured} onChange={value => void saveAISettings({ ...aiSettings, voiceEnabled: value })} /></div>
                  <label className="field-label">Voz do servidor
                    <select disabled={!aiSettings.enabled || !voiceConfigured} value={aiSettings.voiceId || "vh-s3-ptbr-beatriz"} onChange={event => void saveAISettings({ ...aiSettings, voiceId: event.target.value })}>
                      <option value="vh-s3-ptbr-beatriz">Beatriz · Feminina · Português brasileiro</option>
                      
                    </select>
                  </label>
                  <small>O áudio é enviado como MP3 normal, sem cartão ou identificação personalizada.</small>
                  <small>Quando ativado, o Gojo responde com áudio e mantém a resposta ligada à mensagem original.</small>
                </div>
                <div className="content-card">
                  <h3>Intervalo entre respostas</h3>
                  <p className="card-help">Evita que a IA responda rápido demais no mesmo canal.</p>
                  <label className="field-label">Aguardar antes de responder novamente (segundos)
                    <input type="number" min="0" max="60" step="1" value={aiSettings.responseIntervalSeconds ?? 3} onChange={event => setAISettings(current => ({ ...current, responseIntervalSeconds: Math.max(0, Math.min(60, Number(event.target.value) || 0)) }))} />
                  </label>
                  <small>0 desativa o intervalo. O padrão é 3 segundos. Máximo: 60 segundos.</small>
                  <button className="primary-btn" disabled={busy} onClick={() => void saveAISettings(aiSettings)}>Salvar intervalo da IA</button>
                </div>
                <div className="content-card">
                  <div className="security-master"><div><h3>Ações de configuração pela IA</h3><p className="card-help">Permite que administradores peçam ao Gojo alterações compatíveis pelo chat.</p></div><Toggle disabled={!aiSettings.enabled || (!aiSettings.enabled)} checked={aiSettings.allowConfigurationActions}  onChange={value => void saveAISettings({ ...aiSettings, allowConfigurationActions: value })} /></div>
                  <small>Ações disponíveis nesta etapa: alterar prefixo, definir canal de boas-vindas, criar a estrutura de logs e trocar o cargo de suporte. Só o dono, administrador ou responsável configurado pode executá-las.</small>
                </div>
              </>}
            </>
          )}

          {page === "instagram" && (
            <>
              <div className="section-heading"><div><h2>Instagram da Comunidade</h2><p>Configure o feed, o canal e os emojis de interação.</p></div><span className={instagramSettings.enabled ? "status-pill is-on" : "status-pill is-off"}>{instagramSettings.enabled ? "ATIVO" : "DESATIVADO"}</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar o feed." /> : <>
              <div className="content-card">
                <div className="security-master"><div><h3>Feed da comunidade</h3><p className="card-help">Ativa ou desativa as publicações do Instagram interno do Gojo.</p></div><Toggle checked={instagramSettings.enabled} onChange={value => void saveInstagramSettings({ ...instagramSettings, enabled: value })} /></div>
                <label className="field-label">Canal do feed (onde as publicações aparecem)
                  <select disabled={!instagramSettings.enabled || (!instagramSettings.enabled)}  value={instagramSettings.feedChannelId || ""} onChange={event => void saveInstagramSettings({ ...instagramSettings, feedChannelId: event.target.value || null })}>
                    <option value="">Selecione um canal</option>{instagramChannels.map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}
                  </select>
                </label>
                <label className="field-label">Canal de envio (somente mensagens daqui viram publicações)
                  <select disabled={!instagramSettings.enabled || (!instagramSettings.enabled)}  value={instagramSettings.submissionChannelId || ""} onChange={event => void saveInstagramSettings({ ...instagramSettings, submissionChannelId: event.target.value || null })}>
                    <option value="">Desativado — não importar mensagens</option>{instagramChannels.map(ch => <option key={ch.id} value={ch.id}>#{ch.name}</option>)}
                  </select>
                </label>
                <div className="security-master"><span>Exigir aprovação da staff antes de publicar</span><Toggle disabled={!instagramSettings.enabled || (!instagramSettings.enabled)} checked={instagramSettings.approvalRequired}  onChange={value => void saveInstagramSettings({ ...instagramSettings, approvalRequired: value })} /></div>
                <div className="content-card" style={{ marginTop: 18, background: "#0b0b0d", border: "1px solid #25252b" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                    <span style={{ width: 38, height: 38, borderRadius: "50%", display: "grid", placeItems: "center", background: "linear-gradient(135deg,#30303a,#15151b)", fontWeight: 800 }}>G</span>
                    <div><b>Prévia do Instagram</b><small style={{ display: "block", opacity: .65 }}>Como a publicação aparece no feed do Discord</small></div>
                  </div>
                  <div style={{ border: "1px solid #393044", borderRadius: 16, overflow: "hidden", background: "linear-gradient(155deg,#17131d,#0d0d11 58%)", boxShadow: "0 18px 45px rgba(0,0,0,.28)" }}>
                    <div style={{ height: 3, background: "linear-gradient(90deg,#8b5cf6,#c084fc,#6d28d9)" }} />
                    <div style={{ display: "flex", alignItems: "center", gap: 11, padding: "15px 16px" }}><span style={{ width: 40, height: 40, borderRadius: "50%", padding: 2, background: "linear-gradient(135deg,#a855f7,#6d28d9)", display: "grid", placeItems: "center" }}><span style={{ width: 34, height: 34, borderRadius: "50%", background: "#292331", display: "grid", placeItems: "center", color: "#e9d5ff", fontWeight: 800 }}>G</span></span><div style={{ minWidth: 0, flex: 1 }}><b style={{ display: "block", color: "#f5f3ff" }}>Membro da comunidade</b><small style={{ color: "#a1a1aa" }}>@membro · agora</small></div><span style={{ color: "#c4b5fd", fontSize: 12, fontWeight: 700 }}>INSTAGRAM</span></div>
                    <div style={{ minHeight: 190, display: "grid", placeItems: "center", color: "#c4b5fd", background: "radial-gradient(circle at 50% 35%,#49305f,#21192b 48%,#111014 100%)", fontSize: 14 }}>Prévia da foto ou vídeo</div>
                    <div style={{ padding: "14px 16px 16px" }}><div style={{ display: "flex", alignItems: "center", gap: 8, color: "#e9d5ff", marginBottom: 10 }}>{[emojiSettings.like, emojiSettings.heart, "💬", emojiSettings.link].map((emoji,index)=><span key={index} style={{ padding: "7px 10px", borderRadius: 10, background: "#241d2c", border: "1px solid #44344f" }}>{emoji}</span>)}</div><b style={{ color: "#fafafa", fontSize: 13 }}>Membro da comunidade</b><p style={{ color: "#d4d4d8", margin: "5px 0 0", fontSize: 13 }}>Uma legenda de exemplo para a publicação aparecer no feed.</p><small style={{ display: "block", color: "#8b8794", marginTop: 12 }}>Instagram da comunidade · Gojo</small></div>
                  </div>
                </div>
                <h3>Emojis de interação</h3>
                <p className="card-help">Personalize os emojis usados nas ações de curtida, excluir, Instagram, coração e link. Só quem tem acesso de configuração ao Dashboard pode alterar estes emojis.</p>
                {([["like","Curtida"],["trash","Excluir"],["instagram","Instagram"],["heart","Coração"],["link","Link"]] as const).map(([key,label]) => (
                  <label className="field-label" key={key}>{label}
                    <input disabled={!instagramSettings.enabled || (!instagramSettings.enabled)} value={emojiSettings[key]} maxLength={100}  onChange={event => setEmojiSettings(current => ({ ...current, [key]: event.target.value }))} />
                  </label>
                ))}
                <button disabled={!instagramSettings.enabled || (!instagramSettings.enabled)} className="primary-btn"  onClick={() => void saveInstagramSettings(instagramSettings, emojiSettings)}>Salvar Instagram e emojis</button>
              </div>
                <div className="content-card">
                  <h3>Publicações aguardando aprovação</h3>
                  {instagramPosts.filter(post => post.status === "pending").length ? instagramPosts.filter(post => post.status === "pending").map(post => (
                    <div className="data-row" key={post.id}>
                      <span><b>{post.caption || "Publicação sem legenda"}</b><small>Autor: {post.authorId} · {new Date(post.createdAt).toLocaleString("pt-BR")}</small>{post.mediaUrl && <a href={post.mediaUrl} target="_blank" rel="noreferrer">Abrir mídia</a>}</span>
                      <button disabled={!instagramSettings.enabled || (!instagramSettings.enabled)} className="primary-btn" onClick={() => void approveInstagramPost(post.id)}>Aprovar</button>
                    </div>
                  )) : <p className="muted">Nenhuma publicação pendente.</p>}
                </div>
              </>}
            </>
          )}

          {page === "tribunal" && (
            <>
              <div className="section-heading"><div><h2>Tribunal / Proxy</h2><p>Integre servidores, encaminhe relatórios de punição e acompanhe julgamentos. Gratuito para todos os servidores.</p></div><span className="status-pill is-on">SEM VIP</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha o servidor de origem para configurar a integração." /> : <>
                <div className="content-card">
                  <div className="security-master"><div><h3>Integração com Tribunal</h3><p className="card-help">Configure o servidor de destino que receberá os relatórios enviados pela equipe.</p></div><Toggle checked={Boolean(tribunal.enabled)} onChange={value=>setTribunal((x:any)=>({...x,enabled:value}))}/></div>
                  <label className="field-label">Servidor de Tribunal / Proxy<select disabled={!tribunal.enabled} value={tribunal.destinationGuildId||""} onChange={async e=>{const id=e.target.value;setTribunal((x:any)=>({...x,destinationGuildId:id,destinationChannelId:"",judgeRoleIds:[]}));if(id&&selected){try{const result=await api<any>("/servers/"+encodeURIComponent(selected.id)+"/tribunal?destinationGuildId="+encodeURIComponent(id),token);setTribunalOptions((current:any)=>({...current,channels:result.channels||[],roles:result.roles||[]}));}catch(error){notify(error instanceof Error?error.message:"Não foi possível carregar os canais do destino.","error");}}}}><option value="">Selecione o servidor de destino</option>{(tribunalOptions.guilds||[]).map((g:any)=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
                  <label className="field-label">Canal de recebimento<select disabled={!tribunal.enabled||!tribunal.destinationGuildId} value={tribunal.destinationChannelId||""} onChange={e=>setTribunal((x:any)=>({...x,destinationChannelId:e.target.value}))}><option value="">Selecione o canal</option>{(tribunalOptions.channels||[]).filter((ch:any)=>String(ch.guildId||tribunal.destinationGuildId)===String(tribunal.destinationGuildId)).map((ch:any)=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Cargos de juízes autorizados<select multiple value={tribunal.judgeRoleIds||[]} onChange={e=>setTribunal((x:any)=>({...x,judgeRoleIds:Array.from(e.target.selectedOptions).map(o=>o.value)}))}>{(tribunalOptions.roles||[]).filter((role:any)=>role.scope==="destination").map((role:any)=><option key={role.id} value={role.id}>{role.name}</option>)}</select><small>Selecione os cargos do servidor de destino que poderão consultar e julgar os casos.</small></label>
                  <label className="field-label">Cargos de suporte autorizados<select multiple value={tribunal.staffRoleIds||[]} onChange={e=>setTribunal((x:any)=>({...x,staffRoleIds:Array.from(e.target.selectedOptions).map(o=>o.value)}))}>{(tribunalOptions.roles||[]).filter((role:any)=>role.scope==="source").map((role:any)=><option key={role.id} value={role.id}>{role.name}</option>)}</select><small>Selecione quem poderá registrar relatórios no servidor de origem.</small></label>
                  <button className="primary-btn" disabled={busy||!tribunal.enabled||!tribunal.destinationGuildId||!tribunal.destinationChannelId} onClick={async()=>{setBusy(true);try{const result=await api<any>("/servers/"+encodeURIComponent(selected.id)+"/tribunal",token,{method:"PUT",body:JSON.stringify(tribunal)});setTribunal(result.tribunal);notify("Integração do Tribunal salva.","success");}catch(error){notify(error instanceof Error?error.message:"Não foi possível salvar o Tribunal.","error");}finally{setBusy(false);}}}>Salvar integração</button>
                </div>
                <div className="content-card"><h3>Casos e relatórios</h3><input placeholder="Pesquisar por ID ou nome do usuário..." value={tribunalSearch} onChange={e=>setTribunalSearch(e.target.value)}/>{(tribunal.cases||[]).filter((item:any)=>!tribunalSearch||String(item.userId||"").includes(tribunalSearch)||String(item.userName||"").toLowerCase().includes(tribunalSearch.toLowerCase())).map((item:any)=><div className="data-row" key={item.id}><span><b>{item.userName||"Usuário"} · {item.status||"Pendente"}</b><small>ID: {item.userId} · {item.reason||"Sem motivo"} · {item.createdAt?new Date(item.createdAt).toLocaleString("pt-BR"):""}</small></span></div>)}{!(tribunal.cases||[]).length&&<p className="muted">Nenhum relatório registrado neste servidor ainda.</p>}</div>
              </>}
            </>
          )}
          {page === "punishmentDm" && (
            <>
              <div className="section-heading"><div><h2>DMs automáticas de punição</h2><p>Personalize a aparência e o botão de suporte. O Gojo preenche os dados automaticamente.</p></div><span className={punishmentDm.enabled ? "status-pill is-on" : "status-pill is-off"}>{punishmentDm.enabled ? "ATIVAS" : "DESATIVADAS"}</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar as DMs de punição." /> : <>
                <div className="content-card">
                  <div className="security-master"><div><h3>Enviar DM após punições</h3><p className="card-help">Advertência, banimento, expulsão e timeout. Os logs continuam ativos mesmo se a DM for desligada.</p></div><Toggle checked={punishmentDm.enabled} onChange={value => setPunishmentDm(current => ({ ...current, enabled: value }))} /></div>
                  <label className="field-label">Título da mensagem<input disabled={!punishmentDm.enabled || (!punishmentDm.enabled)} maxLength={256} value={punishmentDm.title}  onChange={event => setPunishmentDm(current => ({ ...current, title: event.target.value }))} /></label>
                  <label className="field-label">Imagem da DM (URL HTTPS)<input disabled={!punishmentDm.enabled || (!punishmentDm.enabled)} type="url" placeholder="https://exemplo.com/imagem.png" value={punishmentDm.imageUrl}  onChange={event => setPunishmentDm(current => ({ ...current, imageUrl: event.target.value }))} /></label>
                  {punishmentDm.imageUrl && <img src={punishmentDm.imageUrl} alt="Prévia da imagem da DM" style={{ display: "block", width: "100%", maxHeight: 260, objectFit: "contain", borderRadius: 12, background: "#111" }} /> }
                </div>
                <div className="content-card">
                  <div className="security-master"><div><h3>Botão de suporte</h3><p className="card-help">Somente o botão de suporte configurado aparece na DM.</p></div><Toggle disabled={!punishmentDm.enabled || (!punishmentDm.enabled)} checked={punishmentDm.supportEnabled}  onChange={value => setPunishmentDm(current => ({ ...current, supportEnabled: value }))} /></div>
                  <label className="field-label">Texto do botão<input disabled={!punishmentDm.enabled} maxLength={80} value={punishmentDm.supportLabel}  onChange={event => setPunishmentDm(current => ({ ...current, supportLabel: event.target.value }))} /></label>
                  <label className="field-label">Link do suporte<input disabled={!punishmentDm.enabled} type="url" placeholder="https://discord.gg/..." value={punishmentDm.supportUrl}  onChange={event => setPunishmentDm(current => ({ ...current, supportUrl: event.target.value }))} /></label>
                </div>
                <div className="content-card"><h3>Dados preenchidos automaticamente</h3><p className="card-help">Tipo de punição, servidor, motivo informado no comando, moderador, data e duração quando aplicável. Banimento aparece como permanente.</p><button className="primary-btn" disabled={!punishmentDm.enabled || (!punishmentDm.enabled || (busy || !punishmentDm.enabled))} onClick={() => void savePunishmentDm(punishmentDm)}>{busy ? "Salvando..." : "Salvar DMs de punição"}</button></div>
              </>}
            </>
          )}
          {page === "welcome" && (
            <>
              <div className="section-heading"><div><h2>Mensagens e boas-vindas</h2><p>Edite entradas, saídas e a aparência das mensagens do Gojo.</p></div></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar as mensagens." /> : <>
                <div className="content-card">
                  <div className="security-master"><div><h3>Boas-vindas</h3><p className="card-help">Mensagem automática quando alguém entrar.</p></div><Toggle checked={Boolean(welcomeConfig.enabled)} onChange={value => setWelcomeConfig((x:any) => ({...x,enabled:value}))} /></div>
                  <label className="field-label">Canal<select disabled={!welcomeConfig.enabled}  value={welcomeConfig.channelId || ""} onChange={e => setWelcomeConfig((x:any)=>({...x,channelId:e.target.value||null}))}><option value="">Selecione um canal</option>{(serverOptions?.channels||[]).filter(ch=>[0,5].includes(ch.type)).map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Formato<select disabled={!welcomeConfig.enabled}  value={welcomeConfig.format || "v2"} onChange={e=>setWelcomeConfig((x:any)=>({...x,format:e.target.value}))}><option value="normal">Mensagem normal</option><option value="embed">Embed tradicional</option><option value="v2">Discord Components V2</option></select></label>
                  <div className="security-master"><span>Título opcional</span><Toggle checked={welcomeConfig.titleEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,titleEnabled:value}))}/></div><label className="field-label">Título<input disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.titleEnabled === false))} value={welcomeConfig.title||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,title:e.target.value}))}/></label>
                  <div className="security-master"><span>Descrição opcional</span><Toggle checked={welcomeConfig.descriptionEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,descriptionEnabled:value}))}/></div><label className="field-label">Descrição<textarea disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.descriptionEnabled === false))} rows={5} value={welcomeConfig.message||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,message:e.target.value}))}/></label>
                  <div className="security-master"><span>Autor opcional</span><Toggle checked={welcomeConfig.authorEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,authorEnabled:value}))}/></div><label className="field-label">Autor<input disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.authorEnabled === false))} value={welcomeConfig.author||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,author:e.target.value}))}/></label>
                  <div className="security-master"><span>Thumbnail opcional</span><Toggle checked={welcomeConfig.thumbnailEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,thumbnailEnabled:value}))}/></div><label className="field-label">Thumbnail (URL HTTPS)<input disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.thumbnailEnabled === false))} value={welcomeConfig.thumbnail||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,thumbnail:e.target.value}))}/></label>{welcomeConfig.thumbnail && <img src={welcomeConfig.thumbnail} alt="Prévia do thumbnail de boas-vindas" loading="lazy" style={{display:"block",width:"100%",maxHeight:180,objectFit:"contain",borderRadius:10,background:"#111"}} onError={e=>{e.currentTarget.style.opacity="0.35"}} onLoad={e=>{e.currentTarget.style.opacity="1"}}/>}
                  <div className="security-master"><span>Imagem principal opcional</span><Toggle checked={welcomeConfig.imageEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,imageEnabled:value}))}/></div><label className="field-label">Imagem principal (URL HTTPS)<input disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.imageEnabled === false))} value={welcomeConfig.image||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,image:e.target.value}))}/></label>{welcomeConfig.image && <img src={welcomeConfig.image} alt="Prévia da imagem de boas-vindas" loading="lazy" style={{display:"block",width:"100%",maxHeight:260,objectFit:"contain",borderRadius:10,background:"#111"}} onError={e=>{e.currentTarget.style.opacity="0.35"}} onLoad={e=>{e.currentTarget.style.opacity="1"}}/>}
                  <div className="security-master"><span>Rodapé opcional</span><Toggle checked={welcomeConfig.footerEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,footerEnabled:value}))}/></div><label className="field-label">Rodapé<input disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (welcomeConfig.footerEnabled === false))} value={welcomeConfig.footer||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,footer:e.target.value}))}/></label>
                  <label className="field-label">Apagar automaticamente<select disabled={!welcomeConfig.enabled}  value={String(welcomeConfig.deleteAfterSeconds||0)} onChange={e=>setWelcomeConfig((x:any)=>({...x,deleteAfterSeconds:Number(e.target.value)}))}><option value="0">Nunca</option><option value="60">1 minuto</option><option value="300">5 minutos</option><option value="900">15 minutos</option><option value="3600">1 hora</option><option value="86400">24 horas</option></select></label>
                  <p className="card-help">Variáveis: {"{user}"}, {"{username}"}, {"{server}"}, {"{memberCount}"}, {"{userId}"}.</p>
                  <button className="primary-btn" disabled={!welcomeConfig.enabled || (!welcomeConfig.enabled || (busy))} onClick={()=>void saveWelcomeConfig(welcomeConfig)}>Salvar boas-vindas</button>
                </div>
                <div className="content-card">
                  <div className="security-master"><div><h3>Mensagem de saída</h3><p className="card-help">Mensagem automática quando alguém sair.</p></div><Toggle checked={Boolean(welcomeConfig.goodbyeEnabled)} onChange={value=>setWelcomeConfig((x:any)=>({...x,goodbyeEnabled:value}))}/></div>
                  <label className="field-label">Canal<select disabled={!welcomeConfig.goodbyeEnabled}  value={welcomeConfig.goodbyeChannelId||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeChannelId:e.target.value||null}))}><option value="">Selecione um canal</option>{(serverOptions?.channels||[]).filter(ch=>[0,5].includes(ch.type)).map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Formato<select disabled={!welcomeConfig.goodbyeEnabled}  value={welcomeConfig.goodbyeFormat||"v2"} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeFormat:e.target.value}))}><option value="normal">Mensagem normal</option><option value="embed">Embed tradicional</option><option value="v2">Discord Components V2</option></select></label>
                  <div className="security-master"><span>Título opcional</span><Toggle checked={welcomeConfig.goodbyeTitleEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,goodbyeTitleEnabled:value}))}/></div><label className="field-label">Título<input disabled={!welcomeConfig.goodbyeEnabled || (!welcomeConfig.enabled || (welcomeConfig.goodbyeTitleEnabled === false))} value={welcomeConfig.goodbyeTitle||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeTitle:e.target.value}))}/></label>
                  <div className="security-master"><span>Descrição opcional</span><Toggle checked={welcomeConfig.goodbyeDescriptionEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,goodbyeDescriptionEnabled:value}))}/></div><label className="field-label">Descrição<textarea disabled={!welcomeConfig.goodbyeEnabled || (!welcomeConfig.enabled || (welcomeConfig.goodbyeDescriptionEnabled === false))} rows={4} value={welcomeConfig.goodbyeMessage||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeMessage:e.target.value}))}/></label>
                  <div className="security-master"><span>Thumbnail opcional</span><Toggle checked={welcomeConfig.goodbyeThumbnailEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,goodbyeThumbnailEnabled:value}))}/></div><label className="field-label">Thumbnail (URL HTTPS)<input disabled={!welcomeConfig.goodbyeEnabled || (!welcomeConfig.enabled || (welcomeConfig.goodbyeThumbnailEnabled === false))} value={welcomeConfig.goodbyeThumbnail||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeThumbnail:e.target.value}))}/></label>{welcomeConfig.goodbyeThumbnail && <img src={welcomeConfig.goodbyeThumbnail} alt="Prévia do thumbnail de despedida" loading="lazy" style={{display:"block",width:"100%",maxHeight:180,objectFit:"contain",borderRadius:10,background:"#111"}} onError={e=>{e.currentTarget.style.opacity="0.35"}} onLoad={e=>{e.currentTarget.style.opacity="1"}}/>}
                  <div className="security-master"><span>Imagem principal opcional</span><Toggle checked={welcomeConfig.goodbyeImageEnabled !== false}  onChange={value=>setWelcomeConfig((x:any)=>({...x,goodbyeImageEnabled:value}))}/></div><label className="field-label">Imagem principal (URL HTTPS)<input disabled={!welcomeConfig.goodbyeEnabled || (!welcomeConfig.enabled || (welcomeConfig.goodbyeImageEnabled === false))} value={welcomeConfig.goodbyeImage||""} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeImage:e.target.value}))}/></label>{welcomeConfig.goodbyeImage && <img src={welcomeConfig.goodbyeImage} alt="Prévia da imagem de despedida" loading="lazy" style={{display:"block",width:"100%",maxHeight:260,objectFit:"contain",borderRadius:10,background:"#111"}} onError={e=>{e.currentTarget.style.opacity="0.35"}} onLoad={e=>{e.currentTarget.style.opacity="1"}}/>}
                  <label className="field-label">Apagar automaticamente<select disabled={!welcomeConfig.goodbyeEnabled}  value={String(welcomeConfig.goodbyeDeleteAfterSeconds||0)} onChange={e=>setWelcomeConfig((x:any)=>({...x,goodbyeDeleteAfterSeconds:Number(e.target.value)}))}><option value="0">Nunca</option><option value="60">1 minuto</option><option value="300">5 minutos</option><option value="900">15 minutos</option><option value="3600">1 hora</option><option value="86400">24 horas</option></select></label>
                  <button className="primary-btn" disabled={!welcomeConfig.goodbyeEnabled || (!welcomeConfig.enabled || (busy))} onClick={()=>void saveWelcomeConfig(welcomeConfig)}>Salvar mensagens</button>
                </div>
              </>}
            </>
          )}

          {page === "antiBan" && (
            <>
              <div className="section-heading"><div><h2>Moderação e Proteção</h2><p>Configure a proteção de membros e os cargos autorizados a aplicar banimentos.</p></div><span className={antiBanSettings.enabled ? "status-pill is-on" : "status-pill is-off"}>{antiBanSettings.enabled ? "ATIVA" : "DESATIVADA"}</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar a proteção." /> : <div className="content-card">
                <div className="security-master"><div><h3>Ativar proteção de cargo</h3><p className="card-help">Membros com o cargo protegido não podem ser banidos por pessoas sem o cargo autorizado. O dono do servidor mantém o controle total.</p></div><Toggle checked={antiBanSettings.enabled} onChange={value => void saveAntiBan({ ...antiBanSettings, enabled: value })} /></div>
                <label className="field-label">Cargo protegido
                  <select disabled={!antiBanSettings.enabled || (!antiBanSettings.enabled)}  value={antiBanSettings.protectedRoleId || ""} onChange={event => setAntiBanSettings(current => ({ ...current, protectedRoleId: event.target.value || null }))}>
                    <option value="">Selecione o cargo protegido</option>{antiBanRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                </label>
                <label className="field-label">Único cargo autorizado a banir quem tem o cargo protegido
                  <select disabled={!antiBanSettings.enabled || (!antiBanSettings.enabled)}  value={antiBanSettings.authorizedRoleId || ""} onChange={event => setAntiBanSettings(current => ({ ...current, authorizedRoleId: event.target.value || null }))}>
                    <option value="">Selecione o cargo autorizado</option>{antiBanRoles.map(role => <option key={role.id} value={role.id}>{role.name}</option>)}
                  </select>
                </label>
                <p className="card-help">O dono do servidor continua com controle total. O Gojo precisa ter Gerenciar Cargos e ficar acima do cargo protegido.</p>
                <button className="primary-btn" disabled={!antiBanSettings.enabled || (!antiBanSettings.enabled || (busy))} onClick={() => void saveAntiBan(antiBanSettings)}>Salvar proteção</button>
              </div>}
            </>
          )}

          {page === "automation" && (
            <>
              <div className="section-heading">
                <div><h2>Logs automáticos</h2><p>Crie a estrutura uma vez e controle cada tipo de registro.</p></div>
                <span className={logsConfig?.enabled ? "status-pill is-on" : "status-pill is-off"}>{logsConfig?.enabled ? "ATIVO" : "DESATIVADO"}</span>
              </div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar os módulos automáticos." /> : (
                <>
                  <div className="content-card">
                    <h3>Configuração automática</h3>
                    <p className="card-help">A criação acontece somente neste servidor, após você clicar. No modo Fórum, o Gojo cria um fórum central e mantém uma única postagem por categoria (8 no total), atualizando essas postagens em vez de abrir uma nova a cada evento.</p>
                    <label className="field-label">Formato dos canais criados
                      <select value={logsConfig?.channelMode || "normal"} disabled={busy || Boolean(logsConfig?.categoryId)} onChange={event => setLogsConfig(current => current ? { ...current, channelMode: event.target.value as "normal" | "forum" } : { enabled: false, categoryId: null, channelMode: event.target.value as "normal" | "forum", channels: {}, enabledTypes: {}, accessRoleIds: [], ignoredChannels: [], retentionDays: 30 })}>
                        <option value="normal">Canal normal (texto)</option>
                        <option value="forum">Fórum (uma postagem fixa por categoria)</option>
                      </select>
                      <small>Escolha o formato antes de criar. Depois que a estrutura existir, o formato fica bloqueado para evitar recriações acidentais.</small>
                    </label>
                    <button className="primary-btn" disabled={busy || Boolean(logsConfig?.categoryId)} onClick={() => void setupLogs()}>{busy ? "Configurando..." : logsConfig?.categoryId ? "Recriar / sincronizar canais" : "Criar central completa de logs"}</button>
                    {logsConfig?.categoryId && <small>Estrutura existente. Para evitar duplicações, a criação não pode ser executada novamente por este botão. Você pode ajustar os canais e os tipos de registro abaixo.</small>}
                  </div>
                  {logsConfig?.categoryId && (
                    <div className="content-card">
                      <div className="security-master"><div><h3>Sistema de logs</h3><p className="card-help">Desative a central inteira ou controle cada categoria separadamente. Os canais não são apagados ao desligar.</p></div><Toggle checked={logsConfig.enabled} onChange={value => void saveLogs({ ...logsConfig, enabled: value })} /></div>
                      <div className="security-fields">
                        {([["messages","Mensagens"],["members","Membros"],["moderation","Moderação"],["server","Servidor"],["voice","Voz"],["security","Segurança"],["economy","Economia"],["tickets","Tickets"]] as const).map(([key,label]) => (
                          <div className="security-master" key={key}><span>{label}</span><Toggle  checked={logsConfig.enabledTypes?.[key] !== false}  onChange={value => void saveLogs({ ...logsConfig, enabledTypes: { ...logsConfig.enabledTypes, [key]: value } })} /></div>
                        ))}

                        {([["messages","Canal de mensagens"],["members","Canal de membros"],["moderation","Canal de moderação"],["server","Canal do servidor"],["voice","Canal de voz"],["security","Canal de segurança"],["economy","Canal de economia"],["tickets","Canal de tickets"]] as const).map(([key,label]) => (
                          <label className="field-label" key={key}>{label}
                            <select disabled={!logsConfig?.enabled || (!logsConfig?.enabled || (logsConfig.enabledTypes?.[key] === false))} value={logsConfig.channels?.[key] || ""} onChange={event => void saveLogs({ ...logsConfig, channels: { ...logsConfig.channels, [key]: event.target.value || null } })}>
                              <option value="">Sem canal definido</option>{automationChannels.map(channel => <option key={channel.id} value={channel.id}>{channel.isForum ? "Fórum · " : "#"}{channel.name}</option>)}
                            </select>
                          </label>
                        ))}
                        <label className="field-label">Cargos que podem visualizar os logs
                          <select  multiple  value={logsConfig.accessRoleIds || []} onChange={event => void saveLogs({ ...logsConfig, accessRoleIds: Array.from(event.target.selectedOptions, option => option.value) })}>
                            {automationRoles.map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}
                          </select>
                        </label>
                        <label className="field-label">Canais ignorados pela central de logs
                          <select  multiple  value={logsConfig.ignoredChannels || []} onChange={event => void saveLogs({ ...logsConfig, ignoredChannels: Array.from(event.target.selectedOptions, option => option.value) })}>
                            {automationChannels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                          </select>
                          <small>Eventos originados nos canais selecionados não serão publicados na central de logs.</small>
                        </label>
                        <label className="field-label">Retenção do histórico
                          <select   value={logsConfig.retentionDays || 30} onChange={event => void saveLogs({ ...logsConfig, retentionDays: Number(event.target.value) })}>
                            <option value={7}>7 dias</option><option value={30}>30 dias</option><option value={90}>90 dias</option><option value={180}>180 dias</option><option value={365}>365 dias</option>
                          </select>
                        </label>
                      </div>
                    </div>
                  )}
                  <div className="section-heading"><div><h2>Username Sniper</h2><p>Monitora alterações de username nos servidores em que o módulo está ativado e publica cada mudança com ideias de nomes alternativos. As sugestões não confirmam disponibilidade.</p></div><span className="plan-pill">{sniperAvailable ? "VIP" : "BLOQUEADO"}</span></div>
                  <div className="content-card">
                    <div className="security-master"><div><h3>Monitoramento automático de usernames</h3><p className="card-help">{sniperAvailable ? "Ao ativar, o Gojo cria o fórum automaticamente. O Gojo observa mudanças nos servidores onde este módulo está ativado e publica o nome anterior, o novo nome e sugestões de variações. As sugestões não verificam disponibilidade nem reivindicam nomes." : "Este recurso exige VIP ativo neste servidor."}</p></div><Toggle checked={sniperConfig.enabled} disabled={!logsConfig?.enabled || (!sniperAvailable || busy)} onChange={value => void toggleSniper(value)} /></div>
                    {sniperConfig.forumId && <small>Fórum criado: <code>{sniperConfig.forumId}</code></small>}
                  </div>
                </>
              )}
            </>
          )}

          {page === "identity" && (
            <>
              <div className="section-heading"><div><h2>Personalização do Gojo</h2><p>Configurações individuais de {selected?.name || "cada servidor"}.</p></div><span className="plan-pill">{(serverData?.plan?.id || "free").toUpperCase()}</span></div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para personalizar o Gojo." /> : <>
                <div className="content-card"><h3>Avatar do Gojo</h3><p className="card-help">Altera a foto do perfil do Gojo somente neste servidor. O Discord mantém uma identidade de membro separada em cada servidor.</p><Toggle checked={identityConfig.enabled.avatar} disabled={!identityCapabilities.avatar} onChange={value => setIdentityConfig(current => ({ ...current, enabled: { ...current.enabled, avatar: value } }))} /><label className="field-label">URL da foto<input value={identityConfig.avatarUrl} disabled={!identityCapabilities.avatar || !identityConfig.enabled.avatar} onChange={event => setIdentityConfig(current => ({ ...current, avatarUrl: event.target.value }))} placeholder="https://..." /></label>{!identityCapabilities.avatar && <small>Disponível com VIP ativo.</small>}</div>
                <div className="content-card"><h3>Banner do perfil</h3><p className="card-help">Altera o banner do perfil do Gojo somente neste servidor.</p><Toggle checked={identityConfig.enabled.banner} disabled={!identityCapabilities.banner} onChange={value => setIdentityConfig(current => ({ ...current, enabled: { ...current.enabled, banner: value } }))} /><label className="field-label">URL do banner<input value={identityConfig.bannerUrl} disabled={!identityCapabilities.banner || !identityConfig.enabled.banner} onChange={event => setIdentityConfig(current => ({ ...current, bannerUrl: event.target.value }))} placeholder="https://..." /></label>{!identityCapabilities.banner && <small>Disponível com VIP ativo.</small>}</div>
                <div className="content-card"><h3>Nome exibido</h3><p className="card-help">Altera o apelido/nome exibido do Gojo somente neste servidor.</p><Toggle checked={identityConfig.enabled.name} disabled={!identityCapabilities.name} onChange={value => setIdentityConfig(current => ({ ...current, enabled: { ...current.enabled, name: value } }))} /><label className="field-label">Nome personalizado<input value={identityConfig.name} maxLength={32} disabled={!identityCapabilities.name || !identityConfig.enabled.name} onChange={event => setIdentityConfig(current => ({ ...current, name: event.target.value }))} placeholder="Nome do Gojo" /></label>{!identityCapabilities.name && <small>Disponível com VIP ativo.</small>}</div>
                <div className="content-card"><h3>Bio do perfil</h3><p className="card-help">Altera a bio do perfil do Gojo somente neste servidor.</p><Toggle checked={identityConfig.enabled.bio} disabled={!identityCapabilities.bio} onChange={value => setIdentityConfig(current => ({ ...current, enabled: { ...current.enabled, bio: value } }))} /><label className="field-label">Descrição<input value={identityConfig.bio} maxLength={190} disabled={!identityCapabilities.bio || !identityConfig.enabled.bio} onChange={event => setIdentityConfig(current => ({ ...current, bio: event.target.value }))} placeholder="Descrição personalizada" /></label>{!identityCapabilities.bio && <small>Disponível com VIP ativo.</small>}</div>
                {JSON.stringify(identityConfig) !== savedIdentitySnapshot && <div className="security-savebar"><span>Salvo separadamente por servidor.</span><button className="primary-btn" onClick={() => void saveIdentity()} disabled={busy}><Check size={16} /> {busy ? "Salvando..." : "Salvar personalização"}</button></div>}
              </>}
            </>
          )}

          {page === "reports" && <ReportsPage serverId={selected?.id || null} token={token} notify={notify} />}

          {page === "verification" && (
            <>
              <div className="section-heading"><div><h2>Verificação do servidor</h2><p>Configure o painel, os canais, o cargo entregue e a equipe que analisa as solicitações.</p></div>{selected && <button type="button" className="secondary-btn" disabled={busy} onClick={async () => { try { const result = await api<{ verification?: any; channels?: Array<{id:string;name:string}>; roles?: Array<{id:string;name:string}> }>("/servers/" + encodeURIComponent(selected.id) + "/verification", token); setVerificationConfig((current:any) => ({...current, ...(result.verification || {})})); setVerificationOptions({channels:result.channels||[],roles:result.roles||[]}); notify("Lista atualizada: " + (result.channels?.length || 0) + " canais e " + (result.roles?.length || 0) + " cargos.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível atualizar canais e cargos.", "error"); } }}><RefreshCw size={16}/> Atualizar canais e cargos</button>}</div>
              {!selected ? <Empty title="Selecione um servidor" detail="Escolha um servidor para configurar a verificação." /> : <>
                <div className="content-card"><div className="security-master"><div><h3>Sistema de verificação</h3><p className="card-help">{verificationConfig.mode === "approval" ? "O membro envia uma solicitação e a equipe aprova ou recusa." : "O Gojo envia um código por DM e entrega o cargo automaticamente após a confirmação."}</p></div><Toggle checked={Boolean(verificationConfig.enabled)} disabled={busy} onChange={value=>void saveVerificationConfig({...verificationConfig,enabled:value})}/></div><div className="form-grid"><div><b>{verificationOptions.channels.length}</b><small className="card-help">canais de texto disponíveis</small></div><div><b>{verificationOptions.roles.length}</b><small className="card-help">cargos disponíveis</small></div></div>
                  <label className="field-label">Método de verificação<select disabled={!verificationConfig.enabled || busy} value={verificationConfig.mode || "code"} onChange={e=>void saveVerificationConfig({...verificationConfig,mode:e.target.value})}><option value="code">Código enviado por DM (automático)</option><option value="approval">Solicitação analisada pela equipe (manual)</option></select></label>
                  <p className="card-help">{verificationConfig.mode === "approval" ? "A equipe recebe uma solicitação com botões para aprovar ou recusar." : "O membro recebe um código de 6 dígitos por DM. Ao informar o código correto, o Gojo entrega o cargo automaticamente."}</p>
                  <label className="field-label">Formato do painel<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.format||"v2"} onChange={e=>void saveVerificationConfig({...verificationConfig,format:e.target.value})}><option value="embed">Embed tradicional</option><option value="v2">Discord Components V2</option></select></label>
                  <label className="field-label">Canal do painel<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.channelId||""} onChange={e=>void saveVerificationConfig({...verificationConfig,channelId:e.target.value||null})}><option value="">Selecione o canal</option>{verificationOptions.channels.map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Cargo entregue somente após aprovação<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.verifiedRoleId||""} onChange={e=>void saveVerificationConfig({...verificationConfig,verifiedRoleId:e.target.value||null})}><option value="">Selecione o cargo</option>{verificationOptions.roles.map(role=><option key={role.id} value={role.id}>@{role.name}</option>)}</select></label>
                </div>
                <div className="content-card"><h3>Logs da verificação</h3>
                  <label className="field-label">Solicitações pendentes<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.pendingLogChannelId||""} onChange={e=>void saveVerificationConfig({...verificationConfig,pendingLogChannelId:e.target.value||null})}><option value="">Não publicar fila</option>{verificationOptions.channels.map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Verificações aceitas<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.acceptedLogChannelId||verificationConfig.logChannelId||""} onChange={e=>void saveVerificationConfig({...verificationConfig,acceptedLogChannelId:e.target.value||null,logChannelId:null})}><option value="">Não registrar</option>{verificationOptions.channels.map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <label className="field-label">Verificações recusadas<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} value={verificationConfig.rejectedLogChannelId||""} onChange={e=>void saveVerificationConfig({...verificationConfig,rejectedLogChannelId:e.target.value||null})}><option value="">Não registrar</option>{verificationOptions.channels.map(ch=><option key={ch.id} value={ch.id}>#{ch.name}</option>)}</select></label>
                  <div className="field-label">Cargos autorizados a analisar <small>Marque todos os cargos que podem aprovar ou recusar solicitações.</small><div className="verification-role-list">{verificationOptions.roles.map(role=><label className="verification-role-option" key={role.id}><input type="checkbox" disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} checked={(verificationConfig.reviewRoleIds||[]).includes(role.id)} onChange={e=>void saveVerificationConfig({...verificationConfig,reviewRoleIds:e.target.checked?Array.from(new Set([...(verificationConfig.reviewRoleIds||[]),role.id])):(verificationConfig.reviewRoleIds||[]).filter((id:string)=>id!==role.id)})}/><span>@{role.name}</span></label>)}</div>{verificationOptions.roles.length===0&&<small>Nenhum cargo disponível. Atualize a lista ou confira as permissões do Gojo.</small>}</div>
                  <p className="card-help">Administradores e membros com Gerenciar Servidor também podem analisar solicitações.</p>
                </div>
                <div className="content-card"><h3>Ação quando a equipe recusar</h3>
                  <label className="field-label">Ação<select disabled={!verificationConfig.enabled || (!verificationConfig.enabled)} value={verificationConfig.rejectAction||"none"} onChange={e=>setVerificationConfig((x:any)=>({...x,rejectAction:e.target.value}))}><option value="none">Somente recusar, sem cargo</option><option value="kick">Expulsar do servidor (Kick)</option><option value="ban">Banir do servidor (Ban)</option></select></label>
                  <label className="field-label">Motivo da recusa<input disabled={!verificationConfig.enabled || (!verificationConfig.enabled)} value={verificationConfig.rejectReason||""} maxLength={500} onChange={e=>setVerificationConfig((x:any)=>({...x,rejectReason:e.target.value}))}/></label>
                </div>
                <div className="content-card"><h3>Aparência do painel e botão</h3>
                  <label className="field-label">Título<input disabled={!verificationConfig.enabled || (!verificationConfig.enabled)} value={verificationConfig.title||""} maxLength={100} onChange={e=>setVerificationConfig((x:any)=>({...x,title:e.target.value}))}/></label>
                  <label className="field-label">Descrição<textarea disabled={!verificationConfig.enabled || (!verificationConfig.enabled)} value={verificationConfig.description||""} maxLength={2000} onChange={e=>setVerificationConfig((x:any)=>({...x,description:e.target.value}))}/></label>
                  <label className="field-label">Imagem HTTPS (opcional)<input disabled={!verificationConfig.enabled || (!verificationConfig.enabled)} value={verificationConfig.image||""} placeholder="https://..." onChange={e=>setVerificationConfig((x:any)=>({...x,image:e.target.value}))}/></label>
                  <label className="field-label">Nome do botão<input disabled={!verificationConfig.enabled} value={verificationConfig.buttonLabel||"Iniciar verificação"} maxLength={80} onChange={e=>setVerificationConfig((x:any)=>({...x,buttonLabel:e.target.value}))}/></label>
                  <label className="field-label">Emoji do botão<input disabled={!verificationConfig.enabled} value={verificationConfig.buttonEmoji||""} maxLength={100} placeholder="Emoji Unicode ou emoji personalizado do servidor" onChange={e=>setVerificationConfig((x:any)=>({...x,buttonEmoji:e.target.value}))}/></label>
                  <label className="field-label">Cor do botão<select disabled={!verificationConfig.enabled} value={verificationConfig.buttonStyle||"primary"} onChange={e=>setVerificationConfig((x:any)=>({...x,buttonStyle:e.target.value}))}><option value="primary">Azul</option><option value="secondary">Cinza</option><option value="success">Verde</option><option value="danger">Vermelho</option></select></label>
                  <label className="field-label">Mensagem após aprovação<input disabled={!verificationConfig.enabled} value={verificationConfig.successMessage||""} maxLength={500} onChange={e=>setVerificationConfig((x:any)=>({...x,successMessage:e.target.value}))}/></label>
                  <div className="security-savebar"><span>Configurações salvas no servidor pelo Gojo.</span><button className="primary-btn" disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy))} onClick={()=>void saveVerificationConfig(verificationConfig)}><Check size={16}/>{busy?"Salvando...":"Salvar configuração"}</button></div>
                </div>
                <div className="content-card"><h3>Publicar painel</h3><p className="card-help">O Gojo enviará o painel com o botão de iniciar verificação para o canal selecionado. Publicar exige canal e cargo configurados.</p><button className="primary-btn" disabled={!verificationConfig.enabled || (!verificationConfig.enabled || (busy||!verificationConfig.channelId||!verificationConfig.verifiedRoleId))} onClick={()=>void publishVerificationPanel()}>{busy?"Publicando...":"Publicar painel no Discord"}</button></div>
              </>}
            </>
          )}

          {page === "tickets" && (
            <div className="ticket-page">
              <div className="section-heading"><div><h2>Sistema de Tickets</h2><p>Escolha criar tickets em canais privados ou tópicos privados. O nome sempre identifica quem abriu.</p></div></div>              <div className="content-card">
                <div className="security-master">
                  <div>
                    <h3>Gerenciamento geral</h3>
                    <p className="card-help">Tickets abertos: <strong>{Object.values(ticketSettings.records || {}).filter(record => ["open", "creating"].includes(String(record.status || "").toLowerCase())).length}</strong>. Use esta ação para encerrar todos os atendimentos de uma vez.</p>
                  </div>
                  <button type="button" className="danger-btn" disabled={!ticketSettings.enabled || busy || !Object.values(ticketSettings.records || {}).some(record => ["open", "creating"].includes(String(record.status || "").toLowerCase()))} onClick={() => void closeAllTickets()}>{busy ? "Processando..." : "Fechar todos os tickets"}</button>
                </div>
              </div>
              <div className="content-card">
                <div className="security-master"><div><h3>Sistema ativado</h3><p className="card-help">Permite que os painéis publicados criem novos atendimentos.</p></div><Toggle checked={ticketSettings.enabled} onChange={value => setTicketSettings(current => ({ ...current, enabled: value }))}/></div>
              </div>
              <div className="content-card">
                <h3>Onde criar os tickets</h3>
                <label className="field-label">Formato de criação
                  <select disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketSettings.creationMode} onChange={event => setTicketSettings(current => ({ ...current, creationMode: event.target.value as "channel" | "thread" }))}>
                    <option value="channel">Canal privado</option><option value="thread">Tópico privado</option>
                  </select>
                </label>
                {ticketSettings.creationMode === "channel" ? (
                  <label className="field-label">Categoria para os canais
                    <select disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketSettings.categoryId || ""} onChange={event => setTicketSettings(current => ({ ...current, categoryId: event.target.value || null }))}>
                      <option value="">Sem categoria</option>{ticketOptions.categories.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </label>
                ) : (
                  <label className="field-label">Canal onde os tópicos privados serão criados
                    <select disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketSettings.parentChannelId || ""} onChange={event => setTicketSettings(current => ({ ...current, parentChannelId: event.target.value || null }))}>
                      <option value="">Selecione um canal de texto</option>{ticketOptions.channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}
                    </select>
                  </label>
                )}
                <p className="card-help">No modo tópico, o Gojo adiciona o autor e a equipe de suporte ao tópico privado. O bot precisa de Gerenciar Tópicos e permissões de acesso.</p>
              </div>

              <div className="content-card">
                <h3>Montar painel de atendimento</h3>
                <p className="card-help">Edite o título, a descrição, o texto do menu e cada opção. Depois salve e publique no canal escolhido.</p>
                <label className="field-label">ID do painel
                  <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketPanelId} maxLength={30} onChange={event => { setTicketPanelId(event.target.value.replace(/[^a-zA-Z0-9_-]/g, "")); setTicketPanelExists(Boolean((ticketSettings as any).panels?.[event.target.value])); }} />
                </label>
                <label className="field-label">Nome interno
                  <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketPanel.name} maxLength={80} onChange={event => setTicketPanel(current => ({ ...current, name: event.target.value }))} />
                </label>
                <label className="field-label">Título exibido
                  <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketPanel.title} maxLength={256} onChange={event => setTicketPanel(current => ({ ...current, title: event.target.value }))} />
                </label>
                <label className="field-label">Descrição do painel
                  <textarea disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} rows={4} value={ticketPanel.description} maxLength={4000} onChange={event => setTicketPanel(current => ({ ...current, description: event.target.value }))} />
                </label>
                <label className="field-label">Imagem do painel (URL HTTPS)
                  <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} type="url" value={ticketPanel.image || ""} placeholder="https://exemplo.com/imagem.png" onChange={event => setTicketPanel(current => ({ ...current, image: event.target.value.trim() || null }))} />
                </label>
                {ticketPanel.image && (
                  <div className="content-card">
                    <div className="security-master">
                      <div><h4>Prévia da imagem</h4><p className="card-help">Esta imagem será exibida no painel publicado no Discord.</p></div>
                      <button disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} type="button" className="ghost-btn" onClick={() => setTicketPanel(current => ({ ...current, image: null }))}>Remover imagem</button>
                    </div>
                    <img src={ticketPanel.image} alt="Prévia da imagem do painel de tickets" style={{ display: "block", width: "100%", maxHeight: 320, objectFit: "contain", borderRadius: 12, background: "#111" }} onError={event => { event.currentTarget.style.opacity = "0.35"; }} onLoad={event => { event.currentTarget.style.opacity = "1"; }} />
                  </div>
                )}
                <div className="content-card">
                  <div className="button-row">
                    <div><h3>Botões normais</h3><p className="card-help">Adicione botões clicáveis abaixo do painel. Cada botão abre um ticket com o assunto configurado.</p></div>
                    <button type="button" className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (ticketPanel.buttons.length >= 25))} onClick={() => setTicketPanel(current => ({ ...current, buttons: [...current.buttons, { id: "botao_" + Date.now(), label: "Novo atendimento", value: "assunto_" + Date.now(), emoji: "🎫", style: "primary" }] }))}>+ Adicionar botão</button>
                  </div>
                  {ticketPanel.buttons.length === 0 ? <p className="card-help">Nenhum botão normal adicionado.</p> : ticketPanel.buttons.map((button, buttonIndex) => <div className="content-card" key={button.id}>
                    <div className="button-row"><strong>Botão {buttonIndex + 1}</strong><button disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} type="button" className="ghost-btn" onClick={() => setTicketPanel(current => ({ ...current, buttons: current.buttons.filter(item => item.id !== button.id) }))}>Remover botão</button></div>
                    <label className="field-label">Texto do botão<input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={button.label} maxLength={80} onChange={event => setTicketPanel(current => ({ ...current, buttons: current.buttons.map(item => item.id === button.id ? { ...item, label: event.target.value } : item) }))} /></label>
                    <label className="field-label">Assunto que abrirá<input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={button.value} maxLength={100} onChange={event => setTicketPanel(current => ({ ...current, buttons: current.buttons.map(item => item.id === button.id ? { ...item, value: event.target.value } : item) }))} /></label>
                    <label className="field-label">Emoji<input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={button.emoji} maxLength={100} onChange={event => setTicketPanel(current => ({ ...current, buttons: current.buttons.map(item => item.id === button.id ? { ...item, emoji: event.target.value } : item) }))} placeholder="🎫 ou emoji personalizado" /></label>
                    <label className="field-label">Estilo do botão<select disabled={!ticketSettings.enabled} value={button.style} onChange={event => setTicketPanel(current => ({ ...current, buttons: current.buttons.map(item => item.id === button.id ? { ...item, style: event.target.value as typeof item.style } : item) }))}><option value="primary">Azul</option><option value="secondary">Cinza</option><option value="success">Verde</option><option value="danger">Vermelho</option></select></label>
                  </div>)}
                </div>
                <div className="button-row">
                  <button type="button" className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (ticketPanel.menus.length >= 5))} onClick={() => setTicketPanel(current => ({ ...current, menus: [...current.menus, { id: "menu_" + Date.now(), placeholder: "Selecione uma opção", options: [{ label: "Novo atendimento", description: "Abrir um atendimento.", value: "opcao_" + Date.now(), emoji: "🎫" }] }] }))}>+ Adicionar select menu</button>
                </div>
                {ticketPanel.menus.map((menu, menuIndex) => <div className="content-card" key={menu.id}>
                  <div className="button-row">
                    <strong>Select menu {menuIndex + 1}</strong>
                    <button disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} type="button" className="ghost-btn" onClick={() => setTicketPanel(current => ({ ...current, menus: current.menus.filter((_, index) => index !== menuIndex) }))}>Remover select menu</button>
                  </div>
                  <label className="field-label">Texto do seletor
                    <input disabled={!ticketSettings.enabled} value={menu.placeholder} maxLength={150} onChange={event => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, placeholder: event.target.value } : item) }))} />
                  </label>
                  <div className="button-row">
                    <button type="button" className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (menu.options.length >= 25))} onClick={() => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, options: [...item.options, { label: "Nova opção", description: "Descreva este atendimento.", value: `opcao_${Date.now()}`, emoji: "🎫" }] } : item) }))}>Adicionar opção</button>
                  </div>
                  {menu.options.map((option, optionIndex) => <div className="content-card" key={option.value}>
                    <div className="button-row">
                      <h4>Opção {optionIndex + 1}</h4>
                      <button type="button" className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (menu.options.length <= 1))} onClick={() => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, options: item.options.filter((_, oi) => oi !== optionIndex) } : item) }))}>Remover opção</button>
                    </div>
                    <label className="field-label">Nome do botão/opção
                      <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={option.label} maxLength={100} onChange={event => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, options: item.options.map((opt, oi) => oi === optionIndex ? { ...opt, label: event.target.value } : opt) } : item) }))} />
                    </label>
                    <label className="field-label">Descrição da opção
                      <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={option.description} maxLength={100} onChange={event => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, options: item.options.map((opt, oi) => oi === optionIndex ? { ...opt, description: event.target.value } : opt) } : item) }))} />
                    </label>
                    <label className="field-label">Emoji (normal ou emoji personalizado do servidor)
                      <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={option.emoji} maxLength={100} onChange={event => setTicketPanel(current => ({ ...current, menus: current.menus.map((item, index) => index === menuIndex ? { ...item, options: item.options.map((opt, oi) => oi === optionIndex ? { ...opt, emoji: event.target.value } : opt) } : item) }))} />
                    </label>
                  </div>)}
                </div>)}
                <label className="field-label">Canal onde o painel será publicado
                  <select disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketPanel.channelId || ""} onChange={event => setTicketPanel(current => ({ ...current, channelId: event.target.value || null }))}>
                    <option value="">Selecione um canal</option>{ticketOptions.channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}
                  </select>
                </label>
                <div className="button-row">
                  <button className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (busy))} onClick={() => void saveTicketPanel()}>Salvar painel</button>
                  <button className="ghost-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (busy || !ticketPanelExists))} onClick={() => void deleteTicketPanel()}>Excluir painel</button>
                  <button className="primary-btn" disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (busy || !ticketSettings.enabled || !ticketPanel.channelId))} onClick={() => void publishTicketPanel()}>{busy ? "Enviando..." : "Enviar painel no canal"}</button>
                </div>
              </div>
              <div className="content-card">
                <h3>Controles dentro do ticket</h3>
                <p className="card-help">Escolha como a equipe vai gerenciar cada atendimento e personalize os emojis dos botões e do select menu.</p>
                <label className="field-label">Modelo de gerenciamento
                  <select disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketSettings.managementMode || "buttons"} onChange={event => setTicketSettings(current => ({ ...current, managementMode: event.target.value as "buttons" | "select" }))}>
                    <option value="buttons">Botões individuais</option>
                    <option value="select">Menu de seleção</option>
                  </select>
                </label>
                <div className="content-card">
                  <h4>Ações disponíveis</h4>
                  {([
                    ["rename", "Renomear ticket"],
                    ["assume", "Assumir atendimento"],
                    ["release", "Liberar atendimento"],
                    ["transfer", "Transferir atendimento"],
                    ["add", "Adicionar participante"],
                    ["remove", "Remover participante"],
                    ["close", "Fechar e excluir ticket"]
                  ] as const).map(([key, label]) => (
                    <div className="security-master" key={key}>
                      <div><strong>{label}</strong></div>
                      <Toggle disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} checked={ticketSettings.managementActions?.[key] !== false} onChange={value => setTicketSettings(current => ({ ...current, managementActions: { ...DEFAULT_TICKETS.managementActions, ...(current.managementActions || {}), [key]: value } }))} />
                    </div>
                  ))}
                </div>
                <p className="card-help">Ative somente as ações que deseja deixar disponíveis. Pelo menos uma ação precisa ficar ativa.</p>
                <h4>Emojis dos controles internos</h4>
                {([
                  ["rename", "Renomear"], ["assume", "Assumir atendimento"], ["release", "Liberar"], ["transfer", "Transferir"], ["add", "Adicionar membro"], ["remove", "Remover membro"], ["close", "Fechar ticket"]
                ] as const).map(([key,label]) => (
                  <label className="field-label" key={key}>{label}
                    <input disabled={!ticketSettings.enabled || (!ticketSettings.enabled)} value={ticketSettings.managementEmojis?.[key] || ""} maxLength={100} placeholder="Emoji normal ou personalizado do servidor" onChange={event => setTicketSettings(current => ({...current, managementEmojis: {...(DEFAULT_TICKETS.managementEmojis || {}), ...(current.managementEmojis || {}), [key]:event.target.value}}))} />
                  </label>
                ))}
              </div>
              <div className="content-card">
                <h3>Equipe e registros</h3>
                <div className="content-card">
                  <h4>Cargos de suporte (até 4)</h4>
                  <p className="card-help">Todos os cargos selecionados poderão visualizar, responder, assumir e gerenciar os tickets. A equipe inteira será notificada quando um atendimento abrir.</p>
                  {ticketOptions.roles.map(role => {
                    const selectedRoles = ticketSettings.supportRoleIds || (ticketSettings.supportRoleId ? [ticketSettings.supportRoleId] : []);
                    const checked = selectedRoles.includes(role.id);
                    return <label className="security-master" key={role.id}>
                      <div><strong>@{role.name}</strong></div>
                      <input type="checkbox" checked={checked} disabled={!ticketSettings.enabled || (!checked && selectedRoles.length >= 4)} onChange={event => setTicketSettings(current => { const currentRoles = current.supportRoleIds || (current.supportRoleId ? [current.supportRoleId] : []); const nextRoles = event.target.checked ? [...currentRoles, role.id].slice(0, 4) : currentRoles.filter(id => id !== role.id); return { ...current, supportRoleIds: nextRoles, supportRoleId: nextRoles[0] || null }; })} />
                    </label>;
                  })}
                  <small>{(ticketSettings.supportRoleIds || []).length}/4 cargos selecionados</small>
                </div>
                <label className="field-label">Canal de logs
                  <select disabled={!ticketSettings.enabled} value={ticketSettings.logChannelId || ""} onChange={event => setTicketSettings(current => ({ ...current, logChannelId: event.target.value || null }))}><option value="">Sem canal de logs</option>{ticketOptions.channels.map(item => <option key={item.id} value={item.id}>#{item.name}</option>)}</select>
                </label>
                <p className="card-help">Todo ticket recebe o nome de quem abriu e um número único, independentemente do painel ou assunto escolhido.</p>
                <button className="primary-btn" onClick={() => void saveTickets()} disabled={!ticketSettings.enabled || (!ticketSettings.enabled || (busy))}>{busy ? "Salvando..." : "Salvar configuração de tickets"}</button>
              </div>
            </div>
          )}

          {page === "security" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>Proteção automática</h2>
                  <p>Ative cada Anti, escolha a ação automática e ajuste os limites.</p>
                </div>
                <span className={`status-pill ${securityConfig.enabled ? "is-on" : "is-off"}`}>
                  {securityConfig.enabled ? "PROTEÇÃO ATIVA" : "PROTEÇÃO DESATIVADA"}
                </span>
              </div>

              <div className="content-card">
                <div className="security-master">
                  <div>
                    <h3>Segurança geral</h3>
                    <p className="card-help">Desative para pausar todas as verificações automáticas deste servidor.</p>
                  </div>
                  <Toggle checked={securityConfig.enabled} onChange={value => setSecurityConfig(current => ({ ...current, enabled: value }))} />
                </div>
              </div>

              <div className="content-card anti-card">
                <div className="anti-head">
                  <div>
                    <div className="anti-title-line"><h3>Filtro de palavras</h3><span className={`status-pill ${securityConfig.blockedWords.enabled ? "is-on" : "is-off"}`}>{securityConfig.blockedWords.enabled ? "ATIVO" : "DESATIVADO"}</span></div>
                    <p className="card-help">Cadastre várias palavras separando por vírgula. Exemplo: fdp, pnc. Também aceita uma por linha.</p>
                  </div>
                  <Toggle disabled={!securityConfig.enabled} checked={securityConfig.blockedWords.enabled}  onChange={value => setSecurityConfig(current => ({ ...current, blockedWords: { ...current.blockedWords, enabled: value } }))} />
                </div>
                <label className="field-label">Palavras e expressões bloqueadas
                  <textarea disabled={!securityConfig.enabled || !securityConfig.blockedWords.enabled || (!securityConfig.enabled || (!securityConfig.enabled))} rows={4}  placeholder="fdp, pnc" value={blockedWordsDraft} onChange={event => setBlockedWordsDraft(event.target.value)} onBlur={() => setSecurityConfig(current => ({ ...current, blockedWords: { ...current.blockedWords, words: [...new Set(blockedWordsDraft.split(/[\n,]+/).map(word => word.trim()).filter(Boolean))].slice(0, 200) } }))} />
                </label>
                <div className="security-fields">
                  <label className="field-label">Ação<select disabled={!securityConfig.enabled || !securityConfig.blockedWords.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}  value={securityConfig.blockedWords.action} onChange={event => setSecurityConfig(current => ({ ...current, blockedWords: { ...current.blockedWords, action: event.target.value } }))}><option value="log">Apenas registrar</option><option value="delete">Apagar mensagem</option><option value="warn">Aplicar aviso</option><option value="timeout">Silenciar por 5 minutos</option><option value="kick">Expulsar</option><option value="ban">Banir</option></select></label>
                  <label className="security-check"><input disabled={!securityConfig.enabled || !securityConfig.blockedWords.enabled || (!securityConfig.enabled || (!securityConfig.enabled || !securityConfig.blockedWords.enabled))} type="checkbox"  checked={securityConfig.blockedWords.deleteMessages} onChange={event => setSecurityConfig(current => ({ ...current, blockedWords: { ...current.blockedWords, deleteMessages: event.target.checked } }))}/>Apagar a mensagem detectada</label>
                </div>
                <small>Limite de 200 termos. Administradores, canais ignorados e cargos ignorados seguem as exceções gerais da segurança.</small>
              </div>

              {([
                { key: "antiSpam", title: "Anti-Spam", description: "Detecta excesso de mensagens em sequência." },
                { key: "antiFlood", title: "Anti-Flood", description: "Detecta repetição de mensagens iguais." },
                { key: "antiLinks", title: "Anti-Links", description: "Controla convites e links externos." },
                { key: "antiMentions", title: "Anti-Menção", description: "Evita excesso de menções em uma mensagem." }
              ] as const).map(item => {
                const section = securityConfig[item.key];
                return (
                  <div className="content-card anti-card" key={item.key}>
                    <div className="anti-head">
                      <div>
                        <div className="anti-title-line">
                          <h3>{item.title}</h3>
                          <span className={`status-pill ${section.enabled ? "is-on" : "is-off"}`}>
                            {section.enabled ? "ATIVO" : "DESATIVADO"}
                          </span>
                        </div>
                        <p className="card-help">{item.description}</p>
                      </div>
                      <Toggle disabled={!securityConfig.enabled} checked={section.enabled}  onChange={value => setSecurityConfig(current => ({ ...current, [item.key]: { ...current[item.key], enabled: value } }))} />
                    </div>

                    <div className="security-fields">
                      <label className="field-label">
                        Ação automática
                        <select disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}
                          
                          value={section.action}
                          onChange={event => setSecurityConfig(current => ({ ...current, [item.key]: { ...current[item.key], action: event.target.value } }))}
                        >
                          <option value="log">Apenas registrar</option>
                          <option value="warn">Aplicar aviso</option>
                          <option value="timeout">Silenciar por 5 minutos</option>
                          <option value="kick">Expulsar do servidor</option>
                          <option value="ban">Banir do servidor</option>
                        </select>
                      </label>

                      <label className="security-check security-wide">
                        <input disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}
                          type="checkbox"
                          
                          checked={section.deleteMessages}
                          onChange={event => setSecurityConfig(current => ({
                            ...current,
                            [item.key]: { ...current[item.key], deleteMessages: event.target.checked }
                          }))}
                        />
                        Apagar automaticamente as mensagens que causarem esta infração
                      </label>

                      {(item.key === "antiSpam" || item.key === "antiFlood" || item.key === "antiMentions") && (
                        <label className="field-label">
                          {item.key === "antiSpam" ? "Máximo de mensagens" : item.key === "antiFlood" ? "Repetições máximas" : "Menções máximas"}
                          <input disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}
                            type="number"
                            
                            min={2}
                            max={100}
                            value={item.key === "antiSpam" ? securityConfig.antiSpam.maxMessages : item.key === "antiFlood" ? securityConfig.antiFlood.maxDuplicates : securityConfig.antiMentions.maxMentions}
                            onChange={event => {
                              const value = Math.max(2, Math.min(100, Number(event.target.value) || 2));
                              setSecurityConfig(current => item.key === "antiSpam"
                                ? { ...current, antiSpam: { ...current.antiSpam, maxMessages: value } }
                                : item.key === "antiFlood"
                                  ? { ...current, antiFlood: { ...current.antiFlood, maxDuplicates: value } }
                                  : { ...current, antiMentions: { ...current.antiMentions, maxMentions: value } });
                            }}
                          />
                        </label>
                      )}

                      {(item.key === "antiSpam" || item.key === "antiFlood") && (
                        <label className="field-label">
                          Intervalo de análise
                          <select disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}
                            
                            value={item.key === "antiSpam" ? securityConfig.antiSpam.intervalMs : securityConfig.antiFlood.intervalMs}
                            onChange={event => {
                              const value = Number(event.target.value);
                              setSecurityConfig(current => item.key === "antiSpam"
                                ? { ...current, antiSpam: { ...current.antiSpam, intervalMs: value } }
                                : { ...current, antiFlood: { ...current.antiFlood, intervalMs: value } });
                            }}
                          >
                            <option value={3000}>3 segundos</option>
                            <option value={5000}>5 segundos</option>
                            <option value={10000}>10 segundos</option>
                            <option value={15000}>15 segundos</option>
                            <option value={30000}>30 segundos</option>
                            <option value={60000}>60 segundos</option>
                          </select>
                        </label>
                      )}

                      {item.key === "antiLinks" && (
                        <>
                          <label className="security-check">
                            <input disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))} type="checkbox"  checked={securityConfig.antiLinks.blockInvites} onChange={event => setSecurityConfig(current => ({ ...current, antiLinks: { ...current.antiLinks, blockInvites: event.target.checked } }))} />
                            Bloquear convites do Discord
                          </label>
                          <label className="security-check">
                            <input disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))} type="checkbox"  checked={securityConfig.antiLinks.blockExternalLinks} onChange={event => setSecurityConfig(current => ({ ...current, antiLinks: { ...current.antiLinks, blockExternalLinks: event.target.checked } }))} />
                            Bloquear links fora da lista permitida
                          </label>
                          <label className="field-label security-wide">
                            Domínios permitidos (separados por vírgula)
                            <input disabled={!securityConfig.enabled || !section.enabled || (!securityConfig.enabled || (!securityConfig.enabled))}
                              
                              value={securityConfig.antiLinks.allowedDomains.join(", ")}
                              onChange={event => setSecurityConfig(current => ({ ...current, antiLinks: { ...current.antiLinks, allowedDomains: event.target.value.split(",").map(value => value.trim()).filter(Boolean) } }))}
                              placeholder="youtube.com, discord.com"
                            />
                          </label>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}

              <div className="content-card">
                <h3>Exceções e registros</h3>
                <p className="card-help">Defina onde o Anti não atua e onde o Gojo registra as ocorrências.</p>
                <div className="security-fields">
                  <label className="field-label">
                    Canal de logs
                    <select disabled={!securityConfig.enabled || (!securityConfig.enabled)}  value={securityConfig.logChannelId || ""} onChange={event => setSecurityConfig(current => ({ ...current, logChannelId: event.target.value || null }))}>
                      <option value="">Não definido</option>
                      {(serverOptions?.channels || []).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                    </select>
                  </label>
                  <label className="field-label">
                    Canais ignorados
                    <select disabled={!securityConfig.enabled || (!securityConfig.enabled)} multiple  value={securityConfig.ignoredChannels} onChange={event => setSecurityConfig(current => ({ ...current, ignoredChannels: Array.from(event.target.selectedOptions, option => option.value) }))}>
                      {(serverOptions?.channels || []).map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
                    </select>
                    <small>Use Ctrl ou seleção múltipla no dispositivo para marcar vários canais.</small>
                  </label>
                  <label className="field-label">
                    Cargos ignorados
                    <select disabled={!securityConfig.enabled || (!securityConfig.enabled)} multiple  value={securityConfig.ignoredRoles} onChange={event => setSecurityConfig(current => ({ ...current, ignoredRoles: Array.from(event.target.selectedOptions, option => option.value) }))}>
                      {(serverOptions?.roles || []).map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}
                    </select>
                  </label>
                  <label className="field-label">
                    Usuários na lista de permissões
                    <select disabled={!securityConfig.enabled || (!securityConfig.enabled)} multiple  value={securityConfig.whitelist} onChange={event => setSecurityConfig(current => ({ ...current, whitelist: Array.from(event.target.selectedOptions, option => option.value) }))}>
                      {(serverOptions?.members || []).map(member => <option key={member.id} value={member.id}>{member.displayName} (@{member.username})</option>)}
                    </select>
                  </label>
                </div>
              </div>

              {JSON.stringify(securityConfig) !== savedSecuritySnapshot && <div className="security-savebar">
                <span>As alterações só entram em vigor depois de salvar.</span>
                <button className="primary-btn" onClick={() => void saveSecurity()} disabled={!securityConfig.enabled || (!securityConfig.enabled || (busy || !selected))}>
                  <Check size={16} /> {busy ? "Salvando..." : "Salvar segurança"}
                </button>
              </div>}
            </>
          )}

          {page === "plans" && (
            <>
              <div className="section-heading">
                <div>
                  <h2>Planos do Gojo</h2>
                  <p>
                    Selecione o servidor e libere todos os módulos pagos do Gojo com uma única assinatura VIP.
                  </p>
                </div>
              </div>

              <div className="content-card compact-card plan-target">
                <label className="field-label">
                  Servidor que receberá o VIP

                  <select
                    value={selected?.id || ""}
                    onChange={event => {
                      const server = servers.find(
                        item => item.id === event.target.value
                      );

                      setSelected(server || null);
                      setPix(null);
                    }}
                  >
                    <option value="">
                      Selecione um servidor
                    </option>

                    {servers.map(server => (
                      <option
                        key={server.id}
                        value={server.id}
                      >
                        {server.name}
                      </option>
                    ))}
                  </select>

                  <small>
                    Escolha primeiro o servidor.
                    O pagamento será associado a ele.
                  </small>
                </label>

                {selected && (
                  <div className="selected-plan-server">
                    <span>Servidor selecionado</span>
                    <strong>{selected.name}</strong>
                  </div>
                )}
              </div>

              {selected && (
                <div className="content-card">
                  <h3>Cargo automático do VIP</h3>
                  <p className="card-help">Quando o Pix do plano VIP for confirmado, o Gojo entrega este cargo ao comprador neste servidor. O Gojo precisa ter Gerenciar Cargos e ficar acima do cargo escolhido.</p>
                  <label className="field-label">Cargo que o comprador vai receber
                    <select value={planRoleId} onChange={event => setPlanRoleId(event.target.value)}>
                      <option value="">Não atribuir cargo automaticamente</option>
                      {planRoleOptions.map(role => <option key={role.id} value={role.id}>@{role.name}</option>)}
                    </select>
                  </label>
                  <button className="primary-btn" disabled={busy} onClick={() => void savePlanRole()}>{busy ? "Salvando..." : "Salvar cargo do VIP"}</button>
                </div>
              )}

              <div className="plan-grid">
                <PlanCard
                  title="Free"
                  price="R$ 0"
                  detail="Recursos essenciais para começar."
                  features={[
                    "Acesso aos recursos gratuitos",
                    "Configurações básicas"
                  ]}
                />

                <PlanCard
                  title="VIP Mensal"
                  price="R$ 7,90"
                  detail="Todos os módulos VIP do Gojo, sem cobranças extras por módulo."
                  features={[
                    "Todos os módulos pagos do Gojo",
                    "Personalização completa do bot",
                    "Sem cobranças extras por módulo"
                  ]}
                  featured
                  onBuy={() => { setPix(null); setSelectedVipDuration(30); }}
                  disabled={busy || !selected}
                />

                <PlanCard
                  title="VIP Anual"
                  price="R$ 90,70"
                  detail="VIP por 365 dias."
                  features={[
                    "Todos os módulos pagos do Gojo",
                    "Personalização completa do bot",
                    "Sem cobranças extras por módulo",
                    "Pagamento anual por 365 dias"
                  ]}
                  onBuy={() => { setPix(null); setSelectedVipDuration(365); }}
                  disabled={busy || !selected}
                />
              </div>

              {selectedVipDuration && !pix && (
                <div className="content-card compact-card">
                  <div className="pix-box">
                    <b>Confirmar plano VIP</b>
                    <p>
                      Você selecionou o plano {selectedVipDuration === 30 ? "VIP Mensal · R$ 7,90" : "VIP Anual · R$ 90,70"}. Ele libera todos os módulos pagos do Gojo durante o período contratado. Será criada uma única cobrança PIX válida por 5 minutos.
                    </p>
                    <label className="field-label">Cupom de desconto (opcional)
                      <input value={vipCouponCode} maxLength={24} placeholder="Digite seu cupom" onChange={event => setVipCouponCode(event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ""))} />
                    </label>
                    <div className="plan-actions">
                      <button className="primary-btn" disabled={busy} onClick={() => void checkout(selectedVipDuration)}>
                        {busy ? "Preparando PIX..." : "Ir ao pagamento"}
                      </button>
                      <button className="ghost-btn" disabled={busy} onClick={() => setSelectedVipDuration(null)}>
                        Não pagar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {pix && (
                <div className="content-card compact-card">
                  <div className="pix-box">
                    <b>Pagamento Pix</b>

                    <p>
                      Plano VIP de {pix.duration === 365 ? "365 dias" : "30 dias"} · Valor exato: <strong>{money(pix.amount)}</strong>
                    </p>

                    <div className="pix-payment-status" role="status">
                      {pix.paymentStatus === "paid"
                        ? "PIX confirmado · VIP liberado"
                        : ["expired", "cancelled", "refunded", "failed"].includes(pix.paymentStatus) || pixSecondsLeft === 0
                          ? "Cobrança expirada · se você já pagou, entre em contato com o suporte"
                          : `Aguardando pagamento · Expira em ${String(Math.floor(pixSecondsLeft / 60)).padStart(2, "0")}:${String(pixSecondsLeft % 60).padStart(2, "0")}`}
                    </div>

                    {pix.qrCode && (
                      <img
                        className="pix-qr"
                        src={String(pix.qrCode)}
                        alt="QR Code Pix para pagamento do plano VIP"
                      />
                    )}

                    <textarea
                      readOnly
                      value={pix.pixCode}
                    />

                    <button className="ghost-btn" onClick={() => setPix(null)}>
                      Fechar pagamento
                    </button>

                    <button
                      className="ghost-btn"
                      onClick={() => {
                        void navigator.clipboard
                          .writeText(pix.pixCode)
                          .then(() =>
                            notify(
                              "Código Pix copiado.",
                              "success"
                            )
                          )
                          .catch(() =>
                            notify(
                              "Não foi possível copiar automaticamente.",
                              "error"
                            )
                          );
                      }}
                    >
                      Copiar código Pix
                    </button>


                  </div>
                </div>
              )}

              <div className="content-card">
                <h3>Histórico de pagamentos</h3>
                <p className="card-help">Pedidos vinculados à sua conta Discord.</p>
                {paymentHistory.length ? paymentHistory.map(order => (
                  <div className="data-row" key={order.id}>
                    <span>
                      <b>{order.type === "vip" ? "Plano VIP" : "Compra na loja"} · {order.guildName}</b>
                      <small>{order.createdAt ? new Date(order.createdAt).toLocaleString("pt-BR") : "Data indisponível"} · {order.deliveryStatus === "delivered" ? "Entrega concluída" : order.deliveryStatus === "manual_required" ? "Aguardando equipe" : "Entrega pendente"}</small>
                    </span>
                    <span><b>{money(order.amount)}</b><small>{order.paymentStatus === "paid" ? "Pago" : order.paymentStatus === "pending" ? "Pendente" : order.paymentStatus === "expired" ? "Expirado" : order.paymentStatus}</small></span>
                  </div>
                )) : <p className="muted">Nenhum pagamento encontrado.</p>}
              </div>
            </>
          )}



          {page === "owner" && isOwner && (
            <div className="owner-panel">
              <div className="owner-hero">
                <div>
                  <span className="owner-eyebrow">ZYPhor · CONTROLE GLOBAL</span>
                  <h2>Owner Panel</h2>
                  <p>Administre acessos e recursos globais do Gojo em um só lugar.</p>
                </div>
                <a
                  className="primary-btn inline-btn"
                  href="https://discord.com/oauth2/authorize?client_id=1565501078001426432&permissions=1099513724935&scope=bot%20applications.commands"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Bot size={16} /> Adicionar Gojo <ArrowUpRight size={16} />
                </a>
              </div>

              <nav className="owner-tabs" aria-label="Seções do Owner Panel">
                <button type="button" className={ownerTab === "overview" ? "active" : ""} onClick={() => setOwnerTab("overview")}>
                  <Gauge size={16} /> Visão geral
                </button>
                <button type="button" className={ownerTab === "plans" ? "active" : ""} onClick={() => setOwnerTab("plans")}>
                  <CreditCard size={16} /> Planos e assinaturas
                </button>
                <button type="button" className={ownerTab === "sales" ? "active" : ""} onClick={() => setOwnerTab("sales")}><CreditCard size={16} /> Vendas e financeiro</button>
                <button type="button" className={ownerTab === "coupons" ? "active" : ""} onClick={() => setOwnerTab("coupons")}><Zap size={16} /> Cupons</button>
                <button type="button" className={ownerTab === "audit" ? "active" : ""} onClick={() => setOwnerTab("audit")}><ClipboardList size={16} /> Auditoria</button>
                <button type="button" className={ownerTab === "access" ? "active" : ""} onClick={() => setOwnerTab("access")}><ShieldCheck size={16} /> Acessos Discord</button>
                <button type="button" className={ownerTab === "members" ? "active" : ""} onClick={() => setOwnerTab("members")}>
                  <Users size={16} /> Membros
                </button>
                <button type="button" className={ownerTab === "gifs" ? "active" : ""} onClick={() => setOwnerTab("gifs")}>
                  <Film size={16} /> Central de GIFs
                </button>
                <button type="button" className={ownerTab === "emojis" ? "active" : ""} onClick={() => setOwnerTab("emojis")}>
                  <Sparkles size={16} /> Emojis
                </button>
                <button type="button" className={ownerTab === "streaming" ? "active" : ""} onClick={() => setOwnerTab("streaming")}>
                  <Activity size={16} /> Streaming
                </button>
                <button type="button" className={ownerTab === "logs" ? "active" : ""} onClick={() => setOwnerTab("logs")}>
                  <Shield size={16} /> Logs globais
                </button>
              </nav>

              {ownerTab === "overview" && (
                <section className="owner-section">
                  <div className="owner-section-heading">
                    <div>
                      <h3>Resumo do sistema</h3>
                      <p>Indicadores calculados a partir dos dados carregados.</p>
                    </div>
                  </div>

                  <div className="owner-stats">
                    <Stat icon={<Server />} label="Servidores registrados" value={String(ownerPlans.servers?.length || 0)} />
                    <Stat icon={<CreditCard />} label="Vendas confirmadas" value={String(confirmedSales.length)} />
                  </div>

                </section>
              )}

              {ownerTab === "plans" && (
                <section className="owner-section">
                  <div className="owner-section-heading">
                    <div><h3>Gerenciamento global de planos</h3><p>Crie, edite, ative, desative e remova planos. Free e VIP são planos padrão protegidos.</p></div>
                  </div>
                  <div className="content-card">
                    <h3>{editingOwnerPlanId ? "Editar plano personalizado" : "Criar plano personalizado"}</h3>
                    <div className="form-grid">
                      <label className="field-label">ID único<input value={ownerPlanDraft.id} disabled={!!editingOwnerPlanId} maxLength={32} placeholder="ex.: premium_plus" onChange={event => setOwnerPlanDraft(current => ({ ...current, id: event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") }))} /></label>
                      <label className="field-label">Nome do plano<input value={ownerPlanDraft.name} maxLength={60} placeholder="Nome exibido" onChange={event => setOwnerPlanDraft(current => ({ ...current, name: event.target.value }))} /></label>
                      <label className="field-label">Duração em dias<input type="number" min="1" max="3650" value={ownerPlanDraft.durationDays} placeholder="30" onChange={event => setOwnerPlanDraft(current => ({ ...current, durationDays: event.target.value }))} /><small>Use 0 para plano sem vencimento.</small></label>
                      <label className="field-label">Preço (R$)<input type="number" min="0" max="100000" step="0.01" value={ownerPlanDraft.price} placeholder="0,00" onChange={event => setOwnerPlanDraft(current => ({ ...current, price: event.target.value }))} /></label>
                    </div>
                    <label className="field-label">Descrição<textarea value={ownerPlanDraft.description} maxLength={500} onChange={event => setOwnerPlanDraft(current => ({ ...current, description: event.target.value }))} /></label>
                    <label className="field-label">Recursos (IDs separados por vírgula)<textarea value={ownerPlanDraft.features} onChange={event => setOwnerPlanDraft(current => ({ ...current, features: event.target.value }))} placeholder="basic_commands,advanced_logs,ai" /></label>
                    <div className="form-grid">
                      <label className="field-label">Limite de painéis de ticket<input type="number" min="0" value={ownerPlanDraft.ticketPanels} onChange={event => setOwnerPlanDraft(current => ({ ...current, ticketPanels: event.target.value }))} /></label>
                      <label className="field-label">Limite de produtos<input type="number" min="0" value={ownerPlanDraft.products} onChange={event => setOwnerPlanDraft(current => ({ ...current, products: event.target.value }))} /></label>
                      <label className="field-label">Limite de sorteios<input type="number" min="0" value={ownerPlanDraft.giveaways} onChange={event => setOwnerPlanDraft(current => ({ ...current, giveaways: event.target.value }))} /></label>
                      <label className="field-label">Limite de painéis personalizados<input type="number" min="0" value={ownerPlanDraft.customPanels} onChange={event => setOwnerPlanDraft(current => ({ ...current, customPanels: event.target.value }))} /></label>
                    </div>
                    <div className="plan-actions">
                      <button className="primary-btn" disabled={busy || !ownerPlanDraft.name.trim() || (!editingOwnerPlanId && !/^[a-z0-9_-]{3,32}$/.test(ownerPlanDraft.id))} onClick={async () => {
                        setBusy(true);
                        const duration = Number(ownerPlanDraft.durationDays);
                        const plan = { id: ownerPlanDraft.id, name: ownerPlanDraft.name.trim(), description: ownerPlanDraft.description, durationDays: duration === 0 ? null : duration, price: ownerPlanDraft.price === "" ? null : Number(ownerPlanDraft.price), features: ownerPlanDraft.features.split(",").map(value => value.trim()).filter(Boolean), limits: { ticketPanels: Number(ownerPlanDraft.ticketPanels), products: Number(ownerPlanDraft.products), giveaways: Number(ownerPlanDraft.giveaways), customPanels: Number(ownerPlanDraft.customPanels) } };
                        try {
                          const result = await api<{ plans?: OwnerPlanDefinition[] }>(editingOwnerPlanId ? "/owner/plans/definitions/" + encodeURIComponent(editingOwnerPlanId) : "/owner/plans/definitions", token, { method: editingOwnerPlanId ? "PUT" : "POST", body: JSON.stringify({ plan }) });
                          setOwnerPlans(current => ({ ...current, plans: result.plans || [...(current.plans || []).filter(item => item.id !== plan.id), { ...plan, active: true }] }));
                          setEditingOwnerPlanId("");
                          setOwnerPlanDraft({ id: "", name: "", description: "", durationDays: "30", price: "", features: "basic_commands,basic_moderation,basic_logs,basic_tickets", ticketPanels: "1", products: "0", giveaways: "2", customPanels: "0" });
                          notify("Plano salvo no Owner Panel.", "success");
                        } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar o plano.", "error"); }
                        finally { setBusy(false); }
                      }}>{busy ? "Salvando..." : editingOwnerPlanId ? "Salvar alterações" : "Criar plano"}</button>
                      {editingOwnerPlanId && <button className="ghost-btn" onClick={() => { setEditingOwnerPlanId(""); setOwnerPlanDraft({ id: "", name: "", description: "", durationDays: "30", price: "", features: "basic_commands,basic_moderation,basic_logs,basic_tickets", ticketPanels: "1", products: "0", giveaways: "2", customPanels: "0" }); }}>Cancelar edição</button>}
                    </div>
                  </div>
                  <div className="content-card">
                    <h3>Planos cadastrados ({(ownerPlans.plans || []).length})</h3>
                    {(ownerPlans.plans || []).map(plan => (
                      <div className="data-row" key={plan.id}>
                        <span><b>{plan.name} · {plan.id}</b><small>{plan.description || "Sem descrição"} · {plan.durationDays == null ? "Sem vencimento" : plan.durationDays + " dias"} · {plan.price == null ? "Preço não definido" : money(plan.price)} · {(plan.features || []).length} recursos</small></span>
                        <span className="plan-actions">
                          <small>{plan.active === false ? "Desativado" : "Ativo"}</small>
                          {!["free", "vip"].includes(plan.id) && <>
                            <button className="secondary-btn" onClick={() => { setEditingOwnerPlanId(plan.id); setOwnerPlanDraft({ id: plan.id, name: plan.name, description: plan.description || "", durationDays: plan.durationDays == null ? "0" : String(plan.durationDays), price: plan.price == null ? "" : String(plan.price), features: (plan.features || []).join(","), ticketPanels: String(plan.limits?.ticketPanels ?? 0), products: String(plan.limits?.products ?? 0), giveaways: String(plan.limits?.giveaways ?? 0), customPanels: String(plan.limits?.customPanels ?? 0) }); }}>Editar</button>
                            <button className="secondary-btn" disabled={busy} onClick={async () => { setBusy(true); try { const result = await api<{ plans?: OwnerPlanDefinition[] }>("/owner/plans/definitions/" + encodeURIComponent(plan.id) + "/status", token, { method: "PATCH", body: JSON.stringify({ active: plan.active === false }) }); setOwnerPlans(current => ({ ...current, plans: result.plans || current.plans })); notify("Status do plano atualizado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao alterar plano.", "error"); } finally { setBusy(false); } }}>{plan.active === false ? "Ativar" : "Desativar"}</button>
                            <button className="secondary-btn" disabled={busy} onClick={async () => { if (!window.confirm("Excluir este plano? Servidores vinculados voltarão ao Free.")) return; setBusy(true); try { const result = await api<{ plans?: OwnerPlanDefinition[] }>("/owner/plans/definitions/" + encodeURIComponent(plan.id), token, { method: "DELETE" }); setOwnerPlans(current => ({ ...current, plans: result.plans || [], servers: (current.servers || []).map(server => server.plan === plan.id ? { ...server, plan: "free", status: "active", expiresAt: null } : server) })); notify("Plano removido. Servidores vinculados foram movidos para Free.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao excluir plano.", "error"); } finally { setBusy(false); } }}>Excluir</button>
                          </>}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="content-card">
                    <h3>Atribuir plano a um servidor</h3>
                    <div className="form-grid">
                      <label className="field-label">Servidor<select value={ownerAssignGuild} onChange={event => setOwnerAssignGuild(event.target.value)}><option value="">Selecione um servidor</option>{(ownerGuilds.servers || []).map(server => { const current = (ownerPlans.servers || []).find(item => item.guildId === server.id); return <option key={server.id} value={server.id}>{server.name} · {(current?.plan || "free").toUpperCase()}</option>; })}</select></label>
                      <label className="field-label">Plano<select value={ownerAssignPlan} onChange={event => { const id = event.target.value; setOwnerAssignPlan(id); const selectedPlan = (ownerPlans.plans || []).find(plan => plan.id === id); setOwnerAssignDays(id === "free" ? "0" : id === "vip" ? "30" : selectedPlan?.durationDays == null ? "0" : String(selectedPlan.durationDays)); }}>{(ownerPlans.plans || []).filter(plan => plan.active !== false).map(plan => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>
                      <label className="field-label">Validade do plano
                        <select value={ownerAssignDays} disabled={ownerAssignPlan === "free"} onChange={event => setOwnerAssignDays(event.target.value)}>
                          {ownerAssignPlan === "vip" ? <><option value="30">30 dias</option><option value="365">365 dias</option></> : <>
                            {[7, 15, 30, 60, 90, 180, 365].map(days => <option key={days} value={String(days)}>{days} dias</option>)}
                            {(ownerPlans.plans || []).some(plan => plan.id === ownerAssignPlan && plan.durationDays != null && ![7, 15, 30, 60, 90, 180, 365].includes(Number(plan.durationDays))) && <option value={String((ownerPlans.plans || []).find(plan => plan.id === ownerAssignPlan)?.durationDays)}>{(ownerPlans.plans || []).find(plan => plan.id === ownerAssignPlan)?.durationDays} dias (padrão do plano)</option>}
                            <option value="0">Permanente</option>
                          </>}
                        </select>
                        <small>{ownerAssignPlan === "vip" ? "Escolha 30 ou 365 dias." : "Escolha a validade ou deixe permanente."}</small>
                      </label>
                    </div>
                    <button className="primary-btn" disabled={busy || !ownerAssignGuild || !ownerAssignPlan} onClick={async () => { setBusy(true); try { await api("/owner/plans/" + encodeURIComponent(ownerAssignGuild), token, { method: "POST", body: JSON.stringify({ planId: ownerAssignPlan, days: Number(ownerAssignDays) }) }); const refreshed = await api<OwnerPlans>("/owner/plans", token); setOwnerPlans(refreshed); notify("Plano atribuído ao servidor.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível atribuir o plano.", "error"); } finally { setBusy(false); } }}>{busy ? "Aplicando..." : "Aplicar plano"}</button>
                    {(() => {
                      const currentServer = (ownerPlans.servers || []).find(server => server.guildId === ownerAssignGuild);
                      if (!currentServer) return <p className="muted">Selecione um servidor para ver o plano atual e administrar a validade.</p>;
                      return <div className="content-card">
                        <h3>{currentServer.serverName || currentServer.guildId}</h3>
                        <p className="card-help">Plano atual: <b>{currentServer.plan || "free"}</b> · {currentServer.expiresAt ? "Vence em " + new Date(currentServer.expiresAt).toLocaleString("pt-BR") : "Sem vencimento"}</p>
                        <div className="plan-actions">
                          {currentServer.plan !== "free" && currentServer.expiresAt && <button className="secondary-btn" disabled={busy} onClick={async () => { setBusy(true); try { await api("/owner/plans/" + encodeURIComponent(currentServer.guildId) + "/renew", token, { method: "POST", body: JSON.stringify({ days: Number(ownerAssignDays) || 30 }) }); const refreshed = await api<OwnerPlans>("/owner/plans", token); setOwnerPlans(refreshed); notify("Validade renovada.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível renovar o plano.", "error"); } finally { setBusy(false); } }}>Renovar validade</button>}
                          <button className="secondary-btn" disabled={busy || currentServer.plan === "free"} onClick={async () => { setBusy(true); try { await api("/owner/plans/" + encodeURIComponent(currentServer.guildId), token, { method: "DELETE" }); const refreshed = await api<OwnerPlans>("/owner/plans", token); setOwnerPlans(refreshed); notify("Plano removido; servidor voltou ao Free.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível remover o plano.", "error"); } finally { setBusy(false); } }}>Remover plano</button>
                        </div>
                      </div>;
                    })()}
                  </div>
                </section>
              )}

              {ownerTab === "logs" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Automação global de logs</h3><p>Controle exclusivo do Owner. Por segurança, a automação nunca cria canais em massa nos servidores que já estão conectados.</p></div></div>
                  <div className="content-card">
                    <label className="security-master">
                      <span><b>Criar central de logs automaticamente em novos servidores</b><small>Quando ativada, o Gojo cria a central de logs somente quando entrar em um servidor novo. Servidores atuais não serão modificados automaticamente.</small></span>
                      <Toggle checked={ownerAutoLogSetup} onChange={setOwnerAutoLogSetup} />
                    </label>
                    <div className="security-savebar">
                      <span>{String(ownerAutoLogSetup) === ownerAutoLogSnapshot ? "Configuração sincronizada." : "Alteração ainda não salva."}</span>
                      <button className="primary-btn" disabled={busy || String(ownerAutoLogSetup) === ownerAutoLogSnapshot} onClick={async () => {
                        setBusy(true);
                        try {
                          const result = await api<{ automaticLogSetup?: boolean; message?: string }>("/owner/logs-automation", token, { method: "PUT", body: JSON.stringify({ automaticLogSetup: ownerAutoLogSetup }) });
                          const saved = result.automaticLogSetup === true;
                          setOwnerAutoLogSetup(saved);
                          setOwnerAutoLogSnapshot(String(saved));
                          notify(result.message || "Automação global de logs salva.", "success");
                        } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar a automação.", "error"); }
                        finally { setBusy(false); }
                      }}><Check size={16} /> {busy ? "Salvando..." : "Salvar automação"}</button>
                    </div>
                    <p className="card-help">Desativar esta opção não apaga os canais, históricos ou configurações de logs que já existem. A criação manual continua disponível na página de Logs de cada servidor.</p>
                  </div>
                </section>
              )}

              {ownerTab === "streaming" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Streaming automático do Gojo</h3><p>Configure a atividade Transmitindo do perfil do bot. Somente o proprietário global pode alterar.</p></div></div>
                  <div className="content-card">
                    <label className="security-master"><span><b>Ativar streaming automático</b><small>O Gojo exibirá o status roxo de Transmitindo quando o link for compatível com o Discord.</small></span><input type="checkbox" checked={ownerStreaming.enabled} onChange={event => setOwnerStreaming(current => ({ ...current, enabled: event.target.checked }))} /></label>
                    <label className="field-label">Link direto da transmissão<input value={ownerStreaming.url} maxLength={500} placeholder="Twitch: https://www.twitch.tv/seucanal · YouTube: link /watch?v=..." onChange={event => setOwnerStreaming(current => ({ ...current, url: event.target.value }))} /></label>
                    <label className="field-label">Intervalo de atualização (segundos)<input type="number" min={15} max={300} value={ownerStreaming.interval} onChange={event => setOwnerStreaming(current => ({ ...current, interval: Math.max(15, Math.min(300, Number(event.target.value) || 30)) }))} /></label>
                    <p className="card-help">O Discord mostra o estado Transmitindo; isso não inicia uma live real no YouTube/Twitch. O Discord exige um link de canal da Twitch ou de vídeo ao vivo no formato youtube.com/watch?v=...; links de página inicial ou perfil não ativam o selo roxo.</p>
                    <button className="primary-btn" disabled={busy || JSON.stringify(ownerStreaming) === ownerStreamingSnapshot} onClick={async () => {
                      setBusy(true);
                      try {
                        const result = await api<{ streaming?: typeof ownerStreaming; message?: string }>("/owner/streaming", token, { method: "PUT", body: JSON.stringify({ streaming: ownerStreaming }) });
                        const saved = result.streaming || ownerStreaming;
                        setOwnerStreaming(saved);
                        setOwnerStreamingSnapshot(JSON.stringify(saved));
                        notify(result.message || "Streaming automático salvo no Gojo.", "success");
                      } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar o streaming.", "error"); }
                      finally { setBusy(false); }
                    }}><Check size={16} /> {busy ? "Salvando..." : "Salvar streaming"}</button>
                  </div>
                </section>
              )}


              {ownerTab === "emojis" && (
                <section className="owner-section">
                  <div className="owner-section-heading">
                    <div><h3>Emojis personalizados do Gojo</h3><p>Gerencie aliases globais. As alterações são compartilhadas com os comandos e os módulos do bot.</p></div>
                  </div>
                  <div className="content-card">
                    <label className="field-label">Nome do alias
                      <input value={emojiNameDraft} maxLength={32} placeholder="ex.: moedas" onChange={event => setEmojiNameDraft(event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, ""))} />
                    </label>
                    <label className="field-label">Emoji personalizado
                      <input value={emojiValueDraft} maxLength={100} placeholder="<:moedas:123456789012345678>" onChange={event => setEmojiValueDraft(event.target.value)} />
                    </label>
                    <button className="primary-btn" disabled={!/^[a-z0-9_-]{2,32}$/.test(emojiNameDraft) || !/^<a?:[A-Za-z0-9_]{2,32}:\d{17,20}>$/.test(emojiValueDraft.trim())} onClick={() => {
                      setCustomEmojis(current => ({ ...current, [emojiNameDraft]: emojiValueDraft.trim() }));
                      setEmojiNameDraft("");
                      setEmojiValueDraft("");
                    }}><Check size={16} /> Adicionar emoji</button>
                  </div>
                  <div className="content-card">
                    <h3>Emojis cadastrados ({Object.keys(customEmojis).length})</h3>
                    {Object.entries(customEmojis).sort(([a],[b]) => a.localeCompare(b)).map(([name, value]) => (
                      <div className="data-row" key={name}>
                        <span><b>{name}</b><small>{value}</small></span>
                        <button className="secondary-btn" onClick={() => setCustomEmojis(current => { const next = { ...current }; delete next[name]; return next; })}>Remover</button>
                      </div>
                    ))}
                    {!Object.keys(customEmojis).length && <p className="muted">Nenhum alias personalizado cadastrado.</p>}
                    {JSON.stringify(customEmojis) !== emojiSavedSnapshot && <button className="primary-btn" disabled={busy} onClick={async () => {
                      setBusy(true);
                      try {
                        const result = await api<{ emojis?: Record<string, string>; message?: string }>("/owner/emojis", token, { method: "PUT", body: JSON.stringify({ emojis: customEmojis }) });
                        const saved = result.emojis || customEmojis;
                        setCustomEmojis(saved);
                        setEmojiSavedSnapshot(JSON.stringify(saved));
                        notify(result.message || "Emojis sincronizados com o Gojo.", "success");
                      } catch (error) {
                        notify(error instanceof Error ? error.message : "Não foi possível salvar os emojis.", "error");
                      } finally { setBusy(false); }
                    }}><Check size={16} /> {busy ? "Salvando..." : "Salvar coleção no Gojo"}</button>}
                  </div>
                </section>
              )}

              {ownerTab === "gifs" && (
                <section className="owner-section">
                  <div className="owner-section-heading">
                    <div>
                      <h3>Personalização das ações</h3>
                      <p>Organize as categorias e os GIFs globais utilizados pelo Gojo.</p>
                    </div>
                  </div>
                  <GifManager token={token} onNotice={notify} />
                </section>
              )}

              {ownerTab === "sales" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Vendas e financeiro global</h3><p>Pedidos e pagamentos registrados pelo Gojo, com valores em reais.</p></div></div>
                  <div className="owner-stats">
                    <Stat icon={<CreditCard />} label="Receita bruta confirmada" value={money((ownerSales.finance?.grossCents ?? Math.round(Number(ownerSales.revenue || 0) * 100)) / 100)} />
                    <Stat icon={<RefreshCw />} label="Pedidos pagos" value={String(ownerSales.finance?.paidOrders ?? confirmedSales.length)} />
                    <Stat icon={<ClipboardList />} label="Pedidos pendentes" value={String(ownerSales.finance?.pendingOrders ?? ownerSales.sales?.filter(item => item.paymentStatus === "pending").length ?? 0)} />
                    <Stat icon={<ShieldCheck />} label="Pedidos registrados" value={String(ownerSales.finance?.totalOrders ?? ownerSales.sales?.length ?? 0)} />
                  </div>
                  <div className="content-card">
                    <h3>Resumo financeiro</h3>
                    <div className="data-row"><span>Estornos registrados</span><b>{money(Number(ownerSales.finance?.refundedCents || 0) / 100)}</b></div>
                    <div className="data-row"><span>Taxas do provedor</span><b>{ownerSales.finance?.feesKnown ? money(Number(ownerSales.finance.feeCents || 0) / 100) : "Não informadas pelo provedor"}</b></div>
                    <div className="data-row"><span>Receita líquida estimada</span><b>{ownerSales.finance?.feesKnown ? money(Number(ownerSales.finance.netCents || 0) / 100) : "Indisponível sem os dados de taxas"}</b></div>
                  </div>
                  <div className="content-card">
                    <h3>Pedidos e pagamentos</h3>
                    {(ownerSales.sales || []).length ? (ownerSales.sales || []).map((sale, index) => <div className="data-row" key={sale.id || index}>
                      <span><b>{sale.guildName || sale.customerName || "Pedido Gojo"} · {sale.id || "Sem ID"}</b><small>Discord: {sale.userId || "—"} · Pagamento: {sale.paymentStatus || sale.status || "—"} · Entrega: {sale.deliveryStatus || "—"} · {sale.createdAt ? new Date(sale.createdAt).toLocaleString("pt-BR") : "Data não informada"}</small></span>
                      <b>{money(Number(sale.totalCents ?? Math.round(Number(sale.amount || 0) * 100)) / 100)}</b>
                    </div>) : <p className="muted">Nenhum pedido registrado.</p>}
                  </div>
                </section>
              )}

              {ownerTab === "coupons" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Cupons globais</h3><p>Crie descontos para o checkout VIP. Os usos são contabilizados após a confirmação do pagamento.</p></div></div>
                  <div className="content-card">
                    <h3>Criar cupom</h3>
                    <div className="form-grid">
                      <label className="field-label">Código<input value={couponDraft.code} maxLength={24} placeholder="ZYPhor10" onChange={event => setCouponDraft(current => ({ ...current, code: event.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "") }))} /></label>
                      <label className="field-label">Tipo<select value={couponDraft.type} onChange={event => setCouponDraft(current => ({ ...current, type: event.target.value as "percent" | "fixed" }))}><option value="percent">Porcentagem (%)</option><option value="fixed">Valor fixo (R$)</option></select></label>
                      <label className="field-label">Desconto<input type="number" min="0.01" step="0.01" max={couponDraft.type === "percent" ? 90 : 100000} value={couponDraft.value} onChange={event => setCouponDraft(current => ({ ...current, value: event.target.value }))} /></label>
                      <label className="field-label">Limite de usos<input type="number" min="1" max="1000000" value={couponDraft.maxUses} placeholder="Ilimitado" onChange={event => setCouponDraft(current => ({ ...current, maxUses: event.target.value }))} /></label>
                      <label className="field-label">Validade<input type="date" value={couponDraft.expiresAt} onChange={event => setCouponDraft(current => ({ ...current, expiresAt: event.target.value }))} /></label>
                    </div>
                    <button className="primary-btn" disabled={busy || couponDraft.code.length < 3 || Number(couponDraft.value) <= 0} onClick={async () => { setBusy(true); try { const result = await api<{ coupons?: OwnerCoupon[] }>("/owner/coupons", token, { method: "POST", body: JSON.stringify({ ...couponDraft, value: Number(couponDraft.value) }) }); setOwnerCoupons(result.coupons || []); setCouponDraft({ code: "", type: "percent", value: "10", maxUses: "", expiresAt: "" }); notify("Cupom criado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível criar o cupom.", "error"); } finally { setBusy(false); } }}>Criar cupom</button>
                  </div>
                  <div className="content-card">
                    <h3>Cupons cadastrados ({ownerCoupons.length})</h3>
                    {ownerCoupons.length ? ownerCoupons.map(coupon => <div className="data-row" key={coupon.code}>
                      <span><b>{coupon.code} · {coupon.type === "percent" ? coupon.value + "%" : money(coupon.value)}</b><small>{coupon.uses} uso(s) {coupon.maxUses == null ? "· sem limite" : "· limite " + coupon.maxUses} · {coupon.expiresAt ? "Vence " + new Date(coupon.expiresAt).toLocaleDateString("pt-BR") : "Sem validade"} · {coupon.active ? "Ativo" : "Desativado"}</small></span>
                      <span className="plan-actions">
                        <button className="secondary-btn" disabled={busy} onClick={async () => { setBusy(true); try { await api("/owner/coupons/" + encodeURIComponent(coupon.code), token, { method: "PATCH", body: JSON.stringify({ active: !coupon.active }) }); setOwnerCoupons(current => current.map(item => item.code === coupon.code ? { ...item, active: !coupon.active } : item)); notify("Status do cupom atualizado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao atualizar cupom.", "error"); } finally { setBusy(false); } }}>{coupon.active ? "Desativar" : "Ativar"}</button>
                        <button className="secondary-btn" disabled={busy} onClick={async () => { if (!window.confirm("Excluir o cupom " + coupon.code + "?")) return; setBusy(true); try { const result = await api<{ coupons?: OwnerCoupon[] }>("/owner/coupons/" + encodeURIComponent(coupon.code), token, { method: "DELETE" }); setOwnerCoupons(result.coupons || []); notify("Cupom excluído.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao excluir cupom.", "error"); } finally { setBusy(false); } }}>Excluir</button>
                      </span>
                    </div>) : <p className="muted">Nenhum cupom cadastrado.</p>}
                  </div>
                </section>
              )}

              {ownerTab === "audit" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Auditoria do Owner Panel</h3><p>Histórico de alterações administrativas e gerenciamento de planos/cupons.</p></div></div>
                  <div className="content-card">
                    {ownerAudit.length ? ownerAudit.map((entry, index) => <div className="data-row" key={index}>
                      <span><b>{String(entry.action || "Ação").replace(/_/g, " ")}</b><small>{entry.planId ? "Plano/cupom: " + entry.planId + " · " : ""}{entry.guildId ? "Servidor: " + entry.guildId + " · " : ""}{entry.userId ? "Usuário: " + entry.userId + " · " : ""}Responsável: {entry.actorId || "—"} · {new Date(Number(entry.at || entry.timestamp || 0)).toLocaleString("pt-BR")}</small></span>
                    </div>) : <p className="muted">Nenhum registro de auditoria disponível.</p>}
                  </div>
                </section>
              )}

              {ownerTab === "access" && (
                <section className="owner-section">
                  <div className="owner-section-heading"><div><h3>Planos e ferramentas por usuário Discord</h3><p>Conceda acesso diretamente pelo ID Discord, sem exigir Keys do usuário.</p></div></div>
                  <div className="content-card">
                    <h3>Planos de acesso disponíveis</h3>
                    <div className="form-grid">
                      <label className="field-label">ID do plano<input value={ownerEntitlementDraft.id} maxLength={40} placeholder="ex.: creator_tools" onChange={event => setOwnerEntitlementDraft(current => ({ ...current, id: event.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "") }))} /></label>
                      <label className="field-label">Nome<input value={ownerEntitlementDraft.name} maxLength={60} placeholder="Nome do plano" onChange={event => setOwnerEntitlementDraft(current => ({ ...current, name: event.target.value }))} /></label>
                    </div>
                    <label className="field-label">Descrição<input value={ownerEntitlementDraft.description} maxLength={300} onChange={event => setOwnerEntitlementDraft(current => ({ ...current, description: event.target.value }))} /></label>
                    <label className="field-label">Ferramentas/recursos (separados por vírgula)<textarea value={ownerEntitlementDraft.features} onChange={event => setOwnerEntitlementDraft(current => ({ ...current, features: event.target.value }))} placeholder="vip,tools,orbs,avatar,banner,name,bio" /></label>
                    <div className="plan-actions"><button className="primary-btn" disabled={busy || !/^[a-z0-9_-]{1,40}$/.test(ownerEntitlementDraft.id) || !ownerEntitlementDraft.name.trim()} onClick={async () => { setBusy(true); try { const editing = Boolean(editingEntitlementPlanId); const result = await api<{ plans?: OwnerEntitlementPlan[] }>(editing ? "/owner/entitlement-plans/" + encodeURIComponent(editingEntitlementPlanId) : "/owner/entitlement-plans", token, { method: editing ? "PUT" : "POST", body: JSON.stringify({ ...ownerEntitlementDraft, features: ownerEntitlementDraft.features.split(",").map(value => value.trim()).filter(Boolean) }) }); setOwnerEntitlementPlans(result.plans || []); setOwnerEntitlementDraft({ id: "", name: "", description: "", features: "vip,tools,orbs" }); setEditingEntitlementPlanId(""); notify(editing ? "Plano de acesso atualizado." : "Plano de acesso criado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível salvar o plano.", "error"); } finally { setBusy(false); } }}>{editingEntitlementPlanId ? "Salvar alterações" : "Criar plano de acesso"}</button>{editingEntitlementPlanId && <button className="ghost-btn" onClick={() => { setEditingEntitlementPlanId(""); setOwnerEntitlementDraft({ id: "", name: "", description: "", features: "vip,tools,orbs" }); }}>Cancelar</button>}</div>
                    <div className="owner-member-list">{ownerEntitlementPlans.map(plan => <div className="data-row" key={plan.id}><span><b>{plan.name} · {plan.id}</b><small>{plan.description || "Sem descrição"} · {(plan.features || []).join(", ")}</small></span><span className="plan-actions"><button className="secondary-btn" onClick={() => { setEditingEntitlementPlanId(plan.id); setOwnerEntitlementDraft({ id: plan.id, name: plan.name, description: plan.description || "", features: (plan.features || []).join(",") }); }}>Editar</button><button className="secondary-btn" disabled={busy} onClick={async () => { setBusy(true); try { const result = await api<{ plans?: OwnerEntitlementPlan[] }>("/owner/entitlement-plans/" + encodeURIComponent(plan.id), token, { method: "PUT", body: JSON.stringify({ enabled: !plan.enabled }) }); setOwnerEntitlementPlans(result.plans || []); notify("Plano atualizado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao atualizar plano.", "error"); } finally { setBusy(false); } }}>{plan.enabled ? "Desativar" : "Ativar"}</button><button className="secondary-btn" disabled={busy} onClick={async () => { if (!window.confirm("Excluir o plano " + plan.name + "? Concessões já feitas continuam registradas.")) return; setBusy(true); try { const result = await api<{ plans?: OwnerEntitlementPlan[] }>("/owner/entitlement-plans/" + encodeURIComponent(plan.id), token, { method: "DELETE" }); setOwnerEntitlementPlans(result.plans || []); notify("Plano excluído.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Falha ao excluir plano.", "error"); } finally { setBusy(false); } }}>Excluir</button></span></div>)}</div>
                  </div>
                  <div className="content-card">
                    <h3>Conceder ou gerenciar acesso</h3>
                    <label className="field-label">ID Discord do usuário<input inputMode="numeric" value={ownerEntitlementUserId} maxLength={20} placeholder="Ex.: 123456789012345678" onChange={event => setOwnerEntitlementUserId(event.target.value.replace(/\D/g, ""))} /></label>
                    <div className="plan-actions"><button className="primary-btn" disabled={busy || !/^\d{17,20}$/.test(ownerEntitlementUserId)} onClick={async () => { setBusy(true); try { const result = await api<{ grants?: OwnerEntitlementGrant[] }>("/owner/users/" + encodeURIComponent(ownerEntitlementUserId) + "/entitlements", token); setOwnerEntitlementGrants(result.grants || []); notify("Acessos do usuário carregados.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível carregar o usuário.", "error"); } finally { setBusy(false); } }}>Buscar acessos</button></div>
                    <div className="form-grid">
                      <label className="field-label">Plano<select value={ownerGrantPlanId} onChange={event => setOwnerGrantPlanId(event.target.value)}><option value="">Selecione um plano</option>{ownerEntitlementPlans.filter(plan => plan.enabled).map(plan => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>
                      <label className="field-label">Duração (dias)<input type="number" min="1" max="3650" value={ownerGrantDays} disabled={ownerGrantPermanent} onChange={event => setOwnerGrantDays(event.target.value)} /></label>
                    </div>
                    <label className="security-master"><span><b>Acesso permanente</b><small>Não expira automaticamente.</small></span><input type="checkbox" checked={ownerGrantPermanent} onChange={event => setOwnerGrantPermanent(event.target.checked)} /></label>
                    <label className="field-label">Recursos específicos (opcional)<input value={ownerGrantFeatures} placeholder="Vazio = todos os recursos do plano" onChange={event => setOwnerGrantFeatures(event.target.value)} /></label>
                    <button className="primary-btn" disabled={busy || !/^\d{17,20}$/.test(ownerEntitlementUserId) || !ownerGrantPlanId || (!ownerGrantPermanent && (!Number.isInteger(Number(ownerGrantDays)) || Number(ownerGrantDays) < 1 || Number(ownerGrantDays) > 3650))} onClick={async () => { setBusy(true); try { const result = await api<{ grants?: OwnerEntitlementGrant[] }>("/owner/users/" + encodeURIComponent(ownerEntitlementUserId) + "/plans", token, { method: "POST", body: JSON.stringify({ planId: ownerGrantPlanId, days: ownerGrantPermanent ? null : Number(ownerGrantDays), permanent: ownerGrantPermanent, features: ownerGrantFeatures.trim() ? ownerGrantFeatures.split(",").map(value => value.trim()).filter(Boolean) : undefined }) }); setOwnerEntitlementGrants(result.grants || []); setOwnerGrantFeatures(""); notify("Acesso concedido diretamente ao Discord do usuário.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível conceder o acesso.", "error"); } finally { setBusy(false); } }}>Conceder acesso</button>
                    <div className="owner-member-list">
                      {ownerEntitlementGrants.map(grant => <div className="data-row" key={grant.id}>
                        <span><b>{grant.planName || grant.planId || grant.type} · {grant.status}</b><small>{(grant.features || []).join(", ") || "Sem recursos"} · {grant.permanent ? "Permanente" : grant.expiresAt ? "Expira " + new Date(grant.expiresAt).toLocaleDateString("pt-BR") : "Sem validade registrada"}</small></span>
                        {grant.type === "plan" && <span className="plan-actions"><button className="secondary-btn" disabled={busy || grant.status === "revoked"} onClick={async () => { setBusy(true); try { const result = await api<{ grants?: OwnerEntitlementGrant[] }>("/owner/users/" + encodeURIComponent(ownerEntitlementUserId) + "/plans/" + encodeURIComponent(grant.id) + "/renew", token, { method: "POST", body: JSON.stringify({ days: Number(ownerGrantDays) || 30, permanent: ownerGrantPermanent }) }); setOwnerEntitlementGrants(result.grants || []); notify("Acesso renovado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível renovar o acesso.", "error"); } finally { setBusy(false); } }}>Renovar</button><button className="secondary-btn" disabled={busy || grant.status === "revoked"} onClick={async () => { if (!window.confirm("Revogar este acesso?")) return; setBusy(true); try { const result = await api<{ grants?: OwnerEntitlementGrant[] }>("/owner/users/" + encodeURIComponent(ownerEntitlementUserId) + "/plans/" + encodeURIComponent(grant.id), token, { method: "DELETE" }); setOwnerEntitlementGrants(result.grants || []); notify("Acesso revogado.", "success"); } catch (error) { notify(error instanceof Error ? error.message : "Não foi possível revogar o acesso.", "error"); } finally { setBusy(false); } }}>Revogar</button></span>}
                      </div>)}
                    </div>
                  </div>
                </section>
              )}

              {ownerTab === "members" && (
                <section className="owner-section">
                  <div className="owner-section-heading">
                    <div>
                      <h3>Membros autorizados</h3>
                      <p>Adicione ao servidor somente pessoas que já autorizaram a integração Discord.</p>
                    </div>
                  </div>

                  <div className="content-card">
                    <h3>Configuração do servidor</h3>
                    <label className="field-label">
                      Servidor de destino
                      <select value={memberTargetGuild} onChange={event => setMemberTargetGuild(event.target.value)}>
                        <option value="">Selecione um servidor</option>
                        {(ownerGuilds.servers || []).map(server => (
                          <option key={server.id} value={server.id}>{server.name}</option>
                        ))}
                      </select>
                    </label>

                    {memberTargetGuild && (
                      <div className="owner-auto-role">
                        <label className="field-label">
                          Cargo automático para os membros adicionados
                          <select value={ownerAutoRoleId} onChange={event => setOwnerAutoRoleId(event.target.value)}>
                            <option value="">Não atribuir cargo automaticamente</option>
                            {ownerAutoRoleOptions.map(role => (
                              <option key={role.id} value={role.id}>@{role.name}</option>
                            ))}
                          </select>
                        </label>
                        <button className="primary-btn" disabled={busy} onClick={() => void saveOwnerAutoRole()}>
                          Salvar cargo deste servidor
                        </button>
                        <p className="card-help">O Gojo precisa ter Gerenciar Cargos e estar acima do cargo escolhido.</p>
                      </div>
                    )}

                    <div className="owner-member-list">
                      {(ownerMembers.members || []).length ? ownerMembers.members?.map(member => (
                        <label className="security-master" key={member.id}>
                          <span><b>{member.username}</b><small>{member.id}</small></span>
                          <input
                            type="checkbox"
                            checked={selectedMemberIds.includes(member.id)}
                            onChange={event => setSelectedMemberIds(current =>
                              event.target.checked
                                ? [...current, member.id]
                                : current.filter(id => id !== member.id)
                            )}
                          />
                        </label>
                      )) : (
                        <p className="muted">
                          Nenhum membro autorizou a integração ainda. Eles precisam entrar no Dashboard com o Discord e aceitar os escopos solicitados.
                        </p>
                      )}
                    </div>
                    <div className="owner-member-actions">
                      <span>{selectedMemberIds.length} selecionado(s) · limite de 50 por operação</span>
                      <button
                        className="primary-btn"
                        disabled={busy || !memberTargetGuild || !selectedMemberIds.length || selectedMemberIds.length > 50}
                        onClick={() => void joinAuthorizedMembers()}
                      >
                        {busy ? "Adicionando..." : "Adicionar selecionados"}
                      </button>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {["invites", "birthdays", "afk", "reminders", "suggestions", "adminNotes", "serverGoals", "memberStats", "translation", "nicknameControl", "calendar", "fileHub", "adminPolls", "reviews", "contentApproval", "surveys", "recognition", "knowledgeBase", "temporaryAccess", "automatedReports"].includes(page) && selected && session && (
            <CommunityModulesPage
              guildId={selected.id}
              apiUrl={CONFIG.apiUrl}
              token={session.access_token}
              page={page}
              channels={serverOptions?.channels || []}
            />
          )}

          {page === "support" && (
            <div className="content-card">
              <CircleHelp size={30} />

              <h2>Central de suporte</h2>

              <p className="card-help">
                Entre no servidor oficial de suporte do ZYPhor.
              </p>

              <a
                className="primary-btn inline-btn"
                href={CONFIG.supportUrl}
                target="_blank"
                rel="noreferrer"
              >
                Abrir comunidade
                <ArrowUpRight size={16} />
              </a>
            </div>
          )}

          {notice && (
            <div className={`toast ${notice.kind}`}>
              {notice.kind === "success"
                ? <Check size={17} />
                : <Activity size={17} />}

              {notice.message}

              <button onClick={() => setNotice(null)}>
                <X size={16} />
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function Toggle({ checked, onChange, disabled = false }: { checked: boolean; onChange: (value: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={checked} className={`toggle-switch ${checked ? "on" : "off"}`} disabled={disabled} onClick={() => onChange(!checked)}>
      <span />
      <b>{checked ? "ATIVO" : "OFF"}</b>
    </button>
  );
}

function NavButton({
  active,
  icon,
  onClick,
  children
}: {
  active: boolean;
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      className={`nav-item ${active ? "active" : ""}`}
      onClick={onClick}
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

function Stat({
  icon,
  label,
  value
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <small>{label}</small>
      <strong>{value}</strong>
    </div>
  );
}

function ServerGrid({
  servers,
  onSelect,
  empty
}: {
  servers: ServerInfo[];
  onSelect: (server: ServerInfo) => void;
  empty: string;
}) {
  if (!servers.length) {
    return (
      <Empty
        title="Nenhum servidor encontrado"
        detail={empty}
      />
    );
  }

  return (
    <div className="server-grid">
      {servers.map(server => (
        <button
          className="server-card"
          key={server.id}
          onClick={() => onSelect(server)}
        >
          <div className="server-icon">
            {server.icon
              ? <img src={avatarUrl(server)} alt="" />
              : <Server size={23} />}
          </div>

          <span>
            <b>{server.name}</b>

            <small>
              {server.memberCount
                ? `${server.memberCount.toLocaleString("pt-BR")} membros`
                : "Servidor Discord"}
            </small>
          </span>

          <ArrowUpRight size={17} />
        </button>
      ))}
    </div>
  );
}

function Empty({
  title,
  detail
}: {
  title: string;
  detail: string;
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Server size={24} />
      </div>

      <b>{title}</b>
      <p>{detail}</p>
    </div>
  );
}

function PlanCard({
  title,
  price,
  detail,
  features,
  featured,
  onBuy,
  disabled
}: {
  title: string;
  price: string;
  detail: string;
  features: string[];
  featured?: boolean;
  onBuy?: () => void;
  disabled?: boolean;
}) {
  return (
    <article
      className={`plan-card ${featured ? "featured" : ""}`}
    >
      {featured && (
        <span className="popular-tag">
          MAIS ESCOLHIDO
        </span>
      )}

      <h3>{title}</h3>
      <strong className="plan-price">{price}</strong>
      <p>{detail}</p>

      <ul>
        {features.map(item => (
          <li key={item}>
            <Check size={15} />
            {item}
          </li>
        ))}
      </ul>

      {onBuy && (
        <button
          className={featured ? "primary-btn" : "ghost-btn"}
          onClick={onBuy}
          disabled={disabled}
        >
          Gerar Pix
        </button>
      )}
    </article>
  );
}

export default App;
