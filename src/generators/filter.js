function generate(name, fullname, description, version) {
  const files = {};

  files['version.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'filter_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;

  files['lang/en/filter_' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname']   = '${fullname}';
$string['filtername']   = '${fullname}';
`;

  files['filter.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

class filter_${name} extends moodle_text_filter {

    public function filter($text, array $options = []) {
        if (!is_string($text) || empty($text)) {
            return $text;
        }

        // TODO: apply your filter transformations here.
        // Example: replace [${name}] with custom content.
        $text = str_replace('[${name}]', '<span class="filter-${name}">${fullname}</span>', $text);

        return $text;
    }
}
`;

  files['db/filterdefaulton.php'] = `<?php
// This file is empty — it signals Moodle to enable the filter by default.
`;

  files['README.md'] = `# ${fullname} Filter

${description}

## Installation

Copy this folder to \`/filter/${name}/\` in your Moodle installation and run the upgrade.

## License

GNU AGPL v3 or later.
`;

  return files;
}

module.exports = { generate };
