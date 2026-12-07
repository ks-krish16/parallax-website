# Parallax portable EEG

Requires Node.js 22.9 or newer and npm. The ZIP includes the production build. To run it, enter the parallax_1 directory, run `npm ci` and then `npm start`. Open http://localhost:3000.

To install all development dependencies and rebuild from source:

    npm ci
    npm ci --prefix client
    npm run build
    npm start

Open http://localhost:3000. Express serves the built frontend, the six local GLBs and the contact endpoint. For development, start both `npm run dev:server` and `npm run dev:client` in separate terminals, then open http://localhost:5173. The Vite proxy forwards API calls to port 3000.

The default port is 3000. To override it, copy .env.example to .env, edit PORT, and run `node --env-file=.env server/index.js`. Never place secrets in client code or in VITE-prefixed environment variables.

## Contact

POST /api/contact checks and cleans name, email, optional organisation and message, rejects honeypot submissions and limits each connection IP to eight requests per ten minutes. The endpoint returns plain text for an email draft. The visitor picks one of three published addresses, opens their email app and sends the draft. No mail provider, private delivery inbox, CAPTCHA, message database or credentials are configured. The in-memory limiter is per server process. Behind a reverse proxy the limit is shared by connections from that proxy.

## Editing

- Homepage and mission copy: client/src/pages/Home.jsx
- Public email addresses and draft form: client/src/components/Contact.jsx
- Hardware and montage tables: client/src/data/devices.js and electrodes.js
- Interactive brain: import NeuronBrain from client/src/components/brain/NeuronBrain.jsx. Use <NeuronBrain /> inside any sized section. Counts, palette, cascade timing and propagation settings are in its config.js.
- The nine EEG traces depict simulated activity. They are not measurements from a person.
- The six GLBs are local. The optional Sketchfab electrode map uses an external connection when opened.

The screenshots directory contains desktop and mobile homepage views and each fitted-device page.
