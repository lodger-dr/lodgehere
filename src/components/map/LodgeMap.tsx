import React, { useEffect, useRef } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { GraduationCap } from "lucide-react";
import { Map, setWorkerUrl, Marker, NavigationControl, Popup } from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { School, Listing } from "../../types/models";

// Vite worker setup for MapLibre GL
setWorkerUrl(workerUrl);

const OSM_FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors"
    }
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
      minzoom: 0,
      maxzoom: 19
    }
  ]
};

interface LodgeMapProps {
  school: School;
  listings: Listing[];
  selectedListingId: string | null;
  onSelectListing: (listing: Listing) => void;
  radiusMiles: 5 | 10;
}

function getValidCoords(school: School): [number, number] | null {
  const lng = Number(school.campus_longitude);
  const lat = Number(school.campus_latitude);
  if (!Number.isFinite(lng) || !Number.isFinite(lat) || (lng === 0 && lat === 0)) {
    return null;
  }
  return [lng, lat];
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

function syncRadiusCircleLayer(map: Map, school: School, radiusMiles: 5 | 10) {
  const coords = getValidCoords(school);
  if (!coords || !map.isStyleLoaded()) return;

  const circleData = createGeoJSONCircle(coords[0], coords[1], radiusMiles);
  const existingSource = map.getSource("radius-circle") as any;
  if (existingSource && typeof existingSource.setData === "function") {
    existingSource.setData(circleData);
    return;
  }

  map.addSource("radius-circle", {
    type: "geojson",
    data: circleData
  });

  map.addLayer({
    id: "radius-circle-fill",
    type: "fill",
    source: "radius-circle",
    paint: {
      "fill-color": "#F45B2A",
      "fill-opacity": 0.06
    }
  });

  map.addLayer({
    id: "radius-circle-line",
    type: "line",
    source: "radius-circle",
    paint: {
      "line-color": "#F45B2A",
      "line-width": 1.5,
      "line-opacity": 0.55,
      "line-dasharray": [3, 2]
    }
  });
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
  const fallbackAppliedRef = useRef(false);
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

    const initialCoords = getValidCoords(schoolRef.current) ?? [7.4116, 6.867];
    fallbackAppliedRef.current = false;

    const map = new Map({
      container: mapContainerRef.current,
      style: styleUrl,
      center: initialCoords,
      zoom: radiusMilesRef.current === 5 ? 13 : 12,
      attributionControl: { compact: true }
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    map.on("load", () => {
      syncRadiusCircleLayer(map, schoolRef.current, radiusMilesRef.current);
    });

    map.on("styledata", () => {
      syncRadiusCircleLayer(map, schoolRef.current, radiusMilesRef.current);
    });

    map.on("error", () => {
      if (!fallbackAppliedRef.current) {
        fallbackAppliedRef.current = true;
        map.setStyle(OSM_FALLBACK_STYLE);
      }
    });

    mapRef.current = map;

    // Resize observer to ensure full responsiveness
    const resizeObserver = new ResizeObserver(() => {
      map.resize();
    });
    resizeObserver.observe(mapContainerRef.current);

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
  }, [styleUrl]);

  // Sync center, radius circle, and campus pin when school or radius changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const coords = getValidCoords(school);
    if (!coords) return;

    map.flyTo({
      center: coords,
      zoom: radiusMiles === 5 ? 13 : 12,
      duration: 900,
      essential: true
    });

    syncRadiusCircleLayer(map, school, radiusMiles);

    // Update or create School Campus Pin with popup showing campus & city/state
    if (schoolMarkerRef.current) {
      schoolMarkerRef.current.remove();
    }

    const schoolEl = document.createElement("div");
    schoolEl.className = "custom-pin-container cursor-pointer select-none";
    schoolEl.setAttribute("aria-label", `${school.name}, ${school.city_state}`);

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

    const popupEl = document.createElement("div");
    popupEl.className = "text-xs leading-snug";
    const titleEl = document.createElement("p");
    titleEl.className = "font-bold text-gray-900";
    titleEl.textContent = school.name;
    const locEl = document.createElement("p");
    locEl.className = "text-gray-600";
    locEl.textContent = school.city_state;
    popupEl.appendChild(titleEl);
    popupEl.appendChild(locEl);

    const popup = new Popup({ offset: 18, closeButton: false }).setDOMContent(popupEl);

    schoolMarkerRef.current = new Marker({ element: schoolEl, anchor: "center" })
      .setLngLat(coords)
      .setPopup(popup)
      .addTo(map);
  }, [school, radiusMiles]);

  // Sync property listing markers
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    listings.forEach((listing) => {
      const lng = Number(listing.longitude);
      const lat = Number(listing.latitude);
      if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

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

      const marker = new Marker({ element: el, anchor: "center" })
        .setLngLat([lng, lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [listings, selectedListingId, onSelectListing]);

  return (
    <div className="relative w-full h-full">
      <div
        id="map"
        ref={mapContainerRef}
        style={{ height: "100%", minHeight: "500px" }}
        className="w-full h-full relative"
      />
    </div>
  );
};
