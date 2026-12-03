import React, { useEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GraduationCap } from "lucide-react";
import { Map, setWorkerUrl, Marker, NavigationControl } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { School, Listing } from "../../types/models";

// Vite worker setup for MapLibre GL
setWorkerUrl(workerUrl);

interface LodgeMapProps {
  school: School;
  listings: Listing[];
  selectedListingId: string | null;
  onSelectListing: (listing: Listing) => void;
  radiusMiles: 5 | 10;
}

// Generate GeoJSON polygon approximating a circle around campus coordinates
function createGeoJSONCircle(centerLng: number, centerLat: number, radiusMiles: number, points = 64) {
  const km = radiusMiles * 1.60934;
  const coords: [number, number][] = [];
  const distanceX = km / (111.32 * Math.cos((centerLat * Math.PI) / 180));
  const distanceY = km / 110.574;

  for (let i = 0; i < points; i++) {
    const theta = (i / points) * (2 * Math.PI);
    const x = distanceX * Math.cos(theta);
    const y = distanceY * Math.sin(theta);
    coords.push([centerLng + x, centerLat + y]);
  }
  coords.push(coords[0]); // close polygon

  return {
    type: "Feature" as const,
    geometry: {
      type: "Polygon" as const,
      coordinates: [coords]
    },
    properties: {}
  };
}

export const LodgeMap: React.FC<LodgeMapProps> = ({
  school,
  listings,
  selectedListingId,
  onSelectListing,
  radiusMiles
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markersRef = useRef<Marker[]>([]);
  const schoolMarkerRef = useRef<Marker | null>(null);
  const schoolRef = useRef(school);
  schoolRef.current = school;
  const radiusMilesRef = useRef(radiusMiles);
  radiusMilesRef.current = radiusMiles;

  const styleUrl =
    import.meta.env.VITE_MAP_STYLE_URL ||
    "https://tiles.openfreemap.org/styles/liberty";

  // Initialize MapLibre map on mount
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new Map({
      container: mapContainerRef.current,
      style: styleUrl,
      center: [school.campus_longitude, school.campus_latitude],
      zoom: radiusMiles === 5 ? 13 : 12,
      attributionControl: { compact: true }
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      // 1. Add Radius Circle source & layers
      const circleData = createGeoJSONCircle(
        schoolRef.current.campus_longitude,
        schoolRef.current.campus_latitude,
        radiusMilesRef.current
      );

      if (!map.getSource("radius-circle")) {
        map.addSource("radius-circle", {
          type: "geojson",
          data: circleData
        });

        // Fill layer
        map.addLayer({
          id: "radius-circle-fill",
          type: "fill",
          source: "radius-circle",
          paint: {
            "fill-color": "#F45B2A",
            "fill-opacity": 0.05
          }
        });

        // Outline border
        map.addLayer({
          id: "radius-circle-line",
          type: "line",
          source: "radius-circle",
          paint: {
            "line-color": "#F45B2A",
            "line-width": 1.5,
            "line-opacity": 0.5,
            "line-dasharray": [3, 2]
          }
        });
      }
    });

    mapRef.current = map;

    // Resize observer to ensure full responsiveness
    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    return () => {
      resizeObserver.disconnect();
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      if (schoolMarkerRef.current) {
        schoolMarkerRef.current.remove();
        schoolMarkerRef.current = null;
      }
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Sync center and radius circle when school or radius changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    map.flyTo({
      center: [school.campus_longitude, school.campus_latitude],
      zoom: radiusMiles === 5 ? 13 : 12,
      duration: 1000
    });

    // Update radius circle source if loaded
    const source = map.getSource("radius-circle") as any;
    if (source && source.setData) {
      const circleData = createGeoJSONCircle(
        school.campus_longitude,
        school.campus_latitude,
        radiusMiles
      );
      source.setData(circleData);
    }

    // Update or create School Campus Pin
    if (schoolMarkerRef.current) {
      schoolMarkerRef.current.remove();
    }

    const schoolEl = document.createElement("div");
    schoolEl.className = "custom-pin-container cursor-pointer select-none";

    const schoolPin = document.createElement("div");
    schoolPin.className = "custom-school-pin";
    schoolPin.insertAdjacentHTML(
      "beforeend",
      renderToStaticMarkup(<GraduationCap size={14} strokeWidth={2.5} />)
    );

    const schoolLabel = document.createElement("span");
    schoolLabel.textContent = school.short_name;
    schoolPin.appendChild(schoolLabel);
    schoolEl.appendChild(schoolPin);

    schoolMarkerRef.current = new Marker({ element: schoolEl, anchor: 'center' })
      .setLngLat([school.campus_longitude, school.campus_latitude])
      .addTo(map);
  }, [school, radiusMiles]);

  // Sync property listing markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Clear previous markers
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Add current listing markers
    listings.forEach((listing) => {
      const isSelected = selectedListingId === listing.id;
      const thousands = Math.round(listing.price_amount / 1000);

      const el = document.createElement("div");
      el.className = "custom-pin-container cursor-pointer select-none";

      const pricePin = document.createElement("div");
      pricePin.className = `custom-price-pin ${isSelected ? "active" : ""}`;

      const priceLabel = document.createElement("span");
      priceLabel.textContent = `₦${thousands}k`;
      pricePin.appendChild(priceLabel);
      el.appendChild(pricePin);

      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onSelectListing(listing);
      });

      const marker = new Marker({ element: el, anchor: 'center' })
        .setLngLat([listing.longitude, listing.latitude])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [listings, selectedListingId, onSelectListing]);

  return (
    <div className="relative w-full h-full">
      {/* Map Container with requested id and style */}
      <div
        id="map"
        ref={mapContainerRef}
        style={{ height: "100%", minHeight: "500px" }}
        className="w-full h-full relative"
      />
    </div>
  );
};
