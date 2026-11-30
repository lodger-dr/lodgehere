import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import { School, Listing } from '../../types/models';


interface LodgeMapProps {
  school: School;
  listings: Listing[];
  selectedListingId: string | null;
  onSelectListing: (listing: Listing) => void;
  radiusMiles: 5 | 10;
}

// Map center synchronizer
const MapViewController: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 1 });
  }, [center, zoom, map]);
  return null;
};

// Create custom School Icon
const createSchoolIcon = (shortName: string) => {
  return L.divIcon({
    className: 'custom-pin-container',
    html: `
      <div class="custom-school-pin">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
          <path d="M6 12v5c3 3 9 3 12 0v-5"/>
        </svg>
        <span>${shortName}</span>
      </div>
    `,
    iconSize: [80, 32],
    iconAnchor: [40, 16]
  });
};

// Create custom Price Icon
const createPriceIcon = (amount: number, isSelected: boolean) => {
  // Format compactly (e.g. ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¦280k)
  const thousands = Math.round(amount / 1000);
  const formatted = `ÃƒÂ¢Ã¢â‚¬Å¡Ã‚Â¦${thousands}k`;

  return L.divIcon({
    className: 'custom-pin-container',
    html: `
      <div class="custom-price-pin ${isSelected ? 'active' : ''}">
        <span>${formatted}</span>
      </div>
    `,
    iconSize: [64, 28],
    iconAnchor: [32, 14]
  });
};

export const LodgeMap: React.FC<LodgeMapProps> = ({
  school,
  listings,
  selectedListingId,
  onSelectListing,
  radiusMiles
}) => {
  const center: [number, number] = [school.campus_latitude, school.campus_longitude];
  // Convert miles to meters for Leaflet Circle: 1 mile ~ 1609.34 meters
  const radiusMeters = radiusMiles * 1609.34;
  const zoom = radiusMiles === 5 ? 13 : 12;

  const tileUrl =
    import.meta.env.VITE_MAP_TILE_URL ||
    'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  const attribution =
    import.meta.env.VITE_MAP_ATTRIBUTION ||
    '&copy; OpenStreetMap contributors &copy; CARTO';

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={zoom}
        zoomControl={false}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <MapViewController center={center} zoom={zoom} />

        <TileLayer attribution={attribution} url={tileUrl} maxZoom={19} />

        {/* Discovery Radius Circle */}
        <Circle
          center={center}
          radius={radiusMeters}
          pathOptions={{
            color: '#F45B2A',
            fillColor: '#F45B2A',
            fillOpacity: 0.05,
            weight: 1.5,
            dashArray: '4, 6'
          }}
        />

        {/* School Campus Anchor Marker */}
        <Marker
          position={center}
          icon={createSchoolIcon(school.short_name)}
        />

        {/* Property Markers */}
        {listings.map((listing) => {
          const isSelected = selectedListingId === listing.id;
          return (
            <Marker
              key={listing.id}
              position={[listing.latitude, listing.longitude]}
              icon={createPriceIcon(listing.price_amount, isSelected)}
              eventHandlers={{
                click: () => onSelectListing(listing)
              }}
            />
          );
        })}
      </MapContainer>
    </div>
  );
};