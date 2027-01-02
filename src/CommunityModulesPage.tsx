import { useCallback, useEffect, useMemo, useState } from "react";

type Channel = { id: string; name: string };
type ModuleConfig = { enabled: boolean; channelId: string | null; settings: Record<string, unknown> };
type Props = { guildId: string; apiUrl: string; token: string; page: string; channels: Channel[] };

const MODULES: Record<string, { name: string; description: string; fields: string[] }> = {
  invites: { name: "Rastreamento de convites", description: "Acompanhe convites utilizados e atribua entradas aos seus criadores.", fields: ["Canal de registro", "Mensagem de entrada"] },
  birthdays: { name: "Aniversários", description: "Organize aniversários e avisos da comunidade.", fields: ["Canal de avisos", "Formato da data"] },
  afk: { name: "Sistema AFK", description: "Permita que membros informem ausência e recebam aviso quando mencionados.", fields: ["Mensagem padrão", "Avisar ao mencionar"] },
  reminders: { name: "Lembretes", description: "Configure lembretes recorrentes e avisos agendados.", fields: ["Fuso horário", "Canal padrão"] },
  suggestions: { name: "Sugestões privadas", description: "Receba sugestões de membros em um canal privado da equipe.", fields: ["Cargo da equipe", "Permitir resposta anônima"] },
  adminNotes: { name: "Notas administrativas", description: "Guarde observações internas sobre membros e ocorrências.", fields: ["Cargo autorizado", "Canal de auditoria"] },
  serverGoals: { name: "Metas do servidor", description: "Defina metas comunitárias e acompanhe o progresso.", fields: ["Meta de membros", "Texto de conclusão"] },
  memberStats: { name: "Estatísticas pessoais", description: "Disponibilize aos membros um resumo das próprias atividades.", fields: ["Exibir mensagens", "Exibir tempo em voz"] },
  translation: { name: "Tradução automática", description: "Defina idiomas e canais elegíveis para tradução.", fields: ["Idioma de destino", "Idiomas permitidos"] },
  nicknameControl: { name: "Controle de apelidos", description: "Configure regras e permissões para apelidos.", fields: ["Tamanho máximo", "Cargo autorizado"] },
  calendar: { name: "Calendário do servidor", description: "Centralize eventos e compromissos da comunidade.", fields: ["Fuso horário", "Canal de eventos"] },
  fileHub: { name: "Central de arquivos", description: "Organize documentos e materiais compartilhados.", fields: ["Cargo autorizado", "Tipos de arquivo permitidos"] },
  adminPolls: { name: "Votações administrativas", description: "Crie votações internas com acesso controlado.", fields: ["Cargo votante", "Duração padrão"] },
  reviews: { name: "Avaliações", description: "Receba avaliações e feedbacks da comunidade.", fields: ["Canal de avaliações", "Exigir comentário"] },
  contentApproval: { name: "Aprovação de conteúdo", description: "Encaminhe conteúdo para revisão antes da publicação.", fields: ["Cargo revisor", "Canal de revisão"] },
  surveys: { name: "Pesquisas de satisfação", description: "Crie pesquisas para entender a experiência dos membros.", fields: ["Canal de respostas", "Permitir resposta anônima"] },
  recognition: { name: "Reconhecimento de membros", description: "Configure destaques e reconhecimentos da comunidade.", fields: ["Cargo de destaque", "Canal de publicação"] },
  knowledgeBase: { name: "Base de conhecimento / FAQ", description: "Organize respostas e orientações frequentes.", fields: ["Canal de consulta", "Cargo editor"] },
  temporaryAccess: { name: "Acesso temporário", description: "Gerencie concessões temporárias de acesso e cargos.", fields: ["Cargo autorizado", "Canal de auditoria"] },
  automatedReports: { name: "Relatórios automáticos", description: "Configure relatórios periódicos de atividade do servidor.", fields: ["Frequência", "Canal de relatórios"] }
};

const DEFAULT_CONFIG: ModuleConfig = { enabled: false, channelId: null, settings: {} };

export default function CommunityModulesPage({ guildId, apiUrl, token, page, channels }: Props) {
  const meta = MODULES[page];
  const [config, setConfig] = useState<ModuleConfig>(DEFAULT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const endpoint = useMemo(() => apiUrl.replace(/\\/+$/, "") + "/api/servers/" + guildId + "/community-modules", [apiUrl, guildId]);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(endpoint, { headers: { Authorization: "Bearer " + token, Accept: "application/json" }, cache: "no-store" });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Não foi possível carregar a configuração.");
      setConfig(data.modules?.[page] || DEFAULT_CONFIG);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao carregar módulo.");
    } finally {
      setLoading(false);
    }
  }, [endpoint, token, page]);

  useEffect(() => { void load(); }, [load]);

  const save = async () => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(endpoint + "/" + page, {
        method: "PUT",
        headers: { Authorization: "Bearer " + token, "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(config)
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Não foi possível salvar.");
      setConfig(data.module || config);
      setNotice("Configurações salvas com sucesso.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar módulo.");
    } finally {
      setSaving(false);
    }
  };

  if (!meta) return null;

  return (
    <section className="module-page">
      <div className="section-heading">
        <div><h2>{meta.name}</h2><p>{meta.description}</p></div>
        <span className="plan-pill">CONFIGURAÇÃO DO SERVIDOR</span>
      </div>
      {loading ? <div className="content-card"><p>Carregando configurações...</p></div> : (
        <div className="content-card">
          <div className="security-master">
            <div><h3>Ativar módulo</h3><p className="card-help">Quando desativado, as funções deste módulo devem permanecer inativas neste servidor.</p></div>
            <button type="button" role="switch" aria-checked={config.enabled} className={"toggle-switch " + (config.enabled ? "on" : "off")} onClick={() => setConfig(current => ({ ...current, enabled: !current.enabled }))}><span /><b>{config.enabled ? "ATIVO" : "OFF"}</b></button>
          </div>
          <label className="field-label">Canal principal
            <select value={config.channelId || ""} onChange={event => setConfig(current => ({ ...current, channelId: event.target.value || null }))}>
              <option value="">Não definido</option>
              {channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}
            </select>
          </label>
          <div className="section-heading"><div><h3>Opções do módulo</h3><p>As opções são salvas separadamente para este servidor.</p></div></div>
          {meta.fields.map((field, index) => {
            const key = "option" + (index + 1);
            const value = config.settings?.[key];
            return <label className="field-label" key={key}>{field}
              <input value={typeof value === "string" ? value : value == null ? "" : String(value)} onChange={event => setConfig(current => ({ ...current, settings: { ...current.settings, [key]: event.target.value } }))} placeholder={"Configurar " + field.toLowerCase()} />
            </label>;
          })}
          {error && <p className="notice error">{error}</p>}
          {notice && <p className="notice success">{notice}</p>}
          <button className="primary-btn" onClick={() => void save()} disabled={saving}>{saving ? "Salvando..." : "Salvar configurações"}</button>
        </div>
      )}
      {!loading && error && <div className="content-card"><p className="notice error">{error}</p><button className="ghost-btn" onClick={() => void load()}>Tentar novamente</button></div>}
    </section>
  );
}
