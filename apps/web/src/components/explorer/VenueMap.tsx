"use client";

import type { Bbox, LngLat, VenueSummary } from "@table-for-one/core";
import {
  AttributionControl,
  getVersion,
  Map as MlMap,
  NavigationControl,
  Popup,
  setWorkerUrl,
  type GeoJSONSource,
  type MapLayerMouseEvent,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { VenuePopup } from "./VenuePopup";

// Copied into public/ by scripts/copy-maplibre-worker.mjs; the bundle can't find it otherwise.
setWorkerUrl(`/vendor/maplibre-gl-worker.mjs?v=${getVersion()}`);

export type MapTarget =
  | { kind: "bounds"; bbox: Bbox; key: number }
  | { kind: "point"; at: LngLat; zoom: number; key: number };

export interface MapView {
  bbox: Bbox;
  center: LngLat;
}

interface Props {
  initialCenter: LngLat;
  initialZoom: number;
  venues: VenueSummary[];
  selectedId: string | null;
  openVenue: VenueSummary | null;
  userLocation: LngLat | null;
  target: MapTarget | null;
  onSelect: (id: string) => void;
  onClose: () => void;
  onViewChange: (view: MapView) => void;
}

const STYLE = "https://tiles.openfreemap.org/styles/positron";
// The phone bottom sheet's share of the map (h-[42dvh] in Explorer), so a tapped dot
// can be eased out from under it.
const SHEET_SHARE = 0.42;
const LG = "(min-width: 64rem)";

export default function VenueMap(props: Props) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MlMap | null>(null);
  const popup = useRef<Popup | null>(null);
  // MapLibre owns this element's position; React renders the card into it.
  const [popupEl] = useState(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );
  // Latest props for MapLibre callbacks, which are bound once.
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });

  useEffect(() => {
    if (!container.current) return;
    const m = new MlMap({
      container: container.current,
      style: STYLE,
      center: [props.initialCenter.lng, props.initialCenter.lat],
      zoom: props.initialZoom,
      minZoom: 9,
      maxZoom: 19,
      attributionControl: false,
      dragRotate: false,
      pitchWithRotate: false,
    });
    m.touchZoomRotate.disableRotation();
    m.addControl(new NavigationControl({ showCompass: false }), "top-right");
    // Top-left: on phones the list sheet covers the bottom, and OSM credit must stay visible.
    m.addControl(new AttributionControl({ compact: true }), "top-left");
    map.current = m;

    m.on("style.load", () => {
      noCapitals(m);
      addLayers(m);
      syncData(m, latest.current);
    });
    m.on("load", () => latest.current.onViewChange(viewOf(m)));
    m.on("moveend", () => latest.current.onViewChange(viewOf(m)));
    m.on("click", "venue-dots", (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === "string") latest.current.onSelect(id);
    });
    // A tap on empty map closes the card.
    m.on("click", (e) => {
      if (!m.queryRenderedFeatures(e.point, { layers: ["venue-dots"] }).length)
        latest.current.onClose();
    });
    m.on(
      "mouseenter",
      "venue-dots",
      () => (m.getCanvas().style.cursor = "pointer"),
    );
    m.on("mouseleave", "venue-dots", () => (m.getCanvas().style.cursor = ""));

    return () => {
      m.remove();
      map.current = null;
    };
    // The map is created once; later prop changes are pushed in by the effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const m = map.current;
    if (m?.isStyleLoaded()) syncData(m, props);
  }, [props.venues, props.selectedId, props.userLocation]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = props.openVenue;
  useEffect(() => {
    const m = map.current;
    if (!m || !popupEl) return;
    if (!open) {
      popup.current?.remove();
      return;
    }
    popup.current ??= new Popup({
      anchor: "bottom",
      offset: 14,
      closeButton: false,
      closeOnClick: false,
      maxWidth: "18rem",
      focusAfterOpen: false,
    }).setDOMContent(popupEl);
    popup.current.setLngLat([open.lng, open.lat]).addTo(m);
    easeIntoView(m, open, popup.current.getElement().offsetHeight);
  }, [open?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") latest.current.onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const m = map.current;
    const t = props.target;
    if (!m || !t) return;
    if (t.kind === "bounds") {
      m.fitBounds(
        [
          [t.bbox.minLng, t.bbox.minLat],
          [t.bbox.maxLng, t.bbox.maxLat],
        ],
        { padding: 48, maxZoom: 16, duration: 900 },
      );
    } else {
      m.flyTo({ center: [t.at.lng, t.at.lat], zoom: t.zoom, duration: 900 });
    }
  }, [props.target]);

  // MapLibre's CSS forces `position: relative` on the map element, so position a
  // wrapper and let the map fill it.
  return (
    <div className="absolute inset-0">
      <div
        ref={container}
        className="h-full w-full"
        aria-label="Map of venues"
      />
      {open &&
        popupEl &&
        createPortal(
          <VenuePopup venue={open} onClose={props.onClose} />,
          popupEl,
        )}
    </div>
  );
}

// Moves the map just enough that a tapped dot and its card (cardHeight tall, above
// the dot) sit clear of the top edge and, on phones, of the bottom sheet.
function easeIntoView(m: MlMap, v: VenueSummary, cardHeight: number) {
  const room = cardHeight + 16;
  const { height } = m.getContainer().getBoundingClientRect();
  const bottomEdge = matchMedia(LG).matches
    ? height - 24
    : height * (1 - SHEET_SHARE) - 16;
  const y = m.project([v.lng, v.lat]).y;
  const shift =
    y < room ? y - room : y > bottomEdge ? y - bottomEdge : 0;
  if (shift) m.panBy([0, shift], { duration: 500 });
}

// The base map style draws some place names in capitals ("CHINATOWN"); show them
// as written instead.
function noCapitals(m: MlMap) {
  for (const layer of m.getStyle().layers) {
    if (
      layer.type === "symbol" &&
      m.getLayoutProperty(layer.id, "text-transform")
    ) {
      m.setLayoutProperty(layer.id, "text-transform", "none");
    }
  }
}

function token(name: string) {
  return getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
}

function addLayers(m: MlMap) {
  const rose = token("--rose");
  const sage = token("--sage");
  const unrated = token("--dot-unrated");
  const page = token("--page");
  const ink = token("--ink");

  m.addSource("venues", { type: "geojson", data: emptyCollection() });
  m.addSource("me", { type: "geojson", data: emptyCollection() });

  m.addLayer({
    id: "venue-dots",
    type: "circle",
    source: "venues",
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        11,
        3,
        15,
        6,
        18,
        9,
      ],
      "circle-color": ["case", ["get", "rated"], sage, unrated],
      "circle-stroke-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        11,
        0.5,
        15,
        1.5,
      ],
      "circle-stroke-color": page,
    },
  });
  m.addLayer({
    id: "venue-selected",
    type: "circle",
    source: "venues",
    filter: ["==", ["get", "id"], ""],
    paint: {
      "circle-radius": [
        "interpolate",
        ["linear"],
        ["zoom"],
        11,
        7,
        15,
        11,
        18,
        14,
      ],
      "circle-color": "transparent",
      "circle-stroke-width": 2.5,
      "circle-stroke-color": rose,
    },
  });
  m.addLayer({
    id: "venue-labels",
    type: "symbol",
    source: "venues",
    minzoom: 15.5,
    layout: {
      "text-field": ["get", "name"],
      "text-font": ["Noto Sans Regular"],
      "text-size": 11,
      "text-offset": [0, 1.1],
      "text-anchor": "top",
      "text-optional": true,
    },
    paint: {
      "text-color": ink,
      "text-halo-color": page,
      "text-halo-width": 1.5,
    },
  });
  m.addLayer({
    id: "me",
    type: "circle",
    source: "me",
    paint: {
      "circle-radius": 7,
      "circle-color": "#2f6fdf",
      "circle-stroke-width": 3,
      "circle-stroke-color": "#ffffff",
    },
  });
}

function syncData(m: MlMap, { venues, selectedId, userLocation }: Props) {
  const venueSource = m.getSource<GeoJSONSource>("venues");
  const meSource = m.getSource<GeoJSONSource>("me");
  if (!venueSource || !meSource) return;
  venueSource.setData({
    type: "FeatureCollection",
    features: venues.map((v) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [v.lng, v.lat] },
      properties: { id: v.id, name: v.name, rated: (v.solo_score ?? 0) > 0 },
    })),
  });
  m.setFilter("venue-selected", ["==", ["get", "id"], selectedId ?? ""]);
  meSource.setData(
    userLocation
      ? {
          type: "FeatureCollection",
          features: [
            {
              type: "Feature",
              geometry: {
                type: "Point",
                coordinates: [userLocation.lng, userLocation.lat],
              },
              properties: {},
            },
          ],
        }
      : emptyCollection(),
  );
}

function viewOf(m: MlMap): MapView {
  const b = m.getBounds();
  const c = m.getCenter();
  return {
    bbox: {
      minLng: b.getWest(),
      minLat: b.getSouth(),
      maxLng: b.getEast(),
      maxLat: b.getNorth(),
    },
    center: { lng: c.lng, lat: c.lat },
  };
}

function emptyCollection(): GeoJSON.FeatureCollection {
  return { type: "FeatureCollection", features: [] };
}
