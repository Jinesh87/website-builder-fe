import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const INDIA_CENTRE: [number, number] = [22.5, 79];

/** A drawn pin, so no marker image files are needed from the bundle. */
const PIN_ICON = L.divIcon({
  className: "",
  html: '<span style="display:block;width:22px;height:22px;border-radius:50% 50% 50% 0;background:#2563eb;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.45);transform:rotate(-45deg)"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
});

/** OpenStreetMap with one draggable pin; tapping the map moves the pin there. */
export default function ShopLocationMap({
  lat,
  lng,
  disabled,
  onChange,
}: {
  lat: number | null;
  lng: number | null;
  disabled?: boolean;
  onChange: (lat: number, lng: number) => void;
}) {
  const holder = useRef<HTMLDivElement | null>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const changed = useRef(onChange);
  changed.current = onChange;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;
  const placeRef = useRef<((at: L.LatLngExpression) => L.Marker) | null>(null);

  useEffect(() => {
    if (!holder.current || map.current) return;
    const has = lat != null && lng != null;
    const view = L.map(holder.current, { scrollWheelZoom: false }).setView(has ? [lat, lng] : INDIA_CENTRE, has ? 15 : 5);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(view);
    const round = (value: number) => Math.round(value * 1e6) / 1e6;
    /** No pin until the shop's location is known, so an unset map doesn't look set. */
    const place = (at: L.LatLngExpression) => {
      if (marker.current) {
        marker.current.setLatLng(at);
        return marker.current;
      }
      const pin = L.marker(at, { draggable: !disabledRef.current, icon: PIN_ICON }).addTo(view);
      pin.on("dragend", () => {
        const point = pin.getLatLng();
        changed.current(round(point.lat), round(point.lng));
      });
      marker.current = pin;
      return pin;
    };
    placeRef.current = place;
    if (has) place([lat, lng]);
    view.on("click", (event: L.LeafletMouseEvent) => {
      if (disabledRef.current) return;
      place(event.latlng);
      changed.current(round(event.latlng.lat), round(event.latlng.lng));
    });
    map.current = view;
    return () => {
      view.remove();
      map.current = null;
      marker.current = null;
    };
    // The map is created once; later changes move the pin below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (lat == null || lng == null || !map.current) return;
    const current = marker.current?.getLatLng();
    if (current && Math.abs(current.lat - lat) < 1e-7 && Math.abs(current.lng - lng) < 1e-7) return;
    placeRef.current?.([lat, lng]);
    map.current.setView([lat, lng], Math.max(map.current.getZoom(), 14));
  }, [lat, lng]);

  useEffect(() => {
    if (disabled) marker.current?.dragging?.disable();
    else marker.current?.dragging?.enable();
  }, [disabled]);

  const unset = lat == null || lng == null;
  return (
    <div className="relative">
      <div ref={holder} className="relative z-0 h-72 overflow-hidden rounded-lg border border-line" />
      {unset && (
        <div className="pointer-events-none absolute inset-x-0 top-3 z-10 flex justify-center">
          <span className="rounded-full bg-ink/80 px-3 py-1 text-xs font-medium text-white shadow">
            Find the shop's PIN code, or tap the map where the shop is
          </span>
        </div>
      )}
    </div>
  );
}
