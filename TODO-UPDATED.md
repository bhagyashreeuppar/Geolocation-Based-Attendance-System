# TODO - Geo-attendance debugging (snapshot)

This repo contains partial geolocation + Haversine + manual-reason fallback.

## Remaining vs current state

- ✅ Haversine distance (meters) implemented in `routes/attendance.js` (`haversineDistanceMeters`) and used for radius validation.
- ✅ Radius threshold is in meters (`OFFICE_RADIUS_METERS = 200`) but not configurable.
- ✅ Backend logging exists in `routes/attendance.js` for request body and computed distance.
- ✅ Frontend manual check-in flow exists in `public/script/attendance.js` and `public/attendance.html` (reason required).
- ❌ Frontend optional logs for coordinates + API payload are not present.
- ❌ Manual check-in permission-denied fallback behavior is only partial/heuristic (based on location permission denial); confirm desired behavior.
- ❌ Checklist in `TODO.md` is not marked as completed.

## Suggested next concrete changes (if you want to finish the checklist)
- Add optional frontend logging for geolocation coords and payload.
- Make radius threshold configurable via env var (e.g., `OFFICE_RADIUS_METERS`).
- Mark TODO items in `TODO.md` as complete (or update checklist to reflect current implementation).
- Run the node server and manually test check-in near office.

