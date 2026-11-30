# Printable QR code and poster

- `poster.pdf`: letter-size poster for the waiting room (print in colour).
- `reach-app-qr.png` / `.svg`: the QR code alone, for flyers, cards or Canva designs.

The QR opens https://lgfirimar.github.io/reach-prenatal/.
**If the app moves to another address (for example a custom domain), regenerate before printing more:**

```sh
APP_URL=https://new-address/ node scripts/make-qr.mjs
```

Old printed posters will stop working if the address changes, so choose the final address before printing many.

## Editing in Canva

`canva/reach-poster-letter.pptx` (letter poster) and `canva/reach-card-4x6.pptx` (4×6 in handout card) are editable copies for Canva.
In Canva: **Create a design → Import file** → pick the `.pptx`. Text, colours and layout stay editable (font: Lato, REACH colours).
Regenerate after changing the QR or the URL: `python3 scripts/make-canva-pptx.py` (needs `pip install python-pptx`).
