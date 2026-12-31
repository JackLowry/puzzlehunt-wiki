# Tools

## Online Tools

### General / Multi-purpose

| Tool | Best for |
|------|----------|
| [dcode.fr](https://www.dcode.fr) | The single best bookmark — 500+ ciphers, cipher identifier, frequency analysis |
| [CyberChef](https://gchq.github.io/CyberChef/) | Chaining transforms (e.g. Base64 → hex → XOR → UTF-8) |
| [Boxentriq](https://www.boxentriq.com/code-breaking) | Cipher analysis tools, index of coincidence, frequency charts |

### Word & Pattern Matching

| Tool | Best for |
|------|----------|
| [nutrimatic](https://nutrimatic.org) | Pattern search with wildcards over common English; great for extraction |
| [Qat](https://www.quinapalus.com/qat.html) | Highly expressive constraint-based word search |
| [OneLook](https://www.onelook.com) | Dictionary + reverse dictionary, wildcard search |
| [quipqiup](https://quipqiup.com) | Automatic substitution cipher cracker |
| [Anagram Solver (dcode)](https://www.dcode.fr/anagram-solver) | Multi-word anagrams |

### Image & Visual

| Tool | Best for |
|------|----------|
| [Aperi'Solve](https://www.aperisolve.com) | All-in-one stego: LSB, zsteg, binwalk, strings |
| [StegOnline](https://stylesuxx.github.io/steganography/) | LSB encode/decode |
| [Forensically](https://29a.ch/photo-forensics/) | ELA, clone detection, noise analysis |

### Audio

| Tool | Best for |
|------|----------|
| [Sonic Visualiser](https://www.sonicvisualiser.org) | Spectrogram view, pitch analysis |
| [Audacity](https://www.audacityteam.org) | General audio editing, reverse, speed change |
| [DTMF Decoder](https://www.dialabc.com/sound/detect/) | Phone tone decoding |

### Cryptography

| Tool | Best for |
|------|----------|
| [dcode.fr Cipher ID](https://www.dcode.fr/cipher-identifier) | Paste ciphertext, get ranked list of likely ciphers |
| [CrypTool Online](https://www.cryptool.org/en/cto/) | Classical and modern ciphers with visualization |

---

## Python Notebooks { #python-notebooks }

Interactive Python notebooks for batch decoding and pulling/pushing data from the hunt tracking sheet.
Runs locally via JupyterLab with real-time collaborative editing (multiple teammates can work in the same notebook simultaneously).

### Setup (one-time)

**1. Create the conda environment**
```bash
conda env create -f environment.yml   # creates puzzlehunt-solve env
conda activate puzzlehunt-solve
python -m ipykernel install --user --name puzzlehunt-solve
```

**2. Get Google OAuth credentials (~5 min)**

1. Go to [Google Cloud Console](https://console.cloud.google.com) → create a project
2. Enable **Google Sheets API** and **Google Drive API**
3. Go to **Credentials → Create credentials → OAuth client ID → Desktop app**
4. Download the JSON and save it as `credentials.json` in the repo root *(already in `.gitignore` — never commit it)*
5. Copy `credentials.json.example` to see the expected structure

**3. Start JupyterLab**
```bash
conda activate puzzlehunt-solve
jupyter lab --ip=0.0.0.0 --no-browser
```

### Sharing with teammates

| Scenario | How |
|----------|-----|
| Same WiFi | Share your local IP, e.g. `http://192.168.1.5:8888/?token=...` |
| Remote | Run `ngrok http 8888` → share the `https://....ngrok-free.app` URL |

**ngrok** creates a temporary public HTTPS tunnel to your local machine. Install from [ngrok.com](https://ngrok.com), then `ngrok http 8888` in a second terminal. Paste the URL + Jupyter token in team chat. Free tier is sufficient for a hunt.

### Notebooks

| Notebook | Purpose |
|----------|---------|
| [`notebooks/hunt_tools.ipynb`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/notebooks/hunt_tools.ipynb) | Connect to the hunt sheet, load puzzle list, write answers back, batch decoders |
| [`notebooks/encodings.ipynb`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/notebooks/encodings.ipynb) | Python ports of the Sheets functions + frequency analysis + bulk/chained operations |

The first run of `hunt_tools.ipynb` opens a browser tab to authenticate with your Google account. Subsequent runs skip this step (token is cached in `~/.config/gspread/`).

---

## Google Sheets Toolkit { #sheets-toolkit }

A Google Sheet with custom `=FUNCTION()` formulas for in-hunt decoding.

**→ [Make a copy of the Toolkit](#)** *(link coming — see setup below)*

!!! tip "Using the hunt tracker?"
    Every puzzle sheet created by the [puzzle-hunt-tracker](https://github.com/JackLowry/puzzle-hunt-tracker) is a copy of this toolkit, so all functions below already work there.

### Setup (one-time, ~2 minutes)

1. Open a new Google Sheet
2. Click **Extensions → Apps Script**
3. Delete the placeholder code, paste the contents of [`sheets/Code.gs`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/sheets/Code.gs)
4. *(Optional)* Add a second file named `Setup.gs` with [`sheets/Setup.gs`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/sheets/Setup.gs) — it builds the pre-built tabs below the next time the sheet opens
5. Hit **Save** (floppy disk icon), then close the Apps Script tab
6. All `=FUNCTION_NAME()` formulas are now available in your sheet

To check everything works, add [`sheets/Tests.gs`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/sheets/Tests.gs) too and run `RUN_TESTS` from the Apps Script editor (or locally: `node sheets/run_tests.js`).

### Available Functions

| Function | Example | Output |
|----------|---------|--------|
| `=CAESAR(text, shift)` | `=CAESAR("KHOOR", -3)` | `HELLO` |
| `=ROT13(text)` | `=ROT13("URYYB")` | `HELLO` |
| `=ATBASH(text)` | `=ATBASH("SVOOL")` | `HELLO` |
| `=VIGENERE_DECODE(text, key)` | `=VIGENERE_DECODE("RIJVS", "KEY")` | `HELLO` |
| `=VIGENERE_ENCODE(text, key)` | — | — |
| `=A1Z26_ENCODE(text)` | `=A1Z26_ENCODE("CAB")` | `3 1 2` |
| `=A1Z26_DECODE(nums)` | `=A1Z26_DECODE("8 5 12 12 15")` | `HELLO` |
| `=MORSE_ENCODE(text)` | `=MORSE_ENCODE("HI")` | `.... ..` |
| `=MORSE_DECODE(code)` | `=MORSE_DECODE(".... ..")` | `HI` |
| `=NATO_ENCODE(text)` | `=NATO_ENCODE("HI")` | `Hotel India` |
| `=NATO_DECODE(words)` | `=NATO_DECODE("HOTEL INDIA")` | `HI` |
| `=FROM_BINARY(text)` | `=FROM_BINARY("01001000")` | `H` |
| `=TO_BINARY(text)` | `=TO_BINARY("H")` | `01001000` |
| `=FROM_HEX(text)` | `=FROM_HEX("48")` | `H` |
| `=TO_HEX(text)` | `=TO_HEX("H")` | `48` |
| `=FROM_BASE64(text)` | `=FROM_BASE64("SGVsbG8=")` | `Hello` |
| `=INDEX_LETTERS(text, indices)` | `=INDEX_LETTERS("HELLO", "1,3,5")` | `HLO` |
| `=EVERY_NTH(text, n, start)` | `=EVERY_NTH("ABCDEF", 2, 1)` | `ACE` |
| `=FIRST_LETTERS(text)` | `=FIRST_LETTERS("Hunt Every Note To Erase Resolve")` | `HENTER` |
| `=POLYBIUS_DECODE(text)` | `=POLYBIUS_DECODE("23 15 31 31 34")` | `HELLO` |
| `=BRAILLE_DECODE(dots)` | `=BRAILLE_DECODE("1-2-5 1-5")` | `HE` |

#### More ciphers

| Function | Example | Output |
|----------|---------|--------|
| `=AFFINE_DECODE(text, a, b)` | `=AFFINE_DECODE("RCLLA", 5, 8)` | `HELLO` |
| `=AFFINE_ENCODE(text, a, b)` | `=AFFINE_ENCODE("HELLO", 5, 8)` | `RCLLA` |
| `=KEYED_ALPHABET(key)` | `=KEYED_ALPHABET("ZEBRA")` | `ZEBRACDFGHIJ…` |
| `=KEYWORD_DECODE(text, key)` | `=KEYWORD_DECODE("FAJJM", "ZEBRA")` | `HELLO` |
| `=KEYWORD_ENCODE(text, key)` | `=KEYWORD_ENCODE("HELLO", "ZEBRA")` | `FAJJM` |
| `=RAILFENCE_DECODE(text, rails)` | `=RAILFENCE_DECODE("WECRERDSOEEAIVD", 3)` | `WEAREDISCOVERED` |
| `=RAILFENCE_ENCODE(text, rails)` | — | — |
| `=BACON_DECODE(text, [classic])` | `=BACON_DECODE("AABBA AABBB")` | `GH` |

`BACON_DECODE` accepts A/B, 0/1, or mixed-case text (lowercase = A, uppercase = B). Pass `TRUE` as the second argument for the 24-letter (I=J, U=V) alphabet.

#### Symbols, keypad, periodic table

| Function | Example | Output |
|----------|---------|--------|
| `=BRAILLE_ENCODE(text)` | `=BRAILLE_ENCODE("HE")` | `1-2-5 1-5` |
| `=SEMAPHORE_DECODE(pairs, [mirror])` | `=SEMAPHORE_DECODE("0-1 0-2 0-3")` | `ABC` |
| `=MULTITAP_DECODE(digits)` | `=MULTITAP_DECODE("44 33 555 555 666")` | `HELLO` |
| `=T9_ENCODE(text)` | `=T9_ENCODE("HELLO")` | `43556` |
| `=T9_PATTERN(digits)` | `=T9_PATTERN("43")` | `[ghi][def]` |
| `=ELEMENT(value, [output])` | `=ELEMENT("1 2 3")` / `=ELEMENT("Fe")` / `=ELEMENT(79, "name")` | `H He Li` / `26` / `Gold` |
| `=TO_ROMAN(n)` | `=TO_ROMAN(1994)` | `MCMXCIV` |
| `=FROM_ROMAN(s)` | `=FROM_ROMAN("MCMXCIV")` | `1994` |

Semaphore positions are seen from the viewer, clockwise from straight down: `0`=down, `1`=down-left, `2`=left, `3`=up-left, `4`=up, `5`=up-right, `6`=right, `7`=down-right. See [Semaphore](symbol-languages/semaphore.md).

#### Word tools & extraction

| Function | Example | Output |
|----------|---------|--------|
| `=ALPHA_ONLY(text)` | `=ALPHA_ONLY("Ice-cream!")` | `ICECREAM` |
| `=SORT_LETTERS(text)` | `=SORT_LETTERS("LISTEN")` | `EILNST` |
| `=IS_ANAGRAM(a, b)` | `=IS_ANAGRAM("Listen", "Silent")` | `TRUE` |
| `=LETTER_BANK(text)` | `=LETTER_BANK("BANANA")` | `ABN` |
| `=ENUMERATION(text)` | `=ENUMERATION("ICE CREAM")` | `(3 5)` |
| `=LETTER_COUNTS(text)` | `=LETTER_COUNTS(A1:A20)` | spills Letter / Count table |
| `=DIAGONAL(range)` | `=DIAGONAL(A2:A6)` with CAT, DOG, RUG | `COG` |
| `=INDEX_RANGE(words, indices)` | `=INDEX_RANGE(A2:A10, B2:B10)` | one letter per row, joined |
| `=NUTRIMATIC_URL(pattern)` | `=NUTRIMATIC_URL(T9_PATTERN("43556"))` | search link |
| `=ONELOOK_URL(pattern)` | `=ONELOOK_URL("c?t")` | search link |

### Pre-built Tabs

- **Caesar Brute Force** — paste ciphertext, see all 26 shifts at once
- **Vigenère** — key in one cell, decoded text updates live
- **Morse** — one column in, one column decoded
- **Index Extraction** — paste a word list, extract nth letters per row
- **A1Z26** — bulk letter ↔ number conversion
- **Scratch** — blank workspace with all functions available

### Tips

- Wrap any function in `ARRAYFORMULA` to apply it to a whole column at once: `=ARRAYFORMULA(CAESAR(A2:A, 13))`
- Chain decodes with nested calls: `=A1Z26_DECODE(FROM_BINARY(A1))`
- Native `=CHAR(n)` and `=CODE(c)` cover basic ASCII without needing custom functions
