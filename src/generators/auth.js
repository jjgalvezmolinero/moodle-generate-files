function generate(name, fullname, description, version) {
  const files = {};

  files['version.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'auth_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;

  files['lang/en/auth_' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname']   = '${fullname}';
$string['auth_${name}description'] = '${description}';
`;

  files['auth.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

require_once($CFG->libdir . '/authlib.php');

class auth_plugin_${name} extends auth_plugin_base {

    public function __construct() {
        $this->authtype = '${name}';
        $this->config   = get_config('auth_${name}');
    }

    public function user_login($username, $password) {
        // TODO: implement your authentication logic here.
        return false;
    }

    public function can_change_password() {
        return false;
    }

    public function is_internal() {
        return false;
    }

    public function prevent_local_passwords() {
        return true;
    }

    public function is_synchronised_with_external() {
        return false;
    }
}
`;

  files['settings.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    $settings->add(new admin_setting_heading(
        'auth_${name}/settings',
        new lang_string('pluginname', 'auth_${name}'),
        new lang_string('auth_${name}description', 'auth_${name}')
    ));
}
`;

  files['README.md'] = `# ${fullname} Auth

${description}

## Installation

Copy this folder to \`/auth/${name}/\` in your Moodle installation and run the upgrade.

## License

GNU AGPL v3 or later.
`;

  return files;
}

module.exports = { generate };
