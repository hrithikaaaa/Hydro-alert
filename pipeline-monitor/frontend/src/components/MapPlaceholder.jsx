// components/MapPlaceholder.jsx
// Shows a real Leaflet map centred on Mangaluru city.
// When your GPS module is connected, the pulsing marker
// will automatically move to live ESP32 coordinates.
//
// Install: npm install leaflet
// (react-leaflet is NOT required — we use plain Leaflet here)

import { useEffect, useRef } from "react";

// Mangaluru city centre
const MANGALURU_CENTRE = { lat: 12.9141, lng: 74.8560 };

// Demo sensor location — Hampankatta water board area, Mangaluru
const DEMO_SENSOR = { lat: 12.8698, lng: 74.8426 };

export function MapPlaceholder({ gpsLat, gpsLng }) {
  const mapRef    = useRef(null);
  const markerRef = useRef(null);
  const divRef    = useRef(null);

  const hasLiveGPS = gpsLat != null && gpsLng != null;
  const coords     = hasLiveGPS ? { lat: gpsLat, lng: gpsLng } : DEMO_SENSOR;

  useEffect(() => {
    if (typeof window === "undefined") return;

    import("leaflet").then((L) => {
      // Inject Leaflet CSS once
      if (!document.getElementById("leaflet-css")) {
        const link  = document.createElement("link");
        link.id     = "leaflet-css";
        link.rel    = "stylesheet";
        link.href   = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      // Fix broken default marker icons in Vite
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconUrl:       "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        shadowUrl:     "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      if (!mapRef.current) {
        // Initialise map
        mapRef.current = L.map(divRef.current, {
          center:           [MANGALURU_CENTRE.lat, MANGALURU_CENTRE.lng],
          zoom:             13,
          zoomControl:      true,
          scrollWheelZoom:  false,
        });

        // OpenStreetMap tiles — free, no API key
        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "© OpenStreetMap contributors",
          maxZoom:     19,
        }).addTo(mapRef.current);

        // City label
        const cityIcon = L.divIcon({
          className: "",
          html: `<div style="
            background:#1a73e8;color:#fff;font-size:11px;font-weight:600;
            padding:3px 9px;border-radius:5px;white-space:nowrap;
            box-shadow:0 2px 8px rgba(0,0,0,.4);
            font-family:'DM Sans',sans-serif;letter-spacing:.03em;
          ">🏙 Mangaluru</div>`,
          iconAnchor: [48, 10],
        });
        L.marker([MANGALURU_CENTRE.lat, MANGALURU_CENTRE.lng], {
          icon: cityIcon, interactive: false,
        }).addTo(mapRef.current);

        // Animated sensor marker
        const sensorIcon = L.divIcon({
          className: "",
          html: `
            <style>
              @keyframes ha-pulse {
                0%   { transform:scale(.7); opacity:.9 }
                100% { transform:scale(2.4); opacity:0 }
              }
            </style>
            <div style="position:relative;width:22px;height:22px">
              <div style="
                position:absolute;inset:0;border-radius:50%;
                background:rgba(239,68,68,.4);
                animation:ha-pulse 1.5s ease-out infinite;
              "></div>
              <div style="
                position:absolute;top:4px;left:4px;
                width:14px;height:14px;border-radius:50%;
                background:#ef4444;border:2.5px solid #fff;
                box-shadow:0 0 8px rgba(239,68,68,.8);
              "></div>
            </div>`,
          iconSize:   [22, 22],
          iconAnchor: [11, 11],
        });

        const popupContent = hasLiveGPS
          ? `<b style="color:#ef4444">🔴 Live Sensor</b><br>
             Lat: ${coords.lat.toFixed(5)}<br>Lng: ${coords.lng.toFixed(5)}`
          : `<b style="color:#ef4444">🔴 Pipeline Sensor</b><br>
             Hampankatta, Mangaluru<br>
             <span style="color:#888;font-size:11px">Demo location — GPS not connected</span>`;

        markerRef.current = L.marker([coords.lat, coords.lng], { icon: sensorIcon })
          .addTo(mapRef.current)
          .bindPopup(popupContent, { maxWidth: 200 })
          .openPopup();

      } else {
        // Live update when GPS coords change
        markerRef.current.setLatLng([coords.lat, coords.lng]);
        markerRef.current.setPopupContent(
          `<b style="color:#ef4444">🔴 Live Sensor</b><br>
           Lat: ${coords.lat.toFixed(5)}<br>Lng: ${coords.lng.toFixed(5)}`
        );
        mapRef.current.setView([coords.lat, coords.lng], 15, { animate: true });
      }
    });
  }, [gpsLat, gpsLng]);

  // Cleanup on unmount
  useEffect(() => () => {
    mapRef.current?.remove();
    mapRef.current = null;
  }, []);

  return (
    <div className="map-panel">
      <div className="panel-header">
        <span>📍 GPS Location</span>
        {hasLiveGPS
          ? <span className="gps-badge">LIVE</span>
          : <span className="gps-badge demo">DEMO · Mangaluru</span>
        }
      </div>

      <div ref={divRef} style={{ flex: 1, minHeight: "240px", zIndex: 0 }} />

      {!hasLiveGPS && (
        <div className="map-note">
          📡 Demo view · Connect GPS module to ESP32 for live tracking
        </div>
      )}
    </div>
  );
}
