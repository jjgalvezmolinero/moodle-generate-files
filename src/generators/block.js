function generate(name, fullname, description, version) {
  const files = {};

  files['version.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'block_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;

  files['lang/en/block_' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname']           = '${fullname}';
$string['${name}:addinstance']   = 'Add a new ${fullname} block';
$string['${name}:myaddinstance'] = 'Add a new ${fullname} block to Dashboard';
`;

  files['block_' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

class block_${name} extends block_base {

    public function init() {
        $this->title = get_string('pluginname', 'block_${name}');
    }

    public function get_content() {
        if ($this->content !== null) {
            return $this->content;
        }

        $this->content         = new stdClass();
        $this->content->text   = '<p>${description}</p>';
        $this->content->footer = '';

        return $this->content;
    }

    public function applicable_formats() {
        return [
            'all'          => false,
            'site-index'   => true,
            'course-view'  => true,
            'my'           => true,
        ];
    }
}
`;

  files['db/access.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$capabilities = [
    'block/${name}:addinstance' => [
        'riskbitmask' => RISK_SPAM | RISK_XSS,
        'captype'     => 'write',
        'contextlevel'=> CONTEXT_BLOCK,
        'archetypes'  => ['editingteacher' => CAP_ALLOW, 'manager' => CAP_ALLOW],
    ],
    'block/${name}:myaddinstance' => [
        'captype'     => 'write',
        'contextlevel'=> CONTEXT_SYSTEM,
        'archetypes'  => ['user' => CAP_ALLOW],
    ],
];
`;

  files['README.md'] = `# ${fullname} Block

${description}

## Installation

Copy this folder to \`/blocks/${name}/\` in your Moodle installation and run the upgrade.

## License

GNU AGPL v3 or later.
`;

  return files;
}

module.exports = { generate };
