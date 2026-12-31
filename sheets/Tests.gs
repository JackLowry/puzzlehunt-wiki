// ============================================================
// PUZZLEHUNT TOOLKIT — Self-tests
// ============================================================
// Run RUN_TESTS() from the Apps Script editor (or `node sheets/run_tests.js`
// locally). Every documented example lives here, so docs and code stay in sync.
// ============================================================

var TOOLKIT_TESTS_ = [
  ['CAESAR', ['KHOOR', -3], 'HELLO'],
  ['ROT13', ['URYYB'], 'HELLO'],
  ['ATBASH', ['SVOOL'], 'HELLO'],
  ['VIGENERE_DECODE', ['RIJVS', 'KEY'], 'HELLO'],
  ['VIGENERE_ENCODE', ['HELLO', 'KEY'], 'RIJVS'],
  ['A1Z26_ENCODE', ['CAB'], '3 1 2'],
  ['A1Z26_DECODE', ['8 5 12 12 15'], 'HELLO'],
  ['MORSE_ENCODE', ['HI'], '.... ..'],
  ['MORSE_DECODE', ['.... ..'], 'HI'],
  ['NATO_ENCODE', ['HI'], 'Hotel India'],
  ['NATO_DECODE', ['HOTEL INDIA'], 'HI'],
  ['FROM_BINARY', ['01001000'], 'H'],
  ['TO_BINARY', ['H'], '01001000'],
  ['FROM_HEX', ['48'], 'H'],
  ['TO_HEX', ['H'], '48'],
  ['FROM_BASE64', ['SGVsbG8='], 'Hello'],
  ['INDEX_LETTERS', ['HELLO', '1,3,5'], 'HLO'],
  ['EVERY_NTH', ['ABCDEF', 2, 1], 'ACE'],
  ['FIRST_LETTERS', ['Hunt Every Note To Erase Resolve'], 'HENTER'],
  ['POLYBIUS_DECODE', ['23 15 31 31 34'], 'HELLO'],
  ['BRAILLE_DECODE', ['1-2-5 1-5'], 'HE'],

  ['AFFINE_ENCODE', ['HELLO', 5, 8], 'RCLLA'],
  ['AFFINE_DECODE', ['RCLLA', 5, 8], 'HELLO'],
  ['KEYED_ALPHABET', ['ZEBRA'], 'ZEBRACDFGHIJKLMNOPQSTUVWXY'],
  ['KEYWORD_ENCODE', ['HELLO', 'ZEBRA'], 'FAJJM'],
  ['KEYWORD_DECODE', ['FAJJM', 'ZEBRA'], 'HELLO'],
  ['RAILFENCE_ENCODE', ['WEAREDISCOVERED', 3], 'WECRERDSOEEAIVD'],
  ['RAILFENCE_DECODE', ['WECRERDSOEEAIVD', 3], 'WEAREDISCOVERED'],
  ['BACON_DECODE', ['AABBA AABBB'], 'GH'],
  ['BACON_DECODE', ['00110 00111'], 'GH'],
  ['BACON_DECODE', ['heLLo heLLL'], 'GH'],
  ['BRAILLE_ENCODE', ['HE'], '1-2-5 1-5'],
  ['SEMAPHORE_DECODE', ['0-1 0-2 0-3'], 'ABC'],
  ['SEMAPHORE_DECODE', ['0-7', true], 'A'],
  ['MULTITAP_DECODE', ['44 33 555 555 666'], 'HELLO'],
  ['MULTITAP_DECODE', ['4433555 555666'], 'HELLO'],
  ['T9_ENCODE', ['HELLO'], '43556'],
  ['T9_PATTERN', ['43'], '[ghi][def]'],
  ['ELEMENT', ['1 2 3'], 'H He Li'],
  ['ELEMENT', ['Fe'], '26'],
  ['ELEMENT', ['79', 'name'], 'Gold'],
  ['TO_ROMAN', [1994], 'MCMXCIV'],
  ['FROM_ROMAN', ['MCMXCIV'], 1994],
  ['ALPHA_ONLY', ['Ice-cream!'], 'ICECREAM'],
  ['SORT_LETTERS', ['LISTEN'], 'EILNST'],
  ['IS_ANAGRAM', ['Listen', 'Silent'], true],
  ['LETTER_BANK', ['BANANA'], 'ABN'],
  ['ENUMERATION', ['ICE CREAM'], '(3 5)'],
  ['ENUMERATION', ['X-RAY'], '(1-3)'],
  ['DIAGONAL', [[['CAT'], ['DOG'], ['RUG']]], 'COG'],
  ['INDEX_RANGE', [[['CREAM'], ['APPLE'], ['']], [[3], [1], [2]]], 'EA'],
  ['NUTRIMATIC_URL', ['A*B'], 'https://nutrimatic.org/2024/?q=A*B&go=Go'],
];

/**
 * Run every toolkit self-test. Returns a summary string; throws if any test fails
 * (so `clasp run RUN_TESTS` exits non-zero).
 */
function RUN_TESTS() {
  var fns = (typeof globalThis !== 'undefined') ? globalThis : this;
  var failures = [];
  TOOLKIT_TESTS_.forEach(function(t) {
    var got;
    try { got = fns[t[0]].apply(null, t[1]); } catch (e) { got = 'THREW: ' + e.message; }
    if (JSON.stringify(got) !== JSON.stringify(t[2])) {
      failures.push(t[0] + '(' + JSON.stringify(t[1]) + ') → ' + JSON.stringify(got) + ', expected ' + JSON.stringify(t[2]));
    }
  });
  var summary = (TOOLKIT_TESTS_.length - failures.length) + '/' + TOOLKIT_TESTS_.length + ' passed';
  if (failures.length) throw new Error(summary + '\n' + failures.join('\n'));
  return summary;
}
