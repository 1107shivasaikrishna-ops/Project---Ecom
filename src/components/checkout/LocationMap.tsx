"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet default marker icon issue in Next.js/webpack
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

interface LocationMapProps {
  lat: number;
  lng: number;
  address?: string;
}

export default function LocationMap({ lat, lng, address }: LocationMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    // Destroy existing map instance if any
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapRef.current, {
      center: [lat, lng],
      zoom: 16,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    const marker = L.marker([lat, lng]).addTo(map);
    if (address) {
      marker.bindPopup(
        `<div style="font-family: Inter, sans-serif; font-size: 13px; color: #333; max-width: 220px;">
          <strong style="color: #C8A96B;">📍 Delivery Location</strong><br/>
          <span style="color: #555;">${address}</span>
        </div>`
      ).openPopup();
    }

    // Add a subtle circle around the marker
    L.circle([lat, lng], {
      color: "#C8A96B",
      fillColor: "#C8A96B",
      fillOpacity: 0.15,
      radius: 100,
      weight: 1,
    }).addTo(map);

    mapInstanceRef.current = map;

    // Force a resize after render to fix tiles not loading
    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [lat, lng, address]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[250px] rounded-sm border border-white/10 overflow-hidden"
      style={{ zIndex: 1 }}
    />
  );
}