'use strict';

const PARENTS = [
  { value: 'boost',     label: 'Boost',      icon: '⚡', desc: 'Recomendado · incluido en Moodle' },
  { value: 'classic',   label: 'Classic',    icon: '📋', desc: 'Legacy · incluido en Moodle' },
  { value: 'moove',     label: 'Moove',      icon: '🎯', desc: 'Popular · 3rd party' },
  { value: 'adaptable', label: 'Adaptable',  icon: '🔧', desc: 'Flexible · 3rd party' },
  { value: 'custom',    label: 'Otro...',    icon: '✏️', desc: 'Escribe el nombre' },
];

const SETTING_TYPES = [
  { value: 'color',    label: 'Color',        icon: '🎨' },
  { value: 'text',     label: 'Texto',        icon: '✏️' },
  { value: 'textarea', label: 'Área de texto', icon: '📝' },
  { value: 'checkbox', label: 'Casilla',      icon: '☑️' },
  { value: 'select',   label: 'Selector',     icon: '📋' },
  { value: 'image',    label: 'Imagen/Logo',  icon: '🖼️' },
];

class ThemeBuilder {
  constructor(container, onUpdate) {
    this.el       = container;
    this.onChange = onUpdate || (() => {});
    this.tabs     = [];
    this._tid     = 0;
    this._sid     = 0;
    this._render();
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  getData() {
    const checked = this.el.querySelector('input[name="parentTheme"]:checked');
    let parent = checked ? checked.value : 'boost';
    if (parent === 'custom') {
      const inp = this.el.querySelector('#tbCustomParent');
      parent = (inp ? inp.value : '').replace(/[^a-z0-9_]/gi, '') || 'boost';
    }
    return {
      parent,
      tabs: this.tabs.map(t => ({
        name:     t.name,
        label:    t.label,
        settings: t.settings.map(s => ({
          type:        s.type,
          name:        s.name,
          label:       s.label,
          default:     s.default,
          description: s.description,
          options:     s.options || '',
        })),
      })),
    };
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  _render() {
    this.el.innerHTML = `
      <div class="tb-section">
        <div class="tb-section-title">Tema padre <span class="tb-hint">Hereda estilos y plantillas</span></div>
        <div class="tb-parent-grid">${PARENTS.map(p => this._parentCardHtml(p)).join('')}</div>
        <div id="tbCustomParentRow" class="tb-custom-parent hidden">
          <input type="text" id="tbCustomParent" class="tb-input" placeholder="nombre_del_tema_padre" />
          <small>Nombre técnico del tema padre instalado en tu Moodle</small>
        </div>
      </div>

      <div class="tb-section">
        <div class="tb-section-header">
          <div>
            <div class="tb-section-title">Pestañas de configuración</div>
            <div class="tb-hint">Cada pestaña genera una página en el panel de administración del tema</div>
          </div>
          <button type="button" class="tb-btn-add" id="tbAddTab">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Añadir pestaña
          </button>
        </div>
        <div id="tbTabsList"></div>
        <div id="tbTabsEmpty" class="tb-empty-msg">
          Sin pestañas · Se generará un <code>settings.php</code> mínimo
        </div>
      </div>

      <div class="tb-section">
        <div class="tb-section-title">Archivos que se generarán</div>
        <div class="tb-file-tree" id="tbFileTree"></div>
      </div>
    `;

    this._bindRoot();
    this._renderTabs();
  }

  _parentCardHtml(p) {
    const checked = p.value === 'boost' ? 'checked' : '';
    const sel     = p.value === 'boost' ? 'tb-parent-selected' : '';
    return `
      <label class="tb-parent-card ${sel}">
        <input type="radio" name="parentTheme" value="${p.value}" ${checked} />
        <span class="tb-p-icon">${p.icon}</span>
        <span class="tb-p-name">${p.label}</span>
        <span class="tb-p-desc">${p.desc}</span>
      </label>`;
  }

  // ── Tabs ───────────────────────────────────────────────────────────────────

  _renderTabs() {
    const list  = this.el.querySelector('#tbTabsList');
    const empty = this.el.querySelector('#tbTabsEmpty');
    if (!list) return;

    empty.classList.toggle('hidden', this.tabs.length > 0);

    list.innerHTML = this.tabs.map(tab => this._tabHtml(tab)).join('');

    this.tabs.forEach(tab => this._bindTab(tab));
    this._renderFileTree();
  }

  _tabHtml(tab) {
    const settings = tab.settings.map(s => this._settingHtml(s)).join('');
    const opts = SETTING_TYPES.map(t =>
      `<option value="${t.value}">${t.icon} ${t.label}</option>`
    ).join('');

    return `
      <div class="tb-tab" data-tab-id="${tab.id}">
        <div class="tb-tab-header">
          <div class="tb-tab-fields">
            <div class="tb-field-group">
              <label class="tb-field-label">Nombre técnico</label>
              <input type="text" class="tb-input tb-tab-name" placeholder="general" value="${htmlesc(tab.name)}" />
            </div>
            <div class="tb-field-group">
              <label class="tb-field-label">Etiqueta visible</label>
              <input type="text" class="tb-input tb-tab-label" placeholder="Configuración general" value="${htmlesc(tab.label)}" />
            </div>
          </div>
          <button type="button" class="tb-icon-btn tb-remove-tab" title="Eliminar pestaña">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div class="tb-settings-list">
          ${settings}
          ${tab.settings.length === 0
            ? '<div class="tb-settings-empty">Sin campos · usa el botón de abajo para añadir</div>'
            : ''}
        </div>

        <div class="tb-add-setting-row">
          <select class="tb-input-sm tb-setting-type-select">${opts}</select>
          <button type="button" class="tb-btn-add-sm tb-add-setting">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Añadir campo
          </button>
        </div>
      </div>`;
  }

  _settingHtml(s) {
    const info = SETTING_TYPES.find(t => t.value === s.type) || { icon: '⚙️', label: s.type };

    const defaultField = (() => {
      if (s.type === 'color') {
        return `<div class="tb-field-group">
          <label class="tb-field-label">Color por defecto</label>
          <div class="tb-color-wrap">
            <input type="color" class="tb-color-picker tb-setting-default" value="${s.default || '#0f6cbf'}" />
            <input type="text" class="tb-input-sm tb-color-hex tb-setting-default-hex" value="${s.default || '#0f6cbf'}" placeholder="#0f6cbf" maxlength="7" />
          </div>
        </div>`;
      }
      if (s.type === 'checkbox') {
        return `<div class="tb-field-group">
          <label class="tb-field-label">Valor por defecto</label>
          <select class="tb-input-sm tb-setting-default">
            <option value="0" ${s.default !== '1' ? 'selected' : ''}>Desmarcado (0)</option>
            <option value="1" ${s.default === '1'  ? 'selected' : ''}>Marcado (1)</option>
          </select>
        </div>`;
      }
      if (s.type === 'image') {
        return `<div class="tb-field-group tb-image-note">
          <span>🖼️ Se generará un campo <code>admin_setting_configstoredfile</code></span>
        </div>`;
      }
      return `<div class="tb-field-group">
        <label class="tb-field-label">Valor por defecto</label>
        <input type="text" class="tb-input-sm tb-setting-default" placeholder="${s.type === 'textarea' ? 'CSS personalizado…' : 'valor'}" value="${htmlesc(s.default || '')}" />
      </div>`;
    })();

    const optionsField = s.type === 'select'
      ? `<div class="tb-field-group tb-full-row">
           <label class="tb-field-label">Opciones <span class="tb-hint">una por línea · formato: <code>valor|Etiqueta</code></span></label>
           <textarea class="tb-input-sm tb-setting-options" rows="3" placeholder="opcion1|Opción 1&#10;opcion2|Opción 2">${htmlesc(s.options || '')}</textarea>
         </div>`
      : '';

    return `
      <div class="tb-setting" data-setting-id="${s.id}">
        <div class="tb-setting-type-badge">
          <span>${info.icon}</span>
          <span class="tb-setting-type-name">${info.label}</span>
        </div>
        <div class="tb-setting-fields">
          <div class="tb-field-group">
            <label class="tb-field-label">Nombre técnico</label>
            <input type="text" class="tb-input-sm tb-setting-name" placeholder="nombre_campo" value="${htmlesc(s.name)}" />
          </div>
          <div class="tb-field-group">
            <label class="tb-field-label">Etiqueta</label>
            <input type="text" class="tb-input-sm tb-setting-label" placeholder="Etiqueta visible" value="${htmlesc(s.label)}" />
          </div>
          ${defaultField}
          <div class="tb-field-group">
            <label class="tb-field-label">Descripción</label>
            <input type="text" class="tb-input-sm tb-setting-desc" placeholder="Texto de ayuda" value="${htmlesc(s.description || '')}" />
          </div>
          ${optionsField}
        </div>
        <button type="button" class="tb-icon-btn tb-remove-setting" title="Eliminar campo">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>`;
  }

  // ── File tree ──────────────────────────────────────────────────────────────

  _renderFileTree() {
    const tree = this.el.querySelector('#tbFileTree');
    if (!tree) return;
    const data = this.getData();
    const { parent, tabs } = data;
    const all    = tabs.flatMap(t => t.settings);
    const colors = all.filter(s => s.type === 'color').length;
    const total  = all.length;
    const t = (icon, name, note = '') =>
      `<div class="ft-row"><span class="ft-icon">${icon}</span><span class="ft-name">${name}</span>${note ? `<span class="ft-note">${note}</span>` : ''}</div>`;
    const indent = (icon, name, note = '') =>
      `<div class="ft-row ft-indent">${t(icon, name, note)}</div>`;

    tree.innerHTML = `
      ${t('📁', `theme/<em>nombre</em>/`)}
      ${t('📄', 'version.php')}
      ${t('📄', 'config.php', `parent: ${parent}`)}
      ${t('📄', 'lib.php', colors ? `${colors} var(s) SCSS dinámica(s)` : 'callbacks SCSS')}
      ${t('📄', 'settings.php', tabs.length > 0 ? `${tabs.length} pestaña(s) · ${total} campo(s)` : 'mínimo')}
      ${t('📁', 'scss/')}
      ${t('📄', '&nbsp;&nbsp;pre.scss',  colors ? `${colors} variable(s)` : 'vacío')}
      ${t('📄', '&nbsp;&nbsp;post.scss', 'estilos personalizados')}
      ${t('📁', 'lang/en/')}
      ${t('📄', `&nbsp;&nbsp;theme_<em>nombre</em>.php`, total ? `${total + tabs.length} cadenas` : '')}
      ${t('📄', 'README.md')}
    `;
  }

  // ── Event binding ──────────────────────────────────────────────────────────

  _bindRoot() {
    this.el.querySelectorAll('input[name="parentTheme"]').forEach(r => {
      r.addEventListener('change', () => {
        this.el.querySelectorAll('.tb-parent-card').forEach(c => c.classList.remove('tb-parent-selected'));
        r.closest('.tb-parent-card').classList.add('tb-parent-selected');
        this.el.querySelector('#tbCustomParentRow').classList.toggle('hidden', r.value !== 'custom');
        this._update();
      });
    });

    this.el.querySelector('#tbCustomParent')?.addEventListener('input', () => this._update());
    this.el.querySelector('#tbAddTab').addEventListener('click', () => this._addTab());
  }

  _bindTab(tab) {
    const el = this.el.querySelector(`[data-tab-id="${tab.id}"]`);
    if (!el) return;

    el.querySelector('.tb-tab-name').addEventListener('input', e => { tab.name = e.target.value; this._update(); });
    el.querySelector('.tb-tab-label').addEventListener('input', e => { tab.label = e.target.value; this._update(); });
    el.querySelector('.tb-remove-tab').addEventListener('click', () => this._removeTab(tab.id));
    el.querySelector('.tb-add-setting').addEventListener('click', () => {
      const type = el.querySelector('.tb-setting-type-select').value;
      this._addSetting(tab.id, type);
    });

    tab.settings.forEach(s => this._bindSetting(el, tab, s));
  }

  _bindSetting(tabEl, tab, s) {
    const el = tabEl.querySelector(`[data-setting-id="${s.id}"]`);
    if (!el) return;

    el.querySelector('.tb-setting-name').addEventListener('input', e => { s.name = e.target.value; this._update(); });
    el.querySelector('.tb-setting-label').addEventListener('input', e => { s.label = e.target.value; this._update(); });
    el.querySelector('.tb-setting-desc')?.addEventListener('input', e => { s.description = e.target.value; this._update(); });
    el.querySelector('.tb-setting-options')?.addEventListener('input', e => { s.options = e.target.value; this._update(); });
    el.querySelector('.tb-remove-setting').addEventListener('click', () => this._removeSetting(tab.id, s.id));

    // Color picker ↔ hex input sync
    if (s.type === 'color') {
      const picker = el.querySelector('.tb-color-picker');
      const hex    = el.querySelector('.tb-color-hex');
      picker?.addEventListener('input', e => {
        s.default = e.target.value;
        if (hex) hex.value = e.target.value;
        this._update();
      });
      hex?.addEventListener('input', e => {
        const v = e.target.value;
        if (/^#[0-9a-fA-F]{6}$/.test(v)) {
          s.default = v;
          if (picker) picker.value = v;
        }
        this._update();
      });
    } else {
      const def = el.querySelector('.tb-setting-default');
      def?.addEventListener('input', e => { s.default = e.target.value; this._update(); });
      def?.addEventListener('change', e => { s.default = e.target.value; this._update(); });
    }
  }

  // ── Mutations ──────────────────────────────────────────────────────────────

  _addTab() {
    const id  = this._tid++;
    const tab = { id, name: '', label: '', settings: [] };
    this.tabs.push(tab);
    this._renderTabs();
    this._update();
    this.el.querySelector(`[data-tab-id="${id}"] .tb-tab-name`)?.focus();
  }

  _removeTab(id) {
    this.tabs = this.tabs.filter(t => t.id !== id);
    this._renderTabs();
    this._update();
  }

  _addSetting(tabId, type) {
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return;
    const id = this._sid++;
    tab.settings.push({ id, type, name: '', label: '', default: type === 'color' ? '#0f6cbf' : '', description: '', options: '' });
    this._renderTabs();
    this._update();
    this.el.querySelector(`[data-setting-id="${id}"] .tb-setting-name`)?.focus();
  }

  _removeSetting(tabId, settingId) {
    const tab = this.tabs.find(t => t.id === tabId);
    if (!tab) return;
    tab.settings = tab.settings.filter(s => s.id !== settingId);
    this._renderTabs();
    this._update();
  }

  _update() {
    this._renderFileTree();
    this.onChange();
  }
}

function htmlesc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

window.ThemeBuilder = ThemeBuilder;
