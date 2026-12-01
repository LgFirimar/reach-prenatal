# Printable QR code and poster

- `poster.pdf`: letter-size poster for the waiting room (print in colour).
- `reach-app-qr.png` / `.svg`: the QR code alone, for flyers, cards or Canva designs.

The QR opens https://lgfirimar.github.io/reach-prenatal/.
**If the app moves to another address (for example a custom domain), regenerate before printing more:**

```sh
APP_URL=https://new-address/ node scripts/make-qr.mjs
```

Old printed posters will stop working if the address changes, so choose the final address before printing many.

## Canva version

An editable 18 × 24 in poster is in Canva: "REACH Midwives prenatal app waiting-room poster" (https://www.canva.com/d/ixYn5A_7wR1hZQo). It uses the same wording, colours and QR as `poster.pdf`.

**Always use the real QR file (`reach-app-qr.png`) in Canva.** Canva's AI design generator redraws QR codes as pictures that look right but do not scan. If you make a new design, replace its QR with `reach-app-qr.png` (in Canva: select the image → Replace), then test it with a phone camera before printing.
