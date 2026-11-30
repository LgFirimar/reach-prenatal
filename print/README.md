# Printable QR code and poster

- `poster.pdf`: letter-size poster for the waiting room (print in colour).
- `reach-app-qr.png` / `.svg`: the QR code alone, for flyers, cards or Canva designs.

The QR opens https://lgfirimar.github.io/reach-prenatal/.
**If the app moves to another address (for example a custom domain), regenerate before printing more:**

```sh
APP_URL=https://new-address/ node scripts/make-qr.mjs
```

Old printed posters will stop working if the address changes, so choose the final address before printing many.
