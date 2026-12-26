import { useEffect, useState } from "react";

type Question = { id: string; label: string; description: string; placeholder: string; style: "short" | "paragraph"; required: boolean };
type Template = { id: string; name: string; description: string; emoji: string; submitRoleIds: string[]; questions: Question[]; createdAt?: string; updatedAt?: string };
type RecordItem = { id: string; templateName: string; userId: string; userTag: string; submittedAt: string; answers: Array<{ question: string; answer: string }> };
type Payload = { enabled: boolean; channelId: string | null; panelChannelId: string | null; panelMessageId: string | null; templates: Template[]; history: RecordItem[] };
type Option = { id: string; name: string };

const blankQuestion = (): Question => ({ id: crypto.randomUUID().slice(0, 12), label: "", description: "", placeholder: "", style: "short", required: true });
const blankTemplate = (): Template => ({ id: crypto.randomUUID(), name: "", description: "", emoji: "📋", submitRoleIds: [], questions: [blankQuestion()] });
const empty: Payload = { enabled: false, channelId: null, panelChannelId: null, panelMessageId: null, templates: [], history: [] };

async function request<T>(path: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`https://gojo-zyphor.fadehost.app/api${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", ...(init.body ? { "Content-Type": "application/json" } : {}), ...init.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) throw new Error(data.error || `Erro ${response.status}`);
  return data as T;
}

export default function ReportsPage({ serverId, token, notify }: { serverId: string | null; token: string; notify: (message: string, kind?: "success" | "error" | "info") => void }) {
  const [config, setConfig] = useState<Payload>(empty);
  const [channels, setChannels] = useState<Option[]>([]);
  const [roles, setRoles] = useState<Option[]>([]);
  const [draft, setDraft] = useState<Template | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!serverId || !token) return;
    let active = true;
    request<{ reports?: Payload; channels?: Option[]; roles?: Option[] }>(`/servers/${encodeURIComponent(serverId)}/reports`, token)
      .then(data => {
        if (!active) return;
        setConfig({ ...empty, ...(data.reports || {}) });
        setChannels(data.channels || []);
        setRoles(data.roles || []);
      })
      .catch(error => { if (active) notify(error.message || "Não foi possível carregar os relatórios.", "error"); });
    return () => { active = false; };
  }, [serverId, token, notify]);

  async function save(next: Payload) {
    if (!serverId) return;
    setBusy(true);
    try {
      const result = await request<{ reports: Payload }>(`/servers/${encodeURIComponent(serverId)}/reports`, token, { method: "PUT", body: JSON.stringify({ enabled: next.enabled, channelId: next.channelId, panelChannelId: next.panelChannelId, templates: next.templates }) });
      setConfig({ ...empty, ...(result.reports || next) });
      setDraft(null);
      notify("Central de Relatórios salva.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Falha ao salvar.", "error"); }
    finally { setBusy(false); }
  }

  async function publish() {
    if (!serverId || !config.enabled || !config.templates.length || !(config.panelChannelId || config.channelId)) return;
    setBusy(true);
    try {
      const result = await request<{ channelId: string; messageId: string }>(`/servers/${encodeURIComponent(serverId)}/reports/publish`, token, { method: "POST", body: JSON.stringify({ channelId: config.panelChannelId || config.channelId }) });
      setConfig(current => ({ ...current, panelChannelId: result.channelId, panelMessageId: result.messageId }));
      notify("Painel de relatórios publicado no Discord.", "success");
    } catch (error) { notify(error instanceof Error ? error.message : "Falha ao publicar.", "error"); }
    finally { setBusy(false); }
  }

  if (!serverId) return <div className="content-card"><h3>Central de Relatórios</h3><p className="card-help">Selecione um servidor para configurar os relatórios.</p></div>;

  return <div>
    <div className="section-heading"><div><h2>Central de Relatórios</h2><p>Crie modelos personalizados e centralize os registros da equipe deste servidor.</p></div></div>
    <div className="content-card">
      <div className="security-master"><div><h3>Central ativada</h3><p className="card-help">Permite que a equipe selecione um modelo no painel publicado pelo Gojo.</p></div><button className={config.enabled ? "primary-btn" : "ghost-btn"} disabled={busy} onClick={() => void save({ ...config, enabled: !config.enabled })}>{busy ? "Salvando..." : config.enabled ? "Desativar central" : "Ativar central"}</button></div>
      <label className="field-label">Canal que recebe os relatórios enviados<select value={config.channelId || ""} onChange={event => setConfig(current => ({ ...current, channelId: event.target.value || null }))}><option value="">Selecione um canal</option>{channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
      <label className="field-label">Canal onde o painel será publicado<select value={config.panelChannelId || ""} onChange={event => setConfig(current => ({ ...current, panelChannelId: event.target.value || null }))}><option value="">Usar canal de recebimento</option>{channels.map(channel => <option key={channel.id} value={channel.id}>#{channel.name}</option>)}</select></label>
      <div className="security-savebar"><span>Configuração independente por servidor.</span><button className="primary-btn" disabled={busy} onClick={() => void save(config)}>Salvar configuração</button></div>
    </div>

    <div className="content-card">
      <div className="security-master"><div><h3>Modelos de relatório ({config.templates.length}/25)</h3><p className="card-help">Crie modelos para advertências, punições, banimentos, suporte ou qualquer processo da sua equipe.</p></div><button className="primary-btn" disabled={config.templates.length >= 25} onClick={() => setDraft(blankTemplate())}>Novo modelo</button></div>
      {config.templates.length === 0 ? <p className="card-help">Nenhum modelo criado ainda.</p> : config.templates.map(template => <div className="security-savebar" key={template.id}><span><strong>{template.emoji} {template.name}</strong><small>{template.questions.length} pergunta(s) · {template.submitRoleIds.length ? "Com restrição de cargo" : "Equipe liberada"}</small></span><div><button className="ghost-btn" onClick={() => setDraft(JSON.parse(JSON.stringify(template)))}>Editar</button> <button className="danger-btn" onClick={() => { if (confirm("Excluir este modelo?")) void save({ ...config, templates: config.templates.filter(item => item.id !== template.id) }); }}>Excluir</button></div></div>)}
    </div>

    {draft && <div className="content-card">
      <div className="security-master"><h3>{config.templates.some(item => item.id === draft.id) ? "Editar modelo" : "Novo modelo"}</h3><button className="ghost-btn" onClick={() => setDraft(null)}>Cancelar</button></div>
      <label className="field-label">Nome do relatório<input maxLength={80} value={draft.name} onChange={event => setDraft(current => current ? { ...current, name: event.target.value } : current)} placeholder="Ex.: Registro de punição" /></label>
      <label className="field-label">Emoji<input maxLength={16} value={draft.emoji} onChange={event => setDraft(current => current ? { ...current, emoji: event.target.value } : current)} /></label>
      <label className="field-label">Descrição<textarea maxLength={300} value={draft.description} onChange={event => setDraft(current => current ? { ...current, description: event.target.value } : current)} placeholder="Explique quando este relatório deve ser usado." /></label>
      <div className="field-label"><span>Quem pode preencher</span><div className="report-role-list">{roles.length ? roles.map(role => <label className="report-role-option" key={role.id}><input type="checkbox" checked={draft.submitRoleIds.includes(role.id)} onChange={event => setDraft(current => current ? { ...current, submitRoleIds: event.target.checked ? [...current.submitRoleIds, role.id].slice(0, 20) : current.submitRoleIds.filter(id => id !== role.id) } : current)} /> <span>@{role.name}</span></label>) : <small>Nenhum cargo disponível neste servidor.</small>}</div><small>Se nenhum cargo for selecionado, qualquer membro poderá enviar. Selecione os cargos tocando nas opções.</small></div>
      <h3>Perguntas ({draft.questions.length}/5)</h3>
      {draft.questions.map((question, index) => <div className="content-card" key={question.id}>
        <div className="security-master"><strong>Pergunta {index + 1}</strong><button className="danger-btn" disabled={draft.questions.length <= 1} onClick={() => setDraft(current => current ? { ...current, questions: current.questions.filter(item => item.id !== question.id) } : current)}>Remover</button></div>
        <label className="field-label">Pergunta<input maxLength={45} value={question.label} onChange={event => setDraft(current => current ? { ...current, questions: current.questions.map(item => item.id === question.id ? { ...item, label: event.target.value } : item) } : current)} placeholder="Ex.: Qual foi o motivo?" /></label>
        <label className="field-label">Orientação (opcional)<input maxLength={100} value={question.description} onChange={event => setDraft(current => current ? { ...current, questions: current.questions.map(item => item.id === question.id ? { ...item, description: event.target.value } : item) } : current)} placeholder="Explique o que deve ser informado." /></label>
        <label className="field-label">Exemplo de resposta<input maxLength={100} value={question.placeholder} onChange={event => setDraft(current => current ? { ...current, questions: current.questions.map(item => item.id === question.id ? { ...item, placeholder: event.target.value } : item) } : current)} /></label>
        <label className="field-label">Formato<select value={question.style} onChange={event => setDraft(current => current ? { ...current, questions: current.questions.map(item => item.id === question.id ? { ...item, style: event.target.value as "short" | "paragraph" } : item) } : current)}><option value="short">Resposta curta</option><option value="paragraph">Resposta longa</option></select></label>
        <label className="field-label"><input type="checkbox" checked={question.required} onChange={event => setDraft(current => current ? { ...current, questions: current.questions.map(item => item.id === question.id ? { ...item, required: event.target.checked } : item) } : current)} /> Obrigatória</label>
      </div>)}
      <button className="ghost-btn" disabled={draft.questions.length >= 5} onClick={() => setDraft(current => current ? { ...current, questions: [...current.questions, blankQuestion()] } : current)}>Adicionar pergunta</button>
      <p className="card-help">O Discord permite até 5 campos por formulário. Cada modelo pode ter perguntas e orientações diferentes.</p>
      <div className="security-savebar"><span>As alterações só entram no painel após salvar e publicar novamente.</span><button className="primary-btn" disabled={busy || !draft.name.trim() || draft.questions.some(question => !question.label.trim())} onClick={() => { const templates = config.templates.some(item => item.id === draft.id) ? config.templates.map(item => item.id === draft.id ? draft : item) : [...config.templates, draft]; void save({ ...config, templates }); }}>Salvar modelo</button></div>
    </div>}

    <div className="content-card">
      <h3>Publicar painel no Discord</h3><p className="card-help">O Gojo publica um menu para a equipe escolher o tipo de relatório. Ative a central, escolha o canal e crie ao menos um modelo. Se alterar os modelos depois, publique novamente para atualizar o menu.</p>
      <button className="primary-btn" disabled={busy || !config.enabled || !config.templates.length || !(config.panelChannelId || config.channelId)} onClick={() => void publish()}>{busy ? "Processando..." : "Publicar / atualizar painel"}</button>
      {config.panelMessageId && <p className="card-help">Último painel publicado: <code>{config.panelMessageId}</code></p>}
    </div>

    <div className="content-card">
      <h3>Histórico de envios ({config.history.length})</h3>
      {config.history.length === 0 ? <p className="card-help">Os relatórios enviados aparecerão aqui.</p> : config.history.slice(0, 50).map(record => <details key={record.id} className="history-item"><summary><strong>{record.templateName}</strong> · {record.userTag} · {new Date(record.submittedAt).toLocaleString("pt-BR")}</summary>{record.answers.map((answer, index) => <p key={index}><strong>{answer.question}</strong><br />{answer.answer || "Não informado"}</p>)}</details>)}
    </div>
  </div>;
}
