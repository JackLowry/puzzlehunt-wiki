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
| [`notebooks/encodings.ipynb`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/notebooks/encodings.ipynb) | Python ports of all 20 Sheets functions + frequency analysis + bulk/chained operations |

The first run of `hunt_tools.ipynb` opens a browser tab to authenticate with your Google account. Subsequent runs skip this step (token is cached in `~/.config/gspread/`).

---

## Google Sheets Toolkit { #sheets-toolkit }

A Google Sheet with custom `=FUNCTION()` formulas for in-hunt decoding.

**→ [Make a copy of the Toolkit](#)** *(link coming — see setup below)*

### Setup (one-time, ~2 minutes)

1. Open a new Google Sheet
2. Click **Extensions → Apps Script**
3. Delete the placeholder code, paste the contents of [`sheets/Code.gs`](https://github.com/JackLowry/puzzlehunt-wiki/blob/main/sheets/Code.gs)
4. Hit **Save** (floppy disk icon), then close the Apps Script tab
5. All `=FUNCTION_NAME()` formulas are now available in your sheet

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
| `=POLYBIUS_DECODE(text)` | `=POLYBIUS_DECODE("23 15 12 12 34")` | `HELLO` |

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
