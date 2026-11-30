import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type RouteEstimate = {
  distanceKm: number;
  durationMin: number;
};

const DEFAULT_PICKUP: [number, number] = [14.5995, 120.9842]; // Manila
const DEFAULT_DROPOFF: [number, number] = [14.5547, 121.0244]; // Makati

export default function RouteMap({
  onEstimate,
}: {
  onEstimate?: (estimate: RouteEstimate) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayerRef = useRef<L.Polyline | null>(null);
  const pickupMarkerRef = useRef<L.CircleMarker | null>(null);
  const dropoffMarkerRef = useRef<L.CircleMarker | null>(null);
  const [pickup, setPickup] = useState<[number, number]>(DEFAULT_PICKUP);
  const [dropoff, setDropoff] = useState<[number, number]>(DEFAULT_DROPOFF);
  const [pinMode, setPinMode] = useState<"pickup" | "dropoff">("pickup");
  const [estimate, setEstimate] = useState<RouteEstimate | null>(null);
  const [routingError, setRoutingError] = useState("");

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = L.map(containerRef.current, { zoomControl: true }).setView(DEFAULT_PICKUP, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    pickupMarkerRef.current = L.circleMarker(DEFAULT_PICKUP, {
      radius: 8,
      color: "#0B3D91",
      fillColor: "#0B3D91",
      fillOpacity: 0.9,
    })
      .bindTooltip("Pickup", { permanent: false })
      .addTo(map);

    dropoffMarkerRef.current = L.circleMarker(DEFAULT_DROPOFF, {
      radius: 8,
      color: "#D4AF37",
      fillColor: "#D4AF37",
      fillOpacity: 0.95,
    })
      .bindTooltip("Drop-off", { permanent: false })
      .addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const handleClick = (e: L.LeafletMouseEvent) => {
      const coords: [number, number] = [e.latlng.lat, e.latlng.lng];
      if (pinMode === "pickup") {
        setPickup(coords);
        setPinMode("dropoff");
      } else {
        setDropoff(coords);
        setPinMode("pickup");
      }
    };
    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [pinMode]);

  useEffect(() => {
    pickupMarkerRef.current?.setLatLng(pickup);
    dropoffMarkerRef.current?.setLatLng(dropoff);

    let cancelled = false;
    async function fetchRoute() {
      setRoutingError("");
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${pickup[1]},${pickup[0]};${dropoff[1]},${dropoff[0]}?overview=full&geometries=geojson`;
        const response = await fetch(url);
        if (!response.ok) throw new Error("OSRM routing unavailable");
        const data = (await response.json()) as {
          routes?: Array<{
            distance: number;
            duration: number;
            geometry?: { coordinates: Array<[number, number]> };
          }>;
        };
        const route = data.routes?.[0];
        if (!route || cancelled) return;
        const next = {
          distanceKm: Math.round((route.distance / 1000) * 10) / 10,
          durationMin: Math.max(1, Math.round(route.duration / 60)),
        };
        setEstimate(next);
        onEstimate?.(next);
        if (mapRef.current && route.geometry?.coordinates) {
          const latlngs = route.geometry.coordinates.map(
            ([lng, lat]) => [lat, lng] as [number, number],
          );
          if (routeLayerRef.current) routeLayerRef.current.remove();
          routeLayerRef.current = L.polyline(latlngs, {
            color: "#0B3D91",
            weight: 4,
            opacity: 0.85,
          }).addTo(mapRef.current);
          mapRef.current.fitBounds(routeLayerRef.current.getBounds(), { padding: [24, 24] });
        }
      } catch {
        if (!cancelled) setRoutingError("OSRM route estimate temporarily unavailable.");
      }
    }
    void fetchRoute();
    return () => {
      cancelled = true;
    };
  }, [pickup, dropoff, onEstimate]);

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Tap map to set <strong>{pinMode === "pickup" ? "Pickup" : "Drop-off"}</strong> pin
          (OpenStreetMap + OSRM)
        </span>
        {estimate && (
          <span className="font-semibold text-foreground">
            {estimate.distanceKm} km · ~{estimate.durationMin} min
          </span>
        )}
      </div>
      <div
        ref={containerRef}
        className="h-52 w-full rounded-xl border border-border overflow-hidden z-0"
      />
      {routingError && <p className="text-xs text-muted-foreground">{routingError}</p>}
    </div>
  );
}
