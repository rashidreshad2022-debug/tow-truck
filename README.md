# Tow Truck demo

Clickable demo of an on-demand towing service, in plain HTML, CSS and JavaScript. No build step.

- `customer/`: choose the problem and vehicle, share or type the location, track, sign, pay, rate
- `driver/`: accept requests, work through a job, earnings, documents, registration
- `admin/`: live map, requests, drivers, customers, support, prices, finance, reports, team

All people, prices and amounts are samples. Requests stay in the visitor's browser. The admin page has no login, so do not put real data in it.

Maps, address search and routes use public OpenStreetMap-based services (tile.openstreetmap.org, photon.komoot.io, nominatim.openstreetmap.org, router.project-osrm.org) and Leaflet. They are fine for a demo with light use. Use a paid provider before launch.
