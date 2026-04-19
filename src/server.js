const express  = require('express');
const archiver = require('archiver');
const path     = require('path');

const generators = {
  local:  require('./generators/local_plugin'),
  mod:    require('./generators/mod_activity'),
  block:  require('./generators/block'),
  auth:   require('./generators/auth'),
  theme:  require('./generators/theme'),
  filter: require('./generators/filter'),
};

const typeLabels = {
  local:  { label: 'Plugin Local',        folder: 'local' },
  mod:    { label: 'Módulo de Actividad',  folder: 'mod' },
  block:  { label: 'Bloque',              folder: 'blocks' },
  auth:   { label: 'Autenticación',        folder: 'auth' },
  theme:  { label: 'Tema',                folder: 'theme' },
  filter: { label: 'Filtro',              folder: 'filter' },
};

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'public')));

app.post('/generate', (req, res) => {
  const { type, name, fullname, description, moodle_version } = req.body;

  if (!generators[type]) {
    return res.status(400).json({ error: 'Tipo de plugin no válido.' });
  }

  const safeName = (name || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (!safeName) {
    return res.status(400).json({ error: 'El nombre técnico no es válido. Usa solo letras, números y guiones bajos.' });
  }

  const safeFullname   = (fullname   || safeName).replace(/[<>"]/g, '');
  const safeDesc       = (description || '').replace(/[<>"]/g, '');
  const versionInt     = buildVersion(moodle_version || '4.1');

  const options = type === 'theme' ? {
    parent: req.body.parent || 'boost',
    tabs:   req.body.tabs   || [],
  } : {};

  const files  = generators[type].generate(safeName, safeFullname, safeDesc, versionInt, options);
  const folder = typeLabels[type].folder;

  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${folder}_${safeName}.zip"`);

  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(res);

  const prefix = `${folder}/${safeName}/`;

  for (const [filePath, content] of Object.entries(files)) {
    if (content === null) continue;
    archive.append(content, { name: prefix + filePath });
  }

  archive.finalize();
});

function buildVersion(moodleVersion) {
  const now   = new Date();
  const year  = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day   = String(now.getDate()).padStart(2, '0');
  return `${year}${month}${day}00`;
}

app.listen(PORT, () => {
  console.log(`Moodle Plugin Generator running on port ${PORT}`);
});
