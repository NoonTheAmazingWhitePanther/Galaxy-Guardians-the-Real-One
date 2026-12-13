// → ec_num.md#file
// @role: _num — round a number to four places, leave anything else alone. The one helper every report line goes through

function _num(v) {
  return typeof v === 'number' ? +v.toFixed(4) : v;
}

export { _num };
