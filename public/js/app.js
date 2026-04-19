'use strict';

const folderMap = {
  local:  'local',
  mod:    'mod',
  block:  'blocks',
  auth:   'auth',
  theme:  'theme',
  filter: 'filter',
};

// ── Elements ──────────────────────────────────────────────────────────────────
const nameInput         = document.getElementById('name');
const previewPath       = document.getElementById('previewPath');
const errorMsg          = document.getElementById('errorMsg');
const submitBtn         = document.getElementById('submitBtn');
const themeBuilderWrap  = document.getElementById('themeBuilderWrapper');
const themeBuilderCont  = document.getElementById('themeBuilderContainer');

// ── Theme builder instance ────────────────────────────────────────────────────
let themeBuilder = null;

function getThemeBuilder() {
  if (!themeBuilder) {
    themeBuilder = new ThemeBuilder(themeBuilderCont, updatePreview);
  }
  return themeBuilder;
}

// ── Preview path ──────────────────────────────────────────────────────────────
function updatePreview() {
  const type   = document.querySelector('input[name="type"]:checked')?.value || 'local';
  const name   = nameInput.value.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'mi_plugin';
  const folder = folderMap[type] || 'local';
  previewPath.textContent = `${folder}/${name}/`;
}

nameInput.addEventListener('input', updatePreview);

document.querySelectorAll('input[name="type"]').forEach(r => {
  r.addEventListener('change', () => {
    const isTheme = r.value === 'theme';
    themeBuilderWrap.classList.toggle('hidden', !isTheme);
    if (isTheme) getThemeBuilder();
    updatePreview();
  });
});

// ── Form submit ───────────────────────────────────────────────────────────────
document.getElementById('generatorForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  errorMsg.classList.add('hidden');

  const type        = document.querySelector('input[name="type"]:checked')?.value;
  const name        = nameInput.value.trim();
  const fullname    = document.getElementById('fullname').value.trim();
  const description = document.getElementById('description').value.trim();
  const moodleVer   = document.getElementById('moodle_version').value;

  if (!name || !/^[a-z][a-z0-9_]*$/.test(name)) {
    showError('El nombre técnico debe comenzar con letra minúscula y contener solo letras, números y guiones bajos.');
    return;
  }

  const body = { type, name, fullname, description, moodle_version: moodleVer };

  if (type === 'theme' && themeBuilder) {
    const td = themeBuilder.getData();
    body.parent = td.parent;
    body.tabs   = td.tabs;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg> Generando…`;

  try {
    const res = await fetch('/generate', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify(body),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      showError(data.error || 'Error desconocido al generar el plugin.');
      return;
    }

    const blob = await res.blob();
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `${folderMap[type]}_${name}.zip`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch {
    showError('No se pudo conectar con el servidor. Comprueba que Docker está corriendo.');
  } finally {
    submitBtn.disabled  = false;
    submitBtn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Generar y Descargar ZIP`;
  }
});

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove('hidden');
  errorMsg.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
