import React, { useEffect, useRef, useState } from "react";
import { Map, Marker, NavigationControl, setWorkerUrl } from "maplibre-gl";
import type { StyleSpecification } from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import "maplibre-gl/dist/maplibre-gl.css";
import { Search, MapPin, Loader2, Navigation } from "lucide-react";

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

interface LocationPinPickerProps {
  latitude: number;
  longitude: number;
  onChange: (lat: number, lng: number, suggestedAddress?: string) => void;
  schoolCenter?: { latitude: number; longitude: number; name: string } | null;
}

interface SearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

export const LocationPinPicker: React.FC<LocationPinPickerProps> = ({
  latitude,
  longitude,
  onChange,
  schoolCenter
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<Map | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searchError, setSearchError] = useState("");

  const styleUrl =
    import.meta.env.VITE_MAP_STYLE_URL ||
    "https://tiles.openfreemap.org/styles/liberty";

  useEffect(() => {
    if (!containerRef.current) return;

    const map = new Map({
      container: containerRef.current,
      style: styleUrl,
      center: [longitude, latitude],
      zoom: 14,
      attributionControl: { compact: true }
    });

    let fallbackApplied = false;
    map.on("error", () => {
      if (!fallbackApplied) {
        fallbackApplied = true;
        map.setStyle(OSM_FALLBACK_STYLE);
      }
    });

    map.addControl(new NavigationControl({ showCompass: false }), "top-right");

    const marker = new Marker({ color: "#F45B2A", draggable: true })
      .setLngLat([longitude, latitude])
      .addTo(map);

    marker.on("dragend", () => {
      const lngLat = marker.getLngLat();
      onChangeRef.current(
        Number(lngLat.lat.toFixed(6)),
        Number(lngLat.lng.toFixed(6))
      );
    });

    map.on("click", (e) => {
      const { lng, lat } = e.lngLat;
      marker.setLngLat([lng, lat]);
      onChangeRef.current(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
    });

    mapRef.current = map;
    markerRef.current = marker;

    return () => {
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync marker & map center when coordinates change externally
  useEffect(() => {
    if (markerRef.current) {
      markerRef.current.setLngLat([longitude, latitude]);
    }
    if (mapRef.current) {
      mapRef.current.easeTo({ center: [longitude, latitude], duration: 350 });
    }
  }, [latitude, longitude]);

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const clean = query.trim();
    if (!clean) return;

    setSearching(true);
    setSearchError("");
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(clean)}&limit=5`
      );
      if (!res.ok) throw new Error("Search unavailable");
      const data: SearchResult[] = await res.json();
      setResults(data);
      if (data.length === 0) {
        setSearchError("No places found. Try a street, neighbourhood, or town name, or drag the pin directly.");
      }
    } catch {
      setSearchError("Place search is temporarily unavailable. You can click or drag the pin on the map.");
    } finally {
      setSearching(false);
    }
  };

  const handleSelectResult = (item: SearchResult) => {
    const lat = Number(parseFloat(item.lat).toFixed(6));
    const lng = Number(parseFloat(item.lon).toFixed(6));
    onChange(lat, lng, item.display_name);
    setResults([]);
    setQuery(item.display_name.split(",")[0] || item.display_name);
  };

  return (
    <div className="space-y-2.5">
      {/* Place / Address Search */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            placeholder="Search street, area, or landmark..."
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange/30 focus:border-brand-orange"
          />
        </div>
        <button
          type="button"
          onClick={() => handleSearch()}
          disabled={searching || !query.trim()}
          className="px-3.5 py-2.5 rounded-lg bg-brand-charcoal text-white text-xs font-semibold hover:bg-brand-charcoal/90 disabled:opacity-50 flex items-center gap-1.5 shrink-0"
        >
          {searching ? <Loader2 size={14} className="animate-spin" /> : "Find"}
        </button>
      </div>

      {results.length > 0 && (
        <ul className="border border-gray-200 rounded-lg bg-white divide-y divide-gray-100 max-h-44 overflow-y-auto shadow-sm">
          {results.map((r) => (
            <li key={r.place_id}>
              <button
                type="button"
                onClick={() => handleSelectResult(r)}
                className="w-full text-left px-3 py-2 text-xs text-gray-700 hover:bg-orange-50 flex items-start gap-2"
              >
                <MapPin size={13} className="text-brand-orange shrink-0 mt-0.5" />
                <span className="line-clamp-2">{r.display_name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {searchError && (
        <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
          {searchError}
        </p>
      )}

      {/* Interactive Map */}
      <div className="relative rounded-xl overflow-hidden border border-gray-200 h-60 bg-gray-100">
        <div ref={containerRef} className="w-full h-full" />
        {schoolCenter && (
          <button
            type="button"
            onClick={() => onChange(schoolCenter.latitude, schoolCenter.longitude)}
            className="absolute bottom-2.5 left-2.5 z-10 px-2.5 py-1.5 rounded-lg bg-white/95 backdrop-blur border border-gray-200 shadow-sm text-[11px] font-semibold text-brand-charcoal hover:bg-white flex items-center gap-1.5"
          >
            <Navigation size={12} className="text-brand-orange" />
            <span>Center near {schoolCenter.name}</span>
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-gray-500">
        <span>
          Click the map or drag the pin to mark the property&apos;s exact location (not your current GPS).
        </span>
        <span className="font-mono text-gray-600">
          {latitude.toFixed(5)}, {longitude.toFixed(5)}
        </span>
      </div>
    </div>
  );
};
