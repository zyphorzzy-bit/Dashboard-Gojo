import { useEffect, useMemo, useState } from "react";
import { Film, Plus, RefreshCw, Save, Trash2, Link2, FolderPlus } from "lucide-react";

type GifItem = { id: string; label: string; url: string };
type GifCategory = { key: string; name: string; items: GifItem[] };

const API = "https://gojo-zyphor.fadehost.app/api";
const PRESETS = ["tapa", "abraco", "soco", "carinho", "danca", "comemorar", "chorar", "rir"];

function makeId() {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "gif-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
}

function slug(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

export default function GifManager({ token, onNotice }: {
  token: string;
  onNotice: (message: string, kind?: "success" | "error" | "info") => void;
}) {
  const [categories, setCategories] = useState<GifCategory[]>([]);
  const [selectedKey, setSelectedKey] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [gifLabel, setGifLabel] = useState("");
  const [gifUrl, setGifUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const selected = useMemo(
    () => categories.find(category => category.key === selectedKey) || null,
    [categories, selectedKey]
  );

  async function request(path: string, init: RequestInit = {}) {
    const response = await fetch(API + path, {
      ...init,
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json",
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers
      },
      cache: "no-store"
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || result.error) throw new Error(result.error || "Falha ao comunicar com o Gojo.");
    return result;
  }

  async function load() {
    setLoading(true);
    try {
      const result = await request("/owner/gifs");
      const list = Array.isArray(result.categories) ? result.categories : [];
      setCategories(list);
      setSelectedKey(current => list.some((item: GifCategory) => item.key === current) ? current : list[0]?.key || "");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível carregar a Central de GIFs.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, [token]);

  async function save(next: GifCategory[]) {
    setSaving(true);
    try {
      const result = await request("/owner/gifs", {
        method: "PUT",
        body: JSON.stringify({ categories: next })
      });
      const saved = Array.isArray(result.categories) ? result.categories : next;
      setCategories(saved);
      if (!saved.some((item: GifCategory) => item.key === selectedKey)) setSelectedKey(saved[0]?.key || "");
      onNotice("Central de GIFs salva no Gojo.", "success");
    } catch (error) {
      onNotice(error instanceof Error ? error.message : "Não foi possível salvar os GIFs.", "error");
    } finally {
      setSaving(false);
    }
  }

  function addCategory() {
    const name = categoryName.trim();
    const key = slug(name);
    if (!name || key.length < 2) return onNotice("Digite um nome válido para a categoria.", "error");
    if (categories.some(item => item.key === key)) return onNotice("Essa categoria já existe.", "error");
    const next = [...categories, { key, name, items: [] }];
    setCategories(next);
    setSelectedKey(key);
    setCategoryName("");
    void save(next);
  }

  function addGif() {
    if (!selected) return onNotice("Selecione uma categoria primeiro.", "error");
    const label = gifLabel.trim();
    const url = gifUrl.trim();
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error();
    } catch {
      return onNotice("Cole um link HTTPS válido para o GIF.", "error");
    }
    if (!label) return onNotice("Dê um nome para identificar esse GIF.", "error");
    const next = categories.map(category => category.key === selected.key
      ? { ...category, items: [...category.items, { id: makeId(), label, url }] }
      : category);
    setCategories(next);
    setGifLabel("");
    setGifUrl("");
    void save(next);
  }

  function removeGif(id: string) {
    if (!selected) return;
    const next = categories.map(category => category.key === selected.key
      ? { ...category, items: category.items.filter(item => item.id !== id) }
      : category);
    setCategories(next);
    void save(next);
  }

  function renameCategory() {
    if (!selected) return;
    const name = categoryName.trim();
    const key = slug(name);
    if (!name || key.length < 2) return onNotice("Digite um nome válido.", "error");
    if (categories.some(item => item.key === key && item.key !== selected.key)) return onNotice("Já existe uma categoria com esse nome.", "error");
    const next = categories.map(item => item.key === selected.key ? { ...item, key, name } : item);
    setCategories(next);
    setSelectedKey(key);
    setCategoryName("");
    void save(next);
  }

  function removeCategory() {
    if (!selected) return;
    const next = categories.filter(item => item.key !== selected.key);
    setCategories(next);
    setSelectedKey(next[0]?.key || "");
    void save(next);
  }

  return (
    <div className="gif-manager">
      <div className="section-heading">
        <div>
          <h2><Film size={21} style={{ verticalAlign: "middle", marginRight: 8 }} />Central de GIFs</h2>
          <p>Cadastre vários GIFs por ação. Cada comando usa somente os GIFs da própria categoria.</p>
        </div>
        <button className="ghost-btn" onClick={() => void load()} disabled={loading || saving}>
          <RefreshCw size={15} /> Atualizar
        </button>
      </div>

      <div className="content-card">
        <h3>Categorias de ações</h3>
        <p className="card-help">Cada categoria mantém sua própria coleção. Você pode adicionar quantos GIFs precisar, respeitando o limite técnico.</p>
        {loading ? <p className="muted">Carregando GIFs...</p> : (
          <>
            <label className="field-label">Categoria selecionada
              <select value={selectedKey} onChange={event => setSelectedKey(event.target.value)}>
                <option value="">Selecione uma categoria</option>
                {categories.map(category => <option key={category.key} value={category.key}>{category.name} · {category.items.length} GIF(s)</option>)}
              </select>
            </label>
            {selected && (
              <div className="gif-category-actions">
                <span className="muted">Identificador: <code>{selected.key}</code></span>
                <button className="danger-btn" onClick={removeCategory} disabled={saving}><Trash2 size={14}/> Excluir categoria</button>
              </div>
            )}
            <div className="form-grid">
              <label className="field-label">Nova categoria
                <input value={categoryName} onChange={event => setCategoryName(event.target.value)} placeholder="Ex.: comemorar, abraço, tapa..." maxLength={40}/>
              </label>
              <div className="gif-category-actions">
                <button className="primary-btn" onClick={addCategory} disabled={saving || !categoryName.trim()}><FolderPlus size={15}/> Criar categoria</button>
                {selected && <button className="ghost-btn" onClick={renameCategory} disabled={saving || !categoryName.trim()}>Renomear atual</button>}
              </div>
            </div>
            {!categories.length && <p className="muted">Nenhuma categoria cadastrada. Crie a primeira acima.</p>}
          </>
        )}
      </div>

      {selected && (
        <div className="content-card">
          <div className="section-heading">
            <div><h3>GIFs de {selected.name}</h3><p className="card-help">Os GIFs adicionados aqui não serão usados em outras ações.</p></div>
            <span className="plan-pill">{selected.items.length} / 50</span>
          </div>
          <div className="form-grid">
            <label className="field-label">Nome para identificar
              <input value={gifLabel} onChange={event => setGifLabel(event.target.value)} placeholder="Ex.: Tapa engraçado" maxLength={60}/>
            </label>
            <label className="field-label">Link HTTPS do GIF
              <input value={gifUrl} onChange={event => setGifUrl(event.target.value)} placeholder="https://...gif" />
            </label>
          </div>
          {gifUrl.startsWith("https://") && <div className="gif-preview"><img src={gifUrl} alt="Prévia do GIF" onError={event => { event.currentTarget.style.display = "none"; }}/><span>Pré-visualização do link</span></div>}
          <button className="primary-btn" onClick={addGif} disabled={saving || !gifLabel.trim() || !gifUrl.trim() || selected.items.length >= 50}><Plus size={16}/> Adicionar GIF nesta categoria</button>
          <div className="gif-list">
            {selected.items.map(item => (
              <div className="gif-item" key={item.id}>
                <img src={item.url} alt={item.label} loading="lazy"/>
                <div className="gif-item-info"><b>{item.label}</b><small title={item.url}>{item.url}</small></div>
                <button className="danger-btn" title="Remover GIF" onClick={() => removeGif(item.id)} disabled={saving}><Trash2 size={15}/></button>
              </div>
            ))}
            {!selected.items.length && <p className="muted">Ainda não há GIFs nesta categoria.</p>}
          </div>
        </div>
      )}

      <div className="content-card">
        <h3>Atalhos de categorias</h3>
        <p className="card-help">Nomes comuns para começar. Cada um vira uma categoria independente.</p>
        <div className="gif-presets">
          {PRESETS.filter(name => !categories.some(category => category.key === name)).map(name => (
            <button className="ghost-btn" key={name} onClick={() => { const next = [...categories, { key: name, name: name.charAt(0).toUpperCase() + name.slice(1), items: [] }]; setCategories(next); setSelectedKey(name); void save(next); }} disabled={saving}>
              <Plus size={14}/> {name}
            </button>
          ))}
        </div>
        <p className="card-help">O cadastro salva na configuração global do Gojo em JSON. Somente o proprietário global pode editar.</p>
        <button className="primary-btn" onClick={() => void save(categories)} disabled={saving || loading}><Save size={16}/> {saving ? "Salvando..." : "Salvar alterações"}</button>
      </div>
    </div>
  );
}
