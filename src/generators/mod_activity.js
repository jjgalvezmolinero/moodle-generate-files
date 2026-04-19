function generate(name, fullname, description, version) {
  const files = {};

  files['version.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$plugin->component = 'mod_${name}';
$plugin->version   = ${version};
$plugin->requires  = 2022112800;
$plugin->maturity  = MATURITY_STABLE;
$plugin->release   = '1.0.0';
`;

  files['lang/en/' + name + '.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$string['pluginname']         = '${fullname}';
$string['modulename']         = '${fullname}';
$string['modulenameplural']   = '${fullname}s';
$string['modulename_help']    = '${description}';
$string['${name}:addinstance'] = 'Add a new ${fullname}';
$string['${name}:view']        = 'View ${fullname}';
`;

  files['mod_form.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

require_once($CFG->dirroot . '/course/moodleform_mod.php');

class mod_${name}_mod_form extends moodleform_mod {
    public function definition() {
        $mform = $this->_form;

        $mform->addElement('header', 'general', get_string('general', 'form'));
        $mform->addElement('text', 'name', get_string('name'), ['size' => '64']);
        $mform->setType('name', PARAM_TEXT);
        $mform->addRule('name', null, 'required', null, 'client');

        $this->standard_coursemodule_elements();
        $this->add_action_buttons();
    }
}
`;

  files['lib.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

function ${name}_add_instance($data, $mform = null) {
    global $DB;
    $data->timecreated  = time();
    $data->timemodified = time();
    return $DB->insert_record('${name}', $data);
}

function ${name}_update_instance($data, $mform = null) {
    global $DB;
    $data->timemodified = time();
    $data->id = $data->instance;
    return $DB->update_record('${name}', $data);
}

function ${name}_delete_instance($id) {
    global $DB;
    $DB->delete_records('${name}', ['id' => $id]);
    return true;
}
`;

  files['view.php'] = `<?php
require_once(__DIR__ . '/../../config.php');
require_once(__DIR__ . '/lib.php');

$id = required_param('id', PARAM_INT);
[$course, $cm] = get_course_and_cm_from_cmid($id, '${name}');

require_login($course, true, $cm);

$context = context_module::instance($cm->id);
require_capability('mod/${name}:view', $context);

$PAGE->set_url(new moodle_url('/mod/${name}/view.php', ['id' => $cm->id]));
$PAGE->set_title(format_string($cm->name));
$PAGE->set_heading(format_string($course->fullname));

echo $OUTPUT->header();
echo $OUTPUT->heading(format_string($cm->name));
echo $OUTPUT->footer();
`;

  files['db/install.xml'] = `<?xml version="1.0" encoding="UTF-8" ?>
<XMLDB PATH="mod/${name}/db" VERSION="20231101" COMMENT="${fullname} module table">
  <TABLES>
    <TABLE NAME="${name}" COMMENT="${fullname} instances">
      <FIELDS>
        <FIELD NAME="id"           TYPE="int"  LENGTH="10" NOTNULL="true" SEQUENCE="true"/>
        <FIELD NAME="course"       TYPE="int"  LENGTH="10" NOTNULL="true" DEFAULT="0"/>
        <FIELD NAME="name"         TYPE="char" LENGTH="255" NOTNULL="true"/>
        <FIELD NAME="intro"        TYPE="text" NOTNULL="false"/>
        <FIELD NAME="introformat"  TYPE="int"  LENGTH="4"  NOTNULL="true" DEFAULT="0"/>
        <FIELD NAME="timecreated"  TYPE="int"  LENGTH="10" NOTNULL="true" DEFAULT="0"/>
        <FIELD NAME="timemodified" TYPE="int"  LENGTH="10" NOTNULL="true" DEFAULT="0"/>
      </FIELDS>
      <KEYS>
        <KEY NAME="primary" TYPE="primary" FIELDS="id"/>
      </KEYS>
      <INDEXES>
        <INDEX NAME="course" UNIQUE="false" FIELDS="course"/>
      </INDEXES>
    </TABLE>
  </TABLES>
</XMLDB>
`;

  files['db/access.php'] = `<?php
defined('MOODLE_INTERNAL') || die();

$capabilities = [
    'mod/${name}:addinstance' => [
        'riskbitmask' => RISK_XSS,
        'captype'     => 'write',
        'contextlevel'=> CONTEXT_COURSE,
        'archetypes'  => ['editingteacher' => CAP_ALLOW, 'manager' => CAP_ALLOW],
    ],
    'mod/${name}:view' => [
        'captype'     => 'read',
        'contextlevel'=> CONTEXT_MODULE,
        'archetypes'  => ['guest' => CAP_ALLOW, 'student' => CAP_ALLOW, 'teacher' => CAP_ALLOW, 'editingteacher' => CAP_ALLOW, 'manager' => CAP_ALLOW],
    ],
];
`;

  files['README.md'] = `# ${fullname}

${description}

## Installation

Copy this folder to \`/mod/${name}/\` in your Moodle installation and run the upgrade.

## License

GNU AGPL v3 or later.
`;

  return files;
}

module.exports = { generate };
