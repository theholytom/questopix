import { MapContainer, Marker, TileLayer, useMapEvents } from "react-leaflet";
import { useMemo, useState } from "react";
import type { LatLngLiteral } from "leaflet";
import "leaflet/dist/leaflet.css";
import type { CoordinateDomainEntity } from "src/types/game";

interface MapProps {
  className?: string;
  coords?: CoordinateDomainEntity;
  onMarkerChange?: (latitude: number, longitude: number) => void;
}

interface ClickToSetMarkerProps {
  onSet: (p: LatLngLiteral) => void;
  onMarkerChange?: (latitude: number, longitude: number) => void;
}

function ClickToSetMarker({ onSet, onMarkerChange }: ClickToSetMarkerProps) {
  useMapEvents({
    click(e: { originalEvent: { shiftKey: boolean }; latlng: LatLngLiteral }) {
      if (!e.originalEvent.shiftKey) return;
      onSet(e.latlng);
      onMarkerChange?.(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

const Map = ({ className, coords, onMarkerChange }: MapProps) => {
  const center = useMemo<LatLngLiteral>(
    () =>
      coords
        ? { lat: coords.latitude, lng: coords.longitude }
        : { lat: 50.085, lng: 14.42 },
    [coords]
  ); // Prague
  const [marker, setMarker] = useState<LatLngLiteral | null>(
    coords ? { lat: coords.latitude, lng: coords.longitude } : null
  );

  return (
    <MapContainer
      center={center}
      zoom={13}
      scrollWheelZoom={false}
      className={`h-96 w-1/2 rounded-lg ${className ?? ""}`}
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <ClickToSetMarker onSet={setMarker} onMarkerChange={onMarkerChange} />

      {marker && <Marker position={marker} />}
    </MapContainer>
  );
};

export default Map;
