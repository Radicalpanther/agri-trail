# AgriTrails frontend

Open `index.html` in a browser or serve this directory on a static web host. Keep the directory structure intact. No installation or build is needed.

The pages use HTML, CSS and browser JavaScript adapted from `Radicalpanther/agrit` at `ef2b76c`. The original photo URLs and map tiles require an internet connection. Fonts, styles, icons and translation files are included.

## Preview

Explore the 18 sample farms, search by destination, select a harvest month, and open a farm to preview its booking form. The language menu offers English, Hindi and Marathi. On the login page, choose a demo role and click Sign in to see the corresponding dashboard.

The farmer demo has five listings. The tourist demo has four bookings with dates relative to today. Both views use the same sample records. Try confirming the pending visit to Sahyadri Soil & Soul for Tourist in the farmer portal, then sign out and use the tourist demo in the same tab to see the update under My Bookings.

The preview keeps demo roles, booking decisions, stock changes, listing visibility and pickup statuses in session storage. Sample changes reset each day or when the session ends. Language preferences use local storage. Real authentication, booking submissions, listing edits, chat and trip maps require the original services.

## Files

- `index.html` loads the stylesheet, assets, scripts and page container.
- `site.js` handles local navigation, translations, icons, preview sessions and data.
- `dom.js` updates the page using the browser DOM.
- `app/` and `components/` contain the page layouts and their interactions.
- `lib/` contains sample data and calculations for prices and environmental impact.
- `assets/` includes Leaflet and Lucide licensing information.
