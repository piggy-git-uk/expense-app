# expense-app

支出紀錄: a small expense tracker for iPhone, in Traditional Chinese and English.

Expenses are kept only in the browser on the phone that adds them. Nothing is sent to a server, and no expenses are stored in this repository.

- `docs/` is the site that GitHub Pages serves.
- `src/` holds the app and its on-phone storage. After changing it, run `python3 build.py`.

## Receipt scanning

A photo of a receipt is read on the phone by [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0, in `docs/ocr/`), in Traditional Chinese and English. The photo is never uploaded or kept. `src/receipt.js` finds the total, date, shop and category in the text.
