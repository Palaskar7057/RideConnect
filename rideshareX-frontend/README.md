# RideShareX — Frontend

A React (Vite) frontend for the RideShareX Spring Boot API — riders book trips, drivers accept
and run them, admins verify drivers. Built with React Router, Tailwind CSS, Framer Motion,
Leaflet/OpenStreetMap (free, no API key) for maps and address search, and Axios for API calls.

## Stack

- React 18 + Vite 5
- Tailwind CSS (custom "route-line" design system)
- React Router v6
- Axios (JWT auto-attached to every request)
- Leaflet + react-leaflet (OpenStreetMap tiles — free, no key needed)
- OpenStreetMap Nominatim (free address search / reverse geocoding — no key needed)
- Framer Motion, Lucide icons, react-hot-toast

## Getting started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:5173`. In dev mode, every request to `/api/...` is proxied to
your Spring Boot backend at `http://localhost:8080` (see `vite.config.js`), so **no CORS
configuration is required** as long as the backend runs on port 8080. Just start the Spring Boot
app (`mvn spring-boot:run` or your IDE) and the frontend dev server together.

## Connecting to a backend that isn't on localhost:8080, or building for production

If you deploy the frontend separately from the backend (e.g. a static host + a remote API), the
Vite dev proxy won't apply. In that case:

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your backend's full `/api` URL.
2. Enable CORS in the Spring Boot app for your frontend's origin — the provided backend project
   does not currently have a CORS configuration, so cross-origin requests will otherwise be
   blocked by the browser. Add something like this to `SecurityConfig`:

   ```java
   @Bean
   public CorsConfigurationSource corsConfigurationSource() {
       CorsConfiguration config = new CorsConfiguration();
       config.setAllowedOrigins(List.of("https://your-frontend-domain.com"));
       config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
       config.setAllowedHeaders(List.of("*"));
       UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
       source.registerCorsConfiguration("/**", config);
       return source;
   }
   ```

   and wire it in with `.cors(cors -> cors.configurationSource(corsConfigurationSource()))` in the
   security filter chain — then rebuild the backend.

3. `npm run build` produces a static `dist/` folder you can host anywhere (Nginx, Netlify,
   S3, etc).

## What's implemented

- **Auth** — register (rider/driver/admin) and login against `/api/auth/*`, JWT stored and sent
  automatically on every request.
- **Rider dashboard** — pick pickup/drop-off on an interactive map or by address search, book a
  ride, watch it move through REQUESTED → ACCEPTED → DRIVER_ARRIVED → STARTED → COMPLETED on a
  live route-line stepper, call the assigned driver, cancel, rate, and pay after completion.
- **Driver dashboard** — one-time vehicle registration, go online/offline (blocked until an admin
  verifies the profile), push GPS location, accept the auto-assigned active ride, start/complete
  it, see earnings/rating/trip stats and trip history.
- **Admin dashboard** — see every driver, filter by verification status, verify or reject.
- **Ride details page** — shared by riders and drivers, full trip info, map, payment status.

## Notes

- The backend auto-assigns the *nearest online, verified* driver when a ride is booked — there's
  no "choose your driver" step by design, so the UI reflects that (a rider books, then watches
  the match happen).
- Active-ride and history views poll the API every 5 seconds rather than using websockets, since
  the backend doesn't currently expose a push/streaming endpoint.
- Map tiles and address search use OpenStreetMap's free public endpoints. They're fine for
  development and light use; see Nominatim's usage policy before high-volume production use.
