function generate(name, fullname, description, version) {
  const files = {};

  files['version.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'local_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;

  files['lang/en/local_' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname'] = '${fullname}';
`;

  files['index.php'] = `<?php
require_once(__DIR__ . '/../../config.php');

require_login();

$PAGE->set_url(new moodle_url('/local/${name}/index.php'));
$PAGE->set_context(context_system::instance());
$PAGE->set_title(get_string('pluginname', 'local_${name}'));
$PAGE->set_heading(get_string('pluginname', 'local_${name}'));

echo $OUTPUT->header();
echo $OUTPUT->footer();
`;

  files['db/access.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$capabilities = [
    'local/${name}:view' => [
        'captype'      => 'read',
        'contextlevel' => CONTEXT_SYSTEM,
        'archetypes'   => [
            'user' => CAP_ALLOW,
        ],
    ],
];
`;

  files['README.md'] = `# ${fullname}

${description}

## Installation

Copy this folder to \`/local/${name}/\` in your Moodle installation.

## License

GNU AGPL v3 or later.
`;

  return files;
}

module.exports = { generate };
