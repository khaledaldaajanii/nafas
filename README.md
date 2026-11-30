# نَفَس · Nafas

Neighbourhood respiratory early warning for Riyadh.

| Path | What it is |
| --- | --- |
| `/` | Command centre for health clusters and hospitals: district risk map, emergency-department readiness board, AI models, and a live panel that sends alerts to patient phones |
| `/app/` | Patient app (installable PWA, Arabic, English, Urdu) with real push notifications |
| `/api/` | Small push server (Vercel functions): stores phone subscriptions by district and sends Web Push alerts |

**Prototype. All air readings, patients and hospitals are simulated.** Not a medical device.

- Live: https://nafas-sa.vercel.app (command centre) and https://nafas-sa.vercel.app/app/ (patient app)
- Mirror: https://khaledaldaajanii.github.io/nafas/ (static; uses the Vercel API for push)
- Push storage: Upstash Redis (free tier) through the Vercel integration. VAPID keys are generated on the server on first use.
- iPhone: web push works only after "Add to Home Screen" (iOS 16.4 or later).
- District boundaries: National Address data via the open [Saudi-Arabia-Regions-Cities-and-Districts](https://github.com/homaily/Saudi-Arabia-Regions-Cities-and-Districts) dataset (GPL-2.0), simplified for display.
- QR codes: [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT), in `vendor/`.
