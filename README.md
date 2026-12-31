# expense-app

支出紀錄: a small expense tracker for iPhone, in Traditional Chinese and English.

Expenses are kept in the browser on the phone that adds them, and in a private Google Sheet if sharing is set up. No expenses are stored in this repository.

- `docs/` is the site that GitHub Pages serves.
- `src/` holds the app and its on-phone storage. After changing it, run `python3 build.py`.

## Receipt scanning

A photo of a receipt is read on the phone by [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0, in `docs/ocr/`), in Traditional Chinese and English. The photo is never uploaded or kept. `src/receipt.js` finds the total, date, shop and category in the text.

## Sharing between phones

Sharing is off until someone sets it up. It uses a Google Sheet the family owns: paste `google-sheet/Code.gs` into the sheet's Apps Script editor, deploy it as a web app (execute as you, access for anyone) and paste its address into the app's settings. The first phone to connect creates a secret key; other phones join with its invite code. Never put the web app address or an invite code in this repository.
