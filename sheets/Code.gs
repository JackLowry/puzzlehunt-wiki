// ============================================================
// PUZZLEHUNT TOOLKIT — Google Apps Script
// ============================================================
// Setup: Extensions → Apps Script → paste into Code.gs → Save
// All functions become available as =FUNCTION_NAME() in cells.
// ============================================================


// ================================================================
// INTERNAL HELPERS (not callable from sheets)
// ================================================================

function _shiftChar_(c, shift) {
  if (!/[A-Za-z]/.test(c)) return c;
  var base = (c === c.toUpperCase()) ? 65 : 97;
  return String.fromCharCode(((c.charCodeAt(0) - base + shift % 26 + 26) % 26) + base);
}


// ================================================================
// SUBSTITUTION CIPHERS
// ================================================================

/**
 * Caesar cipher. Use a negative shift to decode (e.g. shift=-3 to undo shift=3).
 * @param {string} text Input text
 * @param {number} shift Shift amount (positive = encode, negative = decode)
 * @return {string} Shifted text
 * @customfunction
 */
function CAESAR(text, shift) {
  shift = ((parseInt(shift, 10) % 26) + 26) % 26;
  return String(text).split('').map(function(c) { return _shiftChar_(c, shift); }).join('');
}

/**
 * ROT13 (Caesar shift 13). Encoding and decoding are the same operation.
 * @param {string} text Input text
 * @return {string} ROT13 result
 * @customfunction
 */
function ROT13(text) {
  return CAESAR(text, 13);
}

/**
 * Atbash cipher — mirrors the alphabet (A↔Z, B↔Y, …). Self-inverse.
 * @param {string} text Input text
 * @return {string} Atbash result
 * @customfunction
 */
function ATBASH(text) {
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var base = (c === c.toUpperCase()) ? 65 : 97;
    return String.fromCharCode(base + 25 - (c.charCodeAt(0) - base));
  }).join('');
}

/**
 * Vigenère cipher encode. Key letters rotate, non-letters in text are passed through.
 * @param {string} text Plaintext
 * @param {string} key Keyword (only letters are used)
 * @return {string} Ciphertext
 * @customfunction
 */
function VIGENERE_ENCODE(text, key) {
  key = String(key).toUpperCase().replace(/[^A-Z]/g, '');
  if (!key.length) return 'ERROR: key needs letters';
  var ki = 0;
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var shift = key.charCodeAt(ki++ % key.length) - 65;
    return _shiftChar_(c, shift);
  }).join('');
}

/**
 * Vigenère cipher decode.
 * @param {string} text Ciphertext
 * @param {string} key Keyword (only letters are used)
 * @return {string} Plaintext
 * @customfunction
 */
function VIGENERE_DECODE(text, key) {
  key = String(key).toUpperCase().replace(/[^A-Z]/g, '');
  if (!key.length) return 'ERROR: key needs letters';
  var ki = 0;
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var shift = -(key.charCodeAt(ki++ % key.length) - 65);
    return _shiftChar_(c, shift);
  }).join('');
}

/**
 * Try all 26 Caesar shifts and return them as a 2-column table [shift, decoded].
 * Paste =CAESAR_ALL(A1) into a cell — it will spill 26 rows downward.
 * @param {string} text Ciphertext to brute-force
 * @return {Array} 26×2 array of [shift, result]
 * @customfunction
 */
function CAESAR_ALL(text) {
  var results = [['Shift', 'Decoded']];
  for (var i = 0; i < 26; i++) {
    results.push([i, CAESAR(text, -i)]);
  }
  return results;
}


// ================================================================
// A1Z26
// ================================================================

/**
 * Convert letters to A1Z26 numbers (A=1 … Z=26). Non-letters are ignored.
 * @param {string} text Input text
 * @return {string} Space-separated numbers
 * @customfunction
 */
function A1Z26_ENCODE(text) {
  return String(text).toUpperCase().replace(/[^A-Z]/g, '').split('').map(function(c) {
    return c.charCodeAt(0) - 64;
  }).join(' ');
}

/**
 * Convert A1Z26 numbers back to letters (1=A … 26=Z).
 * Accepts a string of space/comma-separated numbers, or a range of cells.
 * @param {string|Array} nums Numbers to decode
 * @return {string} Decoded letters
 * @customfunction
 */
function A1Z26_DECODE(nums) {
  var flat = Array.isArray(nums)
    ? nums.flat().map(String).join(' ')
    : String(nums);
  return flat.split(/[\s,]+/).filter(Boolean).map(function(n) {
    var v = parseInt(n, 10);
    return (isNaN(v) || v < 1 || v > 26) ? '?' : String.fromCharCode(v + 64);
  }).join('');
}


// ================================================================
// MORSE CODE
// ================================================================

var MORSE_ENC_ = {
  A:'.-',  B:'-...',C:'-.-.',D:'-..',E:'.',   F:'..-.',G:'--.',H:'....',
  I:'..',  J:'.---',K:'-.-', L:'.-..',M:'--', N:'-.',  O:'---',P:'.--.',
  Q:'--.-',R:'.-.',S:'...',  T:'-',   U:'..-',V:'...-',W:'.--',X:'-..-',
  Y:'-.--',Z:'--..',
  '0':'-----','1':'.----','2':'..---','3':'...--','4':'....-',
  '5':'.....','6':'-....','7':'--...','8':'---..','9':'----.',
  '.':'.-.-.-',',':'--..--','?':'..--..','/':'-..-.','=':'-...-'
};

var MORSE_DEC_ = (function() {
  var m = {};
  for (var k in MORSE_ENC_) m[MORSE_ENC_[k]] = k;
  return m;
})();

/**
 * Encode text to Morse code. Letters are space-separated; words are separated by " / ".
 * @param {string} text Input text
 * @return {string} Morse code
 * @customfunction
 */
function MORSE_ENCODE(text) {
  return String(text).toUpperCase().split(' ').map(function(word) {
    return word.split('').map(function(c) { return MORSE_ENC_[c] || ''; }).filter(Boolean).join(' ');
  }).join(' / ');
}

/**
 * Decode Morse code to text. Separate letters with spaces, words with " / " or "|".
 * @param {string} code Morse code string
 * @return {string} Decoded text
 * @customfunction
 */
function MORSE_DECODE(code) {
  return String(code).split(/\s*[\/|]\s*/).map(function(word) {
    return word.trim().split(/\s+/).map(function(sym) {
      return MORSE_DEC_[sym] || '?';
    }).join('');
  }).join(' ');
}


// ================================================================
// NATO PHONETIC ALPHABET
// ================================================================

var NATO_ENC_ = {
  A:'Alpha', B:'Bravo', C:'Charlie', D:'Delta', E:'Echo',
  F:'Foxtrot', G:'Golf', H:'Hotel', I:'India', J:'Juliet',
  K:'Kilo', L:'Lima', M:'Mike', N:'November', O:'Oscar',
  P:'Papa', Q:'Quebec', R:'Romeo', S:'Sierra', T:'Tango',
  U:'Uniform', V:'Victor', W:'Whiskey', X:'X-Ray', Y:'Yankee',
  Z:'Zulu'
};

var NATO_MAP_ = {
  ALPHA:'A',ALFA:'A',BRAVO:'B',CHARLIE:'C',DELTA:'D',ECHO:'E',
  FOXTROT:'F',GOLF:'G',HOTEL:'H',INDIA:'I',JULIET:'J',JULIETT:'J',
  KILO:'K',LIMA:'L',MIKE:'M',NOVEMBER:'N',OSCAR:'O',PAPA:'P',
  QUEBEC:'Q',ROMEO:'R',SIERRA:'S',TANGO:'T',UNIFORM:'U',VICTOR:'V',
  WHISKEY:'W',XRAY:'X','X-RAY':'X',YANKEE:'Y',ZULU:'Z'
};

/**
 * Encode letters to NATO phonetic words ("HI" → "Hotel India").
 * Non-letter characters are passed through unchanged.
 * @param {string} text Input text
 * @return {string} Space-separated NATO words
 * @customfunction
 */
function NATO_ENCODE(text) {
  return String(text).toUpperCase().split('').map(function(c) {
    return NATO_ENC_[c] || c;
  }).join(' ');
}

/**
 * Decode NATO phonetic words to letters ("HOTEL INDIA" → "HI").
 * Accepts space or comma-separated words.
 * @param {string} words NATO phonetic words
 * @return {string} Decoded letters
 * @customfunction
 */
function NATO_DECODE(words) {
  return String(words).toUpperCase().split(/[\s,]+/).map(function(w) {
    return NATO_MAP_[w] || '?';
  }).join('');
}


// ================================================================
// BINARY
// ================================================================

/**
 * Convert a binary string to ASCII text. Accepts space-separated 7- or 8-bit groups.
 * @param {string} text Binary string (e.g. "01001000 01101001")
 * @return {string} Decoded text
 * @customfunction
 */
function FROM_BINARY(text) {
  return String(text).trim().split(/\s+/).map(function(b) {
    var n = parseInt(b, 2);
    return isNaN(n) ? '?' : String.fromCharCode(n);
  }).join('');
}

/**
 * Convert text to binary (8-bit groups, space-separated).
 * @param {string} text Input text
 * @return {string} Binary string
 * @customfunction
 */
function TO_BINARY(text) {
  return String(text).split('').map(function(c) {
    return c.charCodeAt(0).toString(2).padStart(8, '0');
  }).join(' ');
}


// ================================================================
// HEX
// ================================================================

/**
 * Convert a hex string to ASCII text. Accepts space-separated or continuous hex pairs.
 * @param {string} text Hex string (e.g. "48 65 6C 6C 6F" or "48656C6C6F")
 * @return {string} Decoded text
 * @customfunction
 */
function FROM_HEX(text) {
  var clean = String(text).replace(/\s+/g, '');
  if (clean.length % 2 !== 0) return 'ERROR: odd number of hex digits';
  var result = '';
  for (var i = 0; i < clean.length; i += 2) {
    var n = parseInt(clean.slice(i, i + 2), 16);
    if (isNaN(n)) return 'ERROR: invalid hex at position ' + i;
    result += String.fromCharCode(n);
  }
  return result;
}

/**
 * Convert text to uppercase hex pairs (space-separated).
 * @param {string} text Input text
 * @return {string} Hex string
 * @customfunction
 */
function TO_HEX(text) {
  return String(text).split('').map(function(c) {
    return c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0');
  }).join(' ');
}


// ================================================================
// BASE64
// ================================================================

/**
 * Decode a Base64 string to UTF-8 text.
 * @param {string} text Base64 encoded string
 * @return {string} Decoded text
 * @customfunction
 */
function FROM_BASE64(text) {
  try {
    var bytes = Utilities.base64Decode(String(text).trim());
    return Utilities.newBlob(bytes).getDataAsString('UTF-8');
  } catch(e) {
    return 'ERROR: ' + e.message;
  }
}

/**
 * Encode text to Base64 (UTF-8).
 * @param {string} text Input text
 * @return {string} Base64 encoded string
 * @customfunction
 */
function TO_BASE64(text) {
  return Utilities.base64Encode(String(text), Utilities.Charset.UTF_8);
}


// ================================================================
// EXTRACTION
// ================================================================

/**
 * Extract letters from text at given 1-based indices.
 * Only letters are counted when indexing (spaces and punctuation are skipped).
 * @param {string} text Source text
 * @param {string|number} indices Comma or space-separated 1-based indices
 * @return {string} Extracted letters concatenated
 * @customfunction
 */
function INDEX_LETTERS(text, indices) {
  var letters = String(text).replace(/[^A-Za-z]/g, '');
  return String(indices).split(/[\s,]+/).map(function(n) {
    var i = parseInt(n, 10);
    return (isNaN(i) || i < 1 || i > letters.length) ? '?' : letters[i - 1];
  }).join('');
}

/**
 * Extract every nth character from text, starting at a 1-based position.
 * Useful for acrostics, rail-fence-style extraction, and nth-letter patterns.
 * @param {string} text Source text
 * @param {number} n Step size
 * @param {number} [start=1] 1-based starting position
 * @return {string} Extracted characters
 * @customfunction
 */
function EVERY_NTH(text, n, start) {
  text = String(text);
  var s = (start ? parseInt(start, 10) : 1) - 1;
  var step = parseInt(n, 10);
  var result = '';
  for (var i = s; i < text.length; i += step) result += text[i];
  return result;
}

/**
 * Extract the first letter of each word. Useful for acrostic/hidden-word checks.
 * @param {string} text Input text
 * @return {string} First letters concatenated
 * @customfunction
 */
function FIRST_LETTERS(text) {
  return String(text).trim().split(/\s+/).map(function(w) {
    var m = w.match(/[A-Za-z]/);
    return m ? m[0] : '';
  }).join('');
}


// ================================================================
// BRAILLE
// ================================================================

var BRAILLE_MAP_ = {
  '1':'A','12':'B','14':'C','145':'D','15':'E','124':'F','1245':'G',
  '125':'H','24':'I','245':'J','13':'K','123':'L','134':'M','1345':'N',
  '135':'O','1234':'P','12345':'Q','1235':'R','234':'S','2345':'T',
  '136':'U','1236':'V','2456':'W','1346':'X','13456':'Y','1356':'Z'
};

/**
 * Decode Braille dot notation to letters.
 * Represent each cell as its raised dot numbers (1–6) joined by hyphens.
 * Separate cells with spaces. Example: "1 1-2 1-4" → "ABC"
 * @param {string} dots Dot notation (e.g. "1-2-5 1-5")
 * @return {string} Decoded letters
 * @customfunction
 */
function BRAILLE_DECODE(dots) {
  return String(dots).trim().split(/\s+/).map(function(cell) {
    var key = cell.split('-').map(Number).filter(function(n) {
      return n >= 1 && n <= 6;
    }).sort().join('');
    return BRAILLE_MAP_[key] || '?';
  }).join('');
}


// ================================================================
// POLYBIUS SQUARE
// ================================================================

/**
 * Decode a Polybius square cipher. Pairs of digits (1-5), I and J share cell 2-4.
 * @param {string} text Pairs of digits, space-separated or continuous
 * @return {string} Decoded text
 * @customfunction
 */
function POLYBIUS_DECODE(text) {
  var grid = [
    ['A','B','C','D','E'],
    ['F','G','H','IJ','K'],
    ['L','M','N','O','P'],
    ['Q','R','S','T','U'],
    ['V','W','X','Y','Z']
  ];
  var clean = String(text).replace(/\s+/g, '');
  if (clean.length % 2 !== 0) return 'ERROR: need even number of digits';
  var result = '';
  for (var i = 0; i < clean.length; i += 2) {
    var row = parseInt(clean[i], 10) - 1;
    var col = parseInt(clean[i+1], 10) - 1;
    if (row < 0 || row > 4 || col < 0 || col > 4) { result += '?'; continue; }
    result += grid[row][col];
  }
  return result;
}


// ================================================================
// MORE CIPHERS
// ================================================================

/**
 * Affine cipher decode: plain = a⁻¹·(cipher − b) mod 26. `a` must be coprime with 26.
 * @param {string} text Ciphertext
 * @param {number} a Multiplier (1,3,5,7,9,11,15,17,19,21,23,25)
 * @param {number} b Shift
 * @return {string} Plaintext
 * @customfunction
 */
function AFFINE_DECODE(text, a, b) {
  a = ((parseInt(a, 10) % 26) + 26) % 26;
  b = parseInt(b, 10) || 0;
  var inv = -1;
  for (var i = 1; i < 26; i++) if ((a * i) % 26 === 1) { inv = i; break; }
  if (inv < 0) return 'ERROR: a must be coprime with 26';
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var base = (c === c.toUpperCase()) ? 65 : 97;
    var x = c.charCodeAt(0) - base;
    return String.fromCharCode((((inv * (x - b)) % 26) + 26) % 26 + base);
  }).join('');
}

/**
 * Affine cipher encode: cipher = (a·plain + b) mod 26.
 * @param {string} text Plaintext
 * @param {number} a Multiplier (coprime with 26)
 * @param {number} b Shift
 * @return {string} Ciphertext
 * @customfunction
 */
function AFFINE_ENCODE(text, a, b) {
  a = parseInt(a, 10); b = parseInt(b, 10) || 0;
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var base = (c === c.toUpperCase()) ? 65 : 97;
    var x = c.charCodeAt(0) - base;
    return String.fromCharCode((((a * x + b) % 26) + 26) % 26 + base);
  }).join('');
}

function _keyedAlphabet_(key) {
  var seen = {}, out = '';
  (String(key).toUpperCase().replace(/[^A-Z]/g, '') + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').split('').forEach(function(c) {
    if (!seen[c]) { seen[c] = true; out += c; }
  });
  return out;
}

/**
 * Keyed alphabet: the keyword (deduplicated) followed by the rest of A–Z.
 * @param {string} key Keyword
 * @return {string} 26-letter keyed alphabet
 * @customfunction
 */
function KEYED_ALPHABET(key) {
  return _keyedAlphabet_(key);
}

/**
 * Keyword substitution decode: ciphertext letters are looked up in the keyed alphabet
 * (KEYWORD + remaining letters) and replaced by the plain alphabet letter at that position.
 * @param {string} text Ciphertext
 * @param {string} key Keyword
 * @return {string} Plaintext
 * @customfunction
 */
function KEYWORD_DECODE(text, key) {
  var ka = _keyedAlphabet_(key);
  return String(text).split('').map(function(c) {
    var i = ka.indexOf(c.toUpperCase());
    if (i < 0) return c;
    var p = String.fromCharCode(65 + i);
    return c === c.toUpperCase() ? p : p.toLowerCase();
  }).join('');
}

/**
 * Keyword substitution encode (plain A–Z → keyed alphabet).
 * @param {string} text Plaintext
 * @param {string} key Keyword
 * @return {string} Ciphertext
 * @customfunction
 */
function KEYWORD_ENCODE(text, key) {
  var ka = _keyedAlphabet_(key);
  return String(text).split('').map(function(c) {
    if (!/[A-Za-z]/.test(c)) return c;
    var e = ka[c.toUpperCase().charCodeAt(0) - 65];
    return c === c.toUpperCase() ? e : e.toLowerCase();
  }).join('');
}

function _railPattern_(n, rails) {
  var pat = [], r = 0, dir = 1;
  for (var i = 0; i < n; i++) {
    pat.push(r);
    if (rails > 1) {
      if (r === 0) dir = 1; else if (r === rails - 1) dir = -1;
      r += dir;
    }
  }
  return pat;
}

/**
 * Rail fence (zigzag) encode.
 * @param {string} text Plaintext (spaces are kept as characters — strip them first if needed)
 * @param {number} rails Number of rails
 * @return {string} Ciphertext
 * @customfunction
 */
function RAILFENCE_ENCODE(text, rails) {
  text = String(text); rails = parseInt(rails, 10);
  var pat = _railPattern_(text.length, rails), out = '';
  for (var r = 0; r < rails; r++)
    for (var i = 0; i < text.length; i++) if (pat[i] === r) out += text[i];
  return out;
}

/**
 * Rail fence (zigzag) decode.
 * @param {string} text Ciphertext
 * @param {number} rails Number of rails
 * @return {string} Plaintext
 * @customfunction
 */
function RAILFENCE_DECODE(text, rails) {
  text = String(text); rails = parseInt(rails, 10);
  var pat = _railPattern_(text.length, rails), res = new Array(text.length), k = 0;
  for (var r = 0; r < rails; r++)
    for (var i = 0; i < text.length; i++) if (pat[i] === r) res[i] = text[k++];
  return res.join('');
}

/**
 * Bacon cipher decode. Accepts A/B, 0/1, or mixed-case text (lowercase = A, uppercase = B)
 * in groups of 5. Other characters are ignored.
 * @param {string} text Bacon-encoded input
 * @param {boolean} [classic=FALSE] TRUE for the 24-letter alphabet (I=J, U=V)
 * @return {string} Decoded letters
 * @customfunction
 */
function BACON_DECODE(text, classic) {
  text = String(text);
  var bits;
  if (/^[\sABab]+$/.test(text)) bits = text.toUpperCase().replace(/[^AB]/g, '').replace(/A/g, '0').replace(/B/g, '1');
  else if (/^[\s01]+$/.test(text)) bits = text.replace(/[^01]/g, '');
  else bits = text.replace(/[^A-Za-z]/g, '').split('').map(function(c) { return c === c.toUpperCase() ? '1' : '0'; }).join('');
  var alpha = classic ? 'ABCDEFGHIKLMNOPQRSTUWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  var out = '';
  for (var i = 0; i + 5 <= bits.length; i += 5) {
    var n = parseInt(bits.slice(i, i + 5), 2);
    out += n < alpha.length ? alpha[n] : '?';
  }
  return out;
}


// ================================================================
// MORE SYMBOL LANGUAGES
// ================================================================

/**
 * Encode letters to Braille dot notation ("HE" → "1-2-5 1-5").
 * @param {string} text Input text (letters only; others are dropped)
 * @return {string} Space-separated dot cells
 * @customfunction
 */
function BRAILLE_ENCODE(text) {
  var rev = {};
  for (var k in BRAILLE_MAP_) rev[BRAILLE_MAP_[k]] = k.split('').join('-');
  return String(text).toUpperCase().replace(/[^A-Z]/g, '').split('').map(function(c) {
    return rev[c];
  }).join(' ');
}

// Positions as seen by the viewer, counted clockwise from straight down:
// 0=down, 1=down-left, 2=left, 3=up-left, 4=up, 5=up-right, 6=right, 7=down-right
var SEMAPHORE_MAP_ = {
  '01':'A','02':'B','03':'C','04':'D','05':'E','06':'F','07':'G',
  '12':'H','13':'I','14':'K','15':'L','16':'M','17':'N',
  '23':'O','24':'P','25':'Q','26':'R','27':'S',
  '34':'T','35':'U','36':'Y','37':'#CANCEL',
  '45':'#NUMERIC','46':'J','47':'V',
  '56':'W','57':'X',
  '67':'Z'
};

/**
 * Decode flag semaphore. Each letter is a pair of arm positions (0–7, viewer's perspective,
 * clockwise from straight down: 0=down, 1=down-left, 2=left, 3=up-left, 4=up, 5=up-right,
 * 6=right, 7=down-right), written like "0-1" or "01". Separate letters with spaces.
 * Set mirror=TRUE if the figures are drawn from the signaller's perspective.
 * @param {string} pairs e.g. "0-1 0-2"
 * @param {boolean} [mirror=FALSE] Mirror left/right before decoding
 * @return {string} Decoded letters
 * @customfunction
 */
function SEMAPHORE_DECODE(pairs, mirror) {
  return String(pairs).trim().split(/[\s,]+/).filter(Boolean).map(function(cell) {
    var d = cell.replace(/[^0-7]/g, '').split('').map(Number);
    if (d.length !== 2) return '?';
    if (mirror) d = d.map(function(x) { return (8 - x) % 8; });
    d.sort();
    var v = SEMAPHORE_MAP_[d.join('')];
    return (!v || v[0] === '#') ? '?' : v;
  }).join('');
}


// ================================================================
// PHONE KEYPAD
// ================================================================

var KEYPAD_ = { '2':'ABC','3':'DEF','4':'GHI','5':'JKL','6':'MNO','7':'PQRS','8':'TUV','9':'WXYZ' };

/**
 * Multitap decode ("44 33 555 555 666" → "HELLO"). Groups are separated by spaces;
 * runs of different digits are split automatically. 0 = space.
 * @param {string} digits Multitap digit groups
 * @return {string} Decoded text
 * @customfunction
 */
function MULTITAP_DECODE(digits) {
  var groups = [];
  String(digits).split(/[^\d]+/).filter(Boolean).forEach(function(g) {
    (g.match(/(\d)\1*/g) || []).forEach(function(r) { groups.push(r); });
  });
  return groups.map(function(g) {
    if (g[0] === '0') return ' ';
    var keys = KEYPAD_[g[0]];
    if (!keys) return '?';
    return keys[(g.length - 1) % keys.length];
  }).join('');
}

/**
 * Phone digits → letter pattern for nutrimatic/regex ("43556" → "[ghi][def][jkl][jkl][mno]").
 * One digit per letter (T9-style); feed the result to NUTRIMATIC_URL to find words.
 * @param {string} digits Keypad digits (2–9)
 * @return {string} Bracketed character-class pattern
 * @customfunction
 */
function T9_PATTERN(digits) {
  return String(digits).replace(/[^\d]/g, '').split('').map(function(d) {
    return KEYPAD_[d] ? '[' + KEYPAD_[d].toLowerCase() + ']' : (d === '0' ? ' ' : '?');
  }).join('');
}

/**
 * Letters → phone keypad digits ("HELLO" → "43556").
 * @param {string} text Input text
 * @return {string} Digits
 * @customfunction
 */
function T9_ENCODE(text) {
  return String(text).toUpperCase().split('').map(function(c) {
    if (c === ' ') return '0';
    for (var k in KEYPAD_) if (KEYPAD_[k].indexOf(c) >= 0) return k;
    return '';
  }).join('');
}


// ================================================================
// PERIODIC TABLE / ROMAN NUMERALS
// ================================================================

var ELEMENTS_ = ('H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,' +
  'F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,' +
  'Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,' +
  'Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,' +
  'Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,' +
  'Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,' +
  'I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,' +
  'Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,' +
  'Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,' +
  'Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,' +
  'Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,' +
  'Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,' +
  'No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,' +
  'Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,' +
  'Lv Livermorium,Ts Tennessine,Og Oganesson').split(',').map(function(s) { return s.split(' '); });

/**
 * Periodic table lookup. A number returns the symbol; a symbol or name returns the atomic number.
 * Accepts several space/comma-separated values: ELEMENT("1 2 3") → "H He Li".
 * @param {string|number} value Atomic number(s), symbol(s), or element name(s)
 * @param {string} [output] Force output: "symbol", "name", or "number"
 * @return {string} Converted value(s)
 * @customfunction
 */
function ELEMENT(value, output) {
  output = output ? String(output).toLowerCase() : '';
  return String(value).trim().split(/[\s,]+/).filter(Boolean).map(function(v) {
    var idx = -1;
    if (/^\d+$/.test(v)) idx = parseInt(v, 10) - 1;
    else for (var i = 0; i < ELEMENTS_.length; i++) {
      if (ELEMENTS_[i][0].toLowerCase() === v.toLowerCase() || ELEMENTS_[i][1].toLowerCase() === v.toLowerCase()) { idx = i; break; }
    }
    if (idx < 0 || idx >= ELEMENTS_.length) return '?';
    var mode = output || (/^\d+$/.test(v) ? 'symbol' : 'number');
    if (mode === 'name') return ELEMENTS_[idx][1];
    if (mode === 'number') return String(idx + 1);
    return ELEMENTS_[idx][0];
  }).join(' ');
}

/**
 * Integer → Roman numerals (1–3999).
 * @param {number} n Integer
 * @return {string} Roman numeral
 * @customfunction
 */
function TO_ROMAN(n) {
  n = parseInt(n, 10);
  if (isNaN(n) || n < 1 || n > 3999) return 'ERROR: 1–3999 only';
  var vals = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  var out = '';
  vals.forEach(function(p) { while (n >= p[0]) { out += p[1]; n -= p[0]; } });
  return out;
}

/**
 * Roman numerals → integer ("MCMXCIV" → 1994).
 * @param {string} s Roman numeral
 * @return {number} Integer value
 * @customfunction
 */
function FROM_ROMAN(s) {
  var map = { I:1, V:5, X:10, L:50, C:100, D:500, M:1000 };
  s = String(s).toUpperCase().replace(/[^IVXLCDM]/g, '');
  var total = 0;
  for (var i = 0; i < s.length; i++) {
    var v = map[s[i]], nxt = map[s[i + 1]] || 0;
    total += v < nxt ? -v : v;
  }
  return total;
}


// ================================================================
// WORD TOOLS
// ================================================================

/**
 * Uppercase letters only — strips spaces, punctuation, digits ("Ice-cream!" → "ICECREAM").
 * @param {string} text Input text
 * @return {string} Letters only
 * @customfunction
 */
function ALPHA_ONLY(text) {
  return String(text).toUpperCase().replace(/[^A-Z]/g, '');
}

/**
 * Letters sorted alphabetically — an anagram key ("LISTEN" → "EILNST").
 * @param {string} text Input text
 * @return {string} Sorted letters
 * @customfunction
 */
function SORT_LETTERS(text) {
  return ALPHA_ONLY(text).split('').sort().join('');
}

/**
 * TRUE if two strings are anagrams of each other (ignoring case, spaces, punctuation).
 * @param {string} a First text
 * @param {string} b Second text
 * @return {boolean}
 * @customfunction
 */
function IS_ANAGRAM(a, b) {
  return SORT_LETTERS(a) === SORT_LETTERS(b);
}

/**
 * Letter bank: the set of distinct letters, sorted ("BANANA" → "ABN").
 * @param {string} text Input text
 * @return {string} Distinct letters
 * @customfunction
 */
function LETTER_BANK(text) {
  var seen = {};
  ALPHA_ONLY(text).split('').forEach(function(c) { seen[c] = true; });
  return Object.keys(seen).sort().join('');
}

/**
 * Enumeration of a phrase ("ICE CREAM" → "(3 5)", "X-RAY" → "(1-3)").
 * @param {string} text Phrase
 * @return {string} Word lengths
 * @customfunction
 */
function ENUMERATION(text) {
  var out = String(text).trim().replace(/[A-Za-z0-9']+/g, function(w) { return String(w.replace(/'/g, '').length); })
    .replace(/\s+/g, ' ').replace(/[^\d -]/g, '');
  return '(' + out.trim() + ')';
}

/**
 * Letter frequency table (spills two columns: Letter, Count), most frequent first.
 * @param {string|Array} text Input text or range
 * @return {Array} Table of [letter, count]
 * @customfunction
 */
function LETTER_COUNTS(text) {
  var s = Array.isArray(text) ? text.flat().join(' ') : String(text);
  var counts = {};
  ALPHA_ONLY(s).split('').forEach(function(c) { counts[c] = (counts[c] || 0) + 1; });
  var rows = Object.keys(counts).map(function(k) { return [k, counts[k]]; });
  rows.sort(function(x, y) { return y[1] - x[1] || (x[0] < y[0] ? -1 : 1); });
  return [['Letter', 'Count']].concat(rows);
}


// ================================================================
// RANGE EXTRACTION
// ================================================================

function _flatCol_(r) {
  return Array.isArray(r) ? r.map(function(row) { return Array.isArray(row) ? row[0] : row; }) : [r];
}

/**
 * Diagonal read: the i-th letter of the i-th row (letters only; blanks are skipped).
 * Classic extraction for an ordered answer list.
 * @param {Array} range Column of words
 * @return {string} Extracted letters
 * @customfunction
 */
function DIAGONAL(range) {
  var words = _flatCol_(range).filter(function(w) { return String(w).trim() !== ''; });
  return words.map(function(w, i) { return INDEX_LETTERS(w, i + 1); }).join('');
}

/**
 * Vectorised INDEX_LETTERS over two columns: takes letter idx[i] of word[i] and joins them.
 * Rows where either cell is blank are skipped.
 * @param {Array} words Column of words
 * @param {Array} indices Column of 1-based indices
 * @return {string} Extracted letters
 * @customfunction
 */
function INDEX_RANGE(words, indices) {
  var w = _flatCol_(words), ix = _flatCol_(indices), out = '';
  for (var i = 0; i < w.length; i++) {
    if (String(w[i]).trim() === '' || String(ix[i] === undefined ? '' : ix[i]).trim() === '') continue;
    out += INDEX_LETTERS(w[i], ix[i]);
  }
  return out;
}


// ================================================================
// SEARCH LINKS
// ================================================================

/**
 * Build a nutrimatic.org search URL for a pattern (e.g. "A*BC" or T9_PATTERN output).
 * @param {string} pattern Nutrimatic pattern
 * @return {string} URL
 * @customfunction
 */
function NUTRIMATIC_URL(pattern) {
  return 'https://nutrimatic.org/2024/?q=' + encodeURIComponent(String(pattern)) + '&go=Go';
}

/**
 * Build a OneLook search URL (wildcards: ? = one letter, * = any run).
 * @param {string} pattern OneLook pattern, e.g. "c?t" or "*ship"
 * @return {string} URL
 * @customfunction
 */
function ONELOOK_URL(pattern) {
  return 'https://www.onelook.com/?w=' + encodeURIComponent(String(pattern));
}
