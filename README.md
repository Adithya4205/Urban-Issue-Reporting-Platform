# Urban Report

Residents can pin a street problem to a map, attach a photo and describe what needs attention. An administrator can sort reports by date, category or status, review the location and record progress. This is a reporting and tracking app. It does not predict traffic.

![Administrator summary rendered with four sample reports](docs/demo.svg)

![Administrator review of four fictional issues after two status updates](docs/urban.png)

## Run locally

Use Node.js 22.12 or later in the 22 series, npm and a running MongoDB 7 server. Internet access is needed for map tiles.

1. In a terminal at the repository root, install the API dependencies and prepare local settings.

   ```sh
   cd backend
   npm ci
   cp .env.example .env
   node -p "require('node:crypto').randomBytes(36).toString('hex')"
   ```

2. Put the generated value in JWT_SECRET inside backend/.env. Set ADMIN_EMAIL and a unique ADMIN_PASSWORD of at least 12 characters and at most 72 bytes. Set MONGO_URI if your database is elsewhere. Keep these values private. Run the seed once, then start the API.

   ```sh
   npm run seed
   npm start
   ```

3. In a second terminal at the repository root, start the web app.

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

4. Open [the map](http://localhost:5173). Select a location, enter a sample issue and submit. Sign into [Admin](http://localhost:5173/admin) with your seeded account. Change the status to In Progress, refresh and confirm it persisted.

## Design and testing

React and Leaflet collect the pin and form fields. Express validates the submission, stores its coordinates in MongoDB as longitude then latitude, and returns a report. The administrator needs a signed token to list reports and update status. The API exposes a [health check](http://127.0.0.1:4000/api/health).

- Run `npm test` in backend for route, validation, permissions and dashboard rendering checks with in-memory storage. It regenerates the preview above.
- Run `npm run build` in frontend to check the production build.
- [GitHub Actions](https://github.com/Adithya4205/Urban-Issue-Reporting-Platform/actions/workflows/check.yml) also starts MongoDB and both services, submits four fictional records, logs in with Chromium, updates two reports and verifies persistence after a reload. The **urban-report** screenshot artifact is available for seven days after a successful run.

## Scope

Use fictional data in demonstrations. Uploaded photos are served by direct URL. Private file storage, content moderation and a retention policy would be needed before municipal use. SMTP status notifications are optional and stay inactive without email settings. Map tiles are provided by OpenStreetMap contributors.
