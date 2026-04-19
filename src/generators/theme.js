function generate(name, fullname, description, version, options = {}) {
  const parent   = sanitizeParent(options.parent || 'boost');
  const tabs     = sanitizeTabs(options.tabs || []);
  const allSettings = tabs.flatMap(t => t.settings);
  const colorSettings    = allSettings.filter(s => s.type === 'color');
  const cssSettings      = allSettings.filter(s => s.type === 'textarea');
  const imageSettings    = allSettings.filter(s => s.type === 'image');

  const files = {};

  files['version.php'] = genVersion(name, version);
  files['config.php']  = genConfig(name, parent);
  files['lib.php']     = genLib(name, colorSettings, cssSettings, imageSettings);
  files['settings.php'] = tabs.length > 0 ? genSettings(name, tabs) : genSettingsEmpty();
  files['scss/pre.scss']  = genPreScss(colorSettings);
  files['scss/post.scss'] = `// ${fullname} — custom styles (loaded after parent SCSS)\n\n`;
  files[`lang/en/theme_${name}.php`] = genLang(name, fullname, description, tabs);
  files['README.md'] = genReadme(name, fullname, description, parent, tabs);

  return files;
}

// ── Version ──────────────────────────────────────────────────────────────────

function genVersion(name, version) {
  return `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'theme_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;
}

// ── Config ────────────────────────────────────────────────────────────────────

function genConfig(name, parent) {
  return `<?php
defined('MOODLE_INTERNAL') || die();

$THEME->name              = '${name}';
$THEME->parents           = ['${parent}'];
$THEME->sheets            = [];
$THEME->editor_scss       = ['editor'];
$THEME->usefallback       = true;
$THEME->enable_dock       = false;
$THEME->prescsscallback   = 'theme_${name}_get_pre_scss';
$THEME->extrascsscallback = 'theme_${name}_get_extra_scss';
`;
}

// ── Lib ───────────────────────────────────────────────────────────────────────

function genLib(name, colorSettings, cssSettings, imageSettings) {
  const colorLines = colorSettings.length > 0
    ? colorSettings.map(s =>
        `    $scss .= '$${s.name}: ' . (!empty($theme->settings->${s.name}) ? $theme->settings->${s.name} : '${esc(s.default || '#0f6cbf')}') . ";\\n";`
      ).join('\n')
    : '    // No color settings — add SCSS variables in scss/pre.scss directly';

  const cssLines = cssSettings.length > 0
    ? cssSettings.map(s =>
        `    if (!empty($theme->settings->${s.name})) {\n        $scss .= $theme->settings->${s.name} . "\\n";\n    }`
      ).join('\n')
    : '    // No custom-CSS settings defined';

  const imageComments = imageSettings.length > 0
    ? imageSettings.map(s =>
        `    // To get URL for image setting "${s.name}":\n    // $url = $theme->setting_file_url('${s.name}', '${s.name}');`
      ).join('\n')
    : '';

  return `<?php
defined('MOODLE_INTERNAL') || die();

/**
 * Injects SCSS variable overrides from theme settings before the parent SCSS.
 */
function theme_${name}_get_pre_scss($theme) {
    global $CFG;
    $scss = '';

    // Dynamic overrides from settings
${colorLines}

    // Static variables from scss/pre.scss
    $pre = $CFG->dirroot . '/theme/${name}/scss/pre.scss';
    if (file_exists($pre)) {
        $scss .= file_get_contents($pre) . "\\n";
    }

    return $scss;
}

/**
 * Appends custom CSS (post.scss + any custom-CSS settings) after parent SCSS.
 */
function theme_${name}_get_extra_scss($theme) {
    global $CFG;
    $scss = '';

    // Static post-styles
    $post = $CFG->dirroot . '/theme/${name}/scss/post.scss';
    if (file_exists($post)) {
        $scss .= file_get_contents($post) . "\\n";
    }

    // Custom CSS from settings
${cssLines}
${imageComments ? '\n' + imageComments : ''}
    return $scss;
}
`;
}

// ── Settings ──────────────────────────────────────────────────────────────────

const CLASS_MAP = {
  color:    'admin_setting_configcolourpicker',
  text:     'admin_setting_configtext',
  textarea: 'admin_setting_configtextarea',
  checkbox: 'admin_setting_configcheckbox',
  select:   'admin_setting_configselect',
  image:    'admin_setting_configstoredfile',
};

function genSettings(name, tabs) {
  let out = `<?php
defined('MOODLE_INTERNAL') || die();

$settings = null;

$ADMIN->add('themes', new admin_category(
    'theme_${name}',
    get_string('pluginname', 'theme_${name}')
));

`;

  for (const tab of tabs) {
    if (!tab.name) continue;
    out += `// ── Tab: ${tab.label || tab.name} ─────────────────────────────────────────────\n`;
    out += `$page = new admin_settingpage(\n`;
    out += `    'theme_${name}_${tab.name}',\n`;
    out += `    get_string('${tab.name}_heading', 'theme_${name}')\n`;
    out += `);\n\n`;

    for (const s of tab.settings) {
      if (!s.name) continue;
      out += settingPhp(name, s);
    }

    out += `$ADMIN->add('theme_${name}', $page);\n\n`;
  }

  return out;
}

function settingPhp(themeName, s) {
  const cls = CLASS_MAP[s.type] || 'admin_setting_configtext';
  const key = `'theme_${themeName}/${s.name}'`;
  const strName = `new lang_string('${s.name}', 'theme_${themeName}')`;
  const strDesc = `new lang_string('${s.name}_desc', 'theme_${themeName}')`;
  const needsReset = ['color', 'image', 'select'].includes(s.type);
  let out = '';

  if (s.type === 'select') {
    const opts = parseOptions(s.options || '');
    out += `$setting = new ${cls}(\n    ${key},\n    ${strName},\n    ${strDesc},\n    '${esc(s.default || '')}',\n    ${phpArray(opts)}\n);\n`;
  } else if (s.type === 'image') {
    out += `$setting = new ${cls}(\n    ${key},\n    ${strName},\n    ${strDesc},\n    null,\n    context_system::instance(),\n    'theme_${themeName}',\n    '${s.name}',\n    ['subdirs' => 0, 'maxfiles' => 1, 'accepted_types' => ['web_image']]\n);\n`;
  } else if (s.type === 'checkbox') {
    out += `$setting = new ${cls}(\n    ${key},\n    ${strName},\n    ${strDesc},\n    '${esc(s.default || '0')}'\n);\n`;
  } else {
    out += `$setting = new ${cls}(\n    ${key},\n    ${strName},\n    ${strDesc},\n    '${esc(s.default || '')}'\n);\n`;
  }

  if (needsReset) {
    out += `$setting->set_updatedcallback('theme_reset_all_caches');\n`;
  }
  out += `$page->add($setting);\n\n`;
  return out;
}

function genSettingsEmpty() {
  return `<?php
defined('MOODLE_INTERNAL') || die();

$settings = null;
`;
}

// ── SCSS pre ──────────────────────────────────────────────────────────────────

function genPreScss(colorSettings) {
  if (colorSettings.length === 0) {
    return `// Pre-SCSS variables — add your overrides here\n// These are loaded before the parent theme's SCSS.\n`;
  }
  let scss = `// Pre-SCSS variables — overridden at runtime by theme settings\n\n`;
  for (const s of colorSettings) {
    scss += `$${s.name}: ${s.default || '#0f6cbf'}; // ${s.label || s.name}\n`;
  }
  return scss;
}

// ── Lang ──────────────────────────────────────────────────────────────────────

function genLang(name, fullname, description, tabs) {
  let lang = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname']   = '${escStr(fullname)}';
$string['choosereadme'] = '${escStr(description)}';
`;

  for (const tab of tabs) {
    if (!tab.name) continue;
    lang += `\n// Tab: ${tab.label || tab.name}\n`;
    lang += `$string['${tab.name}_heading'] = '${escStr(tab.label || tab.name)}';\n`;
    for (const s of tab.settings.filter(x => x.name)) {
      lang += `$string['${s.name}']      = '${escStr(s.label || s.name)}';\n`;
      lang += `$string['${s.name}_desc'] = '${escStr(s.description || '')}';\n`;
    }
  }
  return lang;
}

// ── README ────────────────────────────────────────────────────────────────────

function genReadme(name, fullname, description, parent, tabs) {
  const allSettings = tabs.flatMap(t => t.settings);
  const settingsSummary = tabs.length > 0
    ? `\n## Configuration tabs\n\n` + tabs.map(t =>
        `### ${t.label || t.name}\n` +
        t.settings.filter(s => s.name).map(s => `- **${s.label || s.name}** (\`${s.type}\`): ${s.description || ''}`).join('\n')
      ).join('\n\n')
    : '';

  return `# ${fullname}

${description}

**Parent theme:** \`${parent}\`

## Installation

1. Copy this folder to \`/theme/${name}/\` in your Moodle root.
2. Go to *Site administration → Notifications* and run the upgrade.
3. Go to *Site administration → Appearance → Themes* and select **${fullname}**.
${settingsSummary}

## License

GNU AGPL v3 or later.
`;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function sanitizeParent(p) {
  return String(p).toLowerCase().replace(/[^a-z0-9_]/g, '') || 'boost';
}

function sanitizeTabs(tabs) {
  if (!Array.isArray(tabs)) return [];
  return tabs.map(tab => ({
    name:  String(tab.name  || '').toLowerCase().replace(/[^a-z0-9_]/g, ''),
    label: String(tab.label || '').replace(/[<>"]/g, '').slice(0, 100),
    settings: sanitizeSettings(tab.settings),
  })).filter(t => t.name);
}

function sanitizeSettings(settings) {
  if (!Array.isArray(settings)) return [];
  const valid = ['color', 'text', 'textarea', 'checkbox', 'select', 'image'];
  return settings.map(s => ({
    type:        valid.includes(s.type) ? s.type : 'text',
    name:        String(s.name        || '').toLowerCase().replace(/[^a-z0-9_]/g, ''),
    label:       String(s.label       || '').replace(/[<>"]/g, '').slice(0, 100),
    description: String(s.description || '').replace(/[<>"]/g, '').slice(0, 200),
    default:     String(s.default     || '').replace(/[<>"]/g, '').slice(0, 500),
    options:     String(s.options     || '').slice(0, 2000),
  })).filter(s => s.name);
}

function parseOptions(raw) {
  const obj = {};
  String(raw).split('\n').forEach(line => {
    const [val, ...rest] = line.split('|');
    const v = val.trim();
    if (v) obj[v] = (rest.join('|').trim() || v);
  });
  return obj;
}

function phpArray(obj) {
  const entries = Object.entries(obj).map(([k, v]) => `'${esc(k)}' => '${esc(v)}'`);
  return `[${entries.join(', ')}]`;
}

function esc(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function escStr(s) {
  return String(s).replace(/'/g, "\\'");
}

module.exports = { generate };
