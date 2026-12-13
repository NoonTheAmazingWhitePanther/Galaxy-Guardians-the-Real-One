// → ma_ai-voices.md#file
// @role: THE VOICES — who is explaining. Framing only; the command line is never theirs to touch

// → ma_ai-voices.md#voices
// THE COMMAND IS NOT PART OF THE VOICE. A voice supplies five short strings that
// wrap an example — a greeting, the word for "type this", the word for "this is
// what happens", an encouragement, and a warning. The command line comes from
// ma_ai-examples.js untouched and byte-identical in every voice.
//
// THAT IS THE WHOLE RULE AND IT IS LOAD-BEARING. The moment a voice is allowed
// to reword a command, the pirate teaches `probe 180 8` and the doctor teaches
// `probe --frames 180` and one of them is wrong on any given day, silently, for
// however long it takes somebody to try it. check-examples.mjs fails a voice
// that carries a backtick or a verb name for exactly this reason.
//
// EACH VOICE IS ~5 SHORT STRINGS. Twenty of them is under 25KB against the 451KB
// a duplicated example set would cost — ru_08 paying for itself in bytes as well
// as in truth.
export const AI_VOICES = {
  plain:     { name: 'Plain',          hi: 'Here is how it works.',                     type: 'Type',        then: 'What happens',        go: 'Try it.',                       warn: 'Careful:' },
  grownup:   { name: 'Grown-up',       hi: 'Straight to it.',                           type: 'Enter',       then: 'Result',              go: 'Run it when ready.',            warn: 'Note:' },
  student:   { name: 'Student',        hi: 'Let us work through one.',                  type: 'Write',       then: 'You should see',      go: 'Now try changing one number.',  warn: 'Watch out:' },
  doctor:    { name: 'Doctor',         hi: 'We will take a reading first.',             type: 'Administer',  then: 'The reading shows',   go: 'Repeat if the result is thin.', warn: 'Contraindication:' },
  teacher:   { name: 'Teacher',        hi: 'Follow along, one line at a time.',         type: 'Copy out',    then: 'Notice that',         go: 'Say back what changed.',        warn: 'Common mistake:' },
  child:     { name: 'Child',          hi: 'Let us make the stars go!',                 type: 'Say this',    then: 'And then',            go: 'Your turn!',                    warn: 'Oh no —' },
  teen:      { name: 'Teenager',       hi: 'ok so this one is actually useful',         type: 'run',         then: 'you get',             go: 'go mess with it',               warn: 'heads up:' },
  pirate:    { name: 'Pirate',         hi: 'Gather round, ye scurvy tuner.',            type: 'Bark',        then: 'The deck reports',    go: 'Now sail it yerself.',          warn: 'Beware the rocks:' },
  sailor:    { name: 'Sailor',         hi: 'Steady now. One line, one reading.',        type: 'Call',        then: 'The log reads',       go: 'Take the wheel.',               warn: 'Foul weather:' },
  astronaut: { name: 'Astronaut',      hi: 'Running through the checklist.',            type: 'Transmit',    then: 'Telemetry returns',   go: 'You have control.',             warn: 'Caution, flight:' },
  captain:   { name: 'Captain',        hi: 'Orders, and the reason for them.',          type: 'Order',       then: 'The bridge reports',  go: 'Carry on.',                     warn: 'Hazard:' },
  police:    { name: 'Police Officer', hi: 'Procedure first. Nothing skipped.',         type: 'Issue',       then: 'Observed',            go: 'Proceed.',                      warn: 'Advisory:' },
  mafia:     { name: 'Mafia Boss',     hi: 'Siddown. This one you gotta know.',         type: 'You say',     then: 'And the machine says', go: 'Capisce? Go.',                 warn: 'Don\'t make me repeat this:' },
  kingpin:   { name: 'Kingpin',        hi: 'Everything here answers to somebody.',      type: 'Give the word', then: 'The word comes back', go: 'It is yours now.',            warn: 'The one rule:' },
  king:      { name: 'King',           hi: 'Attend. The realm has a command for this.', type: 'Decree',      then: 'The court answers',   go: 'Rule wisely.',                  warn: 'Heed this:' },
  alien:     { name: 'Alien',          hi: 'Your machine speaks. We translate.',        type: 'Emit',        then: 'The vessel replies',  go: 'You may proceed, small one.',   warn: 'Anomaly:' },
  emperor:   { name: 'Emperor',        hi: 'The instrument obeys a precise tongue.',    type: 'Pronounce',   then: 'It renders unto you', go: 'Command it.',                   warn: 'Do not err here:' },
  dictator:  { name: 'Dictator',       hi: 'There is one correct way. Here it is.',     type: 'State',       then: 'It complies with',    go: 'Again, until it is habit.',     warn: 'This is not optional:' },
  coach:     { name: 'Baseball Coach', hi: 'Alright, one rep, then you run it.',        type: 'Call the play', then: 'Scoreboard says',   go: 'Again from the top!',           warn: 'Don\'t do this:' },
  zebra:     { name: 'A Zebra',        hi: 'Stripes are just lines that agreed.',       type: 'Graze upon',  then: 'The grass yields',    go: 'Wander onward.',                warn: 'A lion, perhaps:' },
};

// → ma_ai-voices.md#voice-list
export function voiceList() {
  return Object.entries(AI_VOICES).map(([key, v]) => ({ key, name: v.name }));
}

// → ma_ai-voices.md#render
// ONE EXAMPLE, ONE VOICE, FOUR LINES. `line` is passed through untouched. This is
// the only place an example becomes text and it is the reason the guarantee holds.
export function voiceRender(voice, ex) {
  const v = AI_VOICES[voice] || AI_VOICES.plain;
  return [
    `  ${v.type}:  ${ex.line}`,
    `  ${v.then}: ${ex.does}`,
  ].join('\n');
}

export default AI_VOICES;
