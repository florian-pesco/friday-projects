/* Offline map: MapLibre + PMTiles (Protomaps basemap), served by the launcher. */
(function () {
  "use strict";
  const { h, X, icon } = P;

  let libsLoaded = null;
  function loadLibs() {
    if (libsLoaded) return libsLoaded;
    const add = (tag, attrs) => new Promise((res, rej) => { const e = document.createElement(tag); Object.assign(e, attrs); e.onload = res; e.onerror = () => rej(new Error("missing " + (attrs.src || attrs.href))); document.head.append(e); });
    libsLoaded = Promise.all([
      add("link", { rel: "stylesheet", href: "vendor/maplibre-gl.css" }),
      add("script", { src: "vendor/maplibre-gl.js" }),
      add("script", { src: "vendor/pmtiles.js" }),
      add("script", { src: "vendor/basemaps.js" }),
    ]);
    return libsLoaded;
  }

  // Points of interest that matter in a crisis (Protomaps "pois" layer kinds).
  const HELP = {
    hospital: ["#d92d20", X("Hospital", "Krankenhaus")], clinic: ["#d92d20", X("Clinic", "Klinik")], doctors: ["#e5484d", X("Doctor", "Arzt")],
    pharmacy: ["#2f9e44", X("Pharmacy", "Apotheke")], fire_station: ["#e8590c", X("Fire station", "Feuerwehr")], police: ["#1c7ed6", X("Police", "Polizei")],
    drinking_water: ["#1098ad", X("Drinking water", "Trinkwasser")], shelter: ["#7048e8", X("Shelter", "Unterstand")], townhall: ["#495057", X("Town hall", "Rathaus")],
    fuel: ["#868e96", X("Fuel", "Tankstelle")], supermarket: ["#a61e4d", X("Supermarket", "Supermarkt")],
  };

  P.route("map", (v, args) => {
    v.append(P.pageHead(X("Map", "Karte"), X("Offline map with help points. Your position needs a GPS (phones, some tablets).", "Offline-Karte mit Hilfepunkten. Deine Position braucht GPS (Handys, manche Tablets)."), "map"));
    const maps = P.items("maps");
    if (!P.served) {
      v.append(P.card("info", h("p", { html: X("The map needs the launcher (it reads the map files with range requests). Start <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code>. On a phone: install <b>Organic Maps</b> from <code>apps/android</code> for offline navigation.", "Die Karte braucht den Launcher (sie liest die Kartendateien stückweise). <code>START-WINDOWS.bat</code> / <code>START-MAC.command</code> / <code>START-LINUX.sh</code> starten. Am Handy: <b>Organic Maps</b> aus <code>apps/android</code> installieren für Offline-Navigation.") })));
      return;
    }
    if (!maps.length) { v.append(P.card("", h("p", X("No map on this stick.", "Keine Karte auf diesem Stick.")))); return; }

    const wrap = h("div.mapwrap", h("div#map"));
    const helpToggle = h("input", { type: "checkbox", checked: P.store.get("map.help", true) });
    const coord = h("div.mono.small", X("Tap the map for coordinates", "Karte antippen für Koordinaten"));
    const addMode = h("button.btn.plain", { style: { minHeight: "32px", padding: ".2rem .6rem" } }, icon("plus"), X("Marker", "Markierung"));
    const panel = h("div.map-panel", h("label", helpToggle, X("Highlight help points", "Hilfepunkte hervorheben")), coord, h("div.row", { style: { marginTop: ".3rem" } }, addMode));
    wrap.append(panel);
    v.append(wrap);
    const legend = h("div.row.small", { style: { marginTop: ".6rem" } }, ...Object.keys(HELP).slice(0, 9).map((k) => h("span", h("span.dot", { style: { background: HELP[k][0] } }), " ", HELP[k][1])));
    v.append(legend);
    const markerList = h("div");
    v.append(P.card("flat", h("h3", X("My markers (meeting points, water sources …)", "Meine Markierungen (Treffpunkte, Wasserstellen …)")), markerList));
    v.append(h("p.small.muted", maps.map((m) => `${P.tt(m)}: ${m.name || ""} ${m.maxzoom ? "z0–" + m.maxzoom : ""} · ${m.version || ""}`).join(" | ") + " · © OpenStreetMap contributors, Protomaps"));

    let map = null;
    P.onLeave(() => { if (map) map.remove(); P._map = null; });
    loadLibs().then(() => {
      const protocol = new pmtiles.Protocol();
      try { maplibregl.addProtocol("pmtiles", protocol.tile); } catch (e) { /* already added */ }
      // Not new URL(): it would percent-encode the {fontstack}/{range} tokens.
      const here = location.href.replace(/[#?].*$/, "").replace(/[^/]*$/, "");
      const abs = (p) => (p.startsWith("/") ? location.origin + p : here + p);
      const theme = document.documentElement.dataset.theme;
      const dark = theme === "dark" || theme === "night" || (!theme && matchMedia("(prefers-color-scheme: dark)").matches);
      const flavorName = dark ? "dark" : "light";
      const flavor = basemaps.namedFlavor(flavorName);
      const lang = P.lang;
      const world = maps.find((m) => m.id === "map-world");
      // Detailed areas (e.g. DACH, Italy): one PMTiles file each, drawn on top of the world overview.
      const regions = maps.filter((m) => m.id !== "map-world");
      const region = regions[0];
      const sources = {}, layers = [];
      const attribution = '<a href="https://openstreetmap.org/copyright">© OpenStreetMap</a> · Protomaps';
      const SPLIT = 6;
      if (world) {
        sources.world = { type: "vector", url: "pmtiles://" + abs("/" + world.file), attribution };
        basemaps.layers("world", flavor, { lang }).forEach((l) => layers.push(Object.assign({}, l, { id: "w-" + l.id, maxzoom: region ? SPLIT : 24 })));
      }
      regions.forEach((rg, i) => {
        const src = "region" + i;
        sources[src] = { type: "vector", url: "pmtiles://" + abs("/" + rg.file), attribution };
        basemaps.layers(src, flavor, { lang }).forEach((l) => {
          if (l.type === "background") { if (!world && i === 0) layers.unshift(l); return; }
          layers.push(Object.assign({}, l, { id: "r" + i + "-" + l.id, minzoom: world ? Math.max(l.minzoom || 0, SPLIT) : l.minzoom || 0 }));
        });
      });
      const conf = window.PREPPER_CONFIG || {};
      const home = conf.home || P.region().center || { lat: 47.5, lon: 11 };
      // #map/<lat>/<lon>/<zoom> opens a given place (links, tests); otherwise the last view.
      const [alat, alon, az] = (args || []).map(Number);
      const linked = isFinite(alat) && isFinite(alon) && args.length >= 2 ? { c: [alon, alat], z: isFinite(az) ? az : 13 } : null;
      const saved = linked || P.store.get("map.view", null);
      map = new maplibregl.Map({
        container: "map",
        style: { version: 8, glyphs: abs("vendor/basemaps-assets/fonts/{fontstack}/{range}.pbf"), sprite: abs("vendor/basemaps-assets/sprites/v4/" + flavorName), sources, layers },
        center: saved ? saved.c : [home.lon, home.lat], zoom: saved ? saved.z : region ? 7 : 3, maxZoom: 18, attributionControl: { compact: true },
      });
      P._map = map; // for tests and debugging
      map.addControl(new maplibregl.NavigationControl(), "top-right");
      map.addControl(new maplibregl.ScaleControl({ unit: "metric" }), "bottom-left");
      map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: true }), "top-right");
      map.on("moveend", () => P.store.set("map.view", { c: map.getCenter().toArray(), z: map.getZoom() }));
      map.on("error", (e) => console.warn("map", e && e.error && e.error.message));

      map.on("load", () => {
        // Dashed outlines show where the detailed map ends (only when zoomed out).
        const boxes = regions.filter((rg) => rg.bbox).map((rg) => {
          const [w, s, e, n] = rg.bbox.split(",").map(Number);
          return { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [[[w, s], [e, s], [e, n], [w, n], [w, s]]] } };
        });
        if (boxes.length) {
          map.addSource("bbox", { type: "geojson", data: { type: "FeatureCollection", features: boxes } });
          map.addLayer({ id: "bbox", type: "line", source: "bbox", maxzoom: SPLIT, paint: { "line-color": "#c2410c", "line-width": 1.5, "line-dasharray": [2, 2] } });
        }
        const kinds = Object.keys(HELP);
        const color = ["match", ["get", "kind"]]; kinds.forEach((k) => color.push(k, HELP[k][0])); color.push("#888");
        const helpIds = [];
        regions.forEach((rg, i) => {
          const src = "region" + i;
          map.addLayer({ id: "help-dots-" + i, type: "circle", source: src, "source-layer": "pois", minzoom: 10, filter: ["in", ["get", "kind"], ["literal", kinds]],
            paint: { "circle-radius": ["interpolate", ["linear"], ["zoom"], 10, 3, 15, 7], "circle-color": color, "circle-stroke-width": 1.5, "circle-stroke-color": "#fff" } });
          map.addLayer({ id: "help-labels-" + i, type: "symbol", source: src, "source-layer": "pois", minzoom: 13, filter: ["in", ["get", "kind"], ["literal", kinds]],
            layout: { "text-field": ["coalesce", ["get", "name:" + lang], ["get", "name"], ""], "text-font": ["Noto Sans Medium"], "text-size": 11, "text-offset": [0, 1.1], "text-anchor": "top" },
            paint: { "text-color": color, "text-halo-color": dark ? "#000" : "#fff", "text-halo-width": 1.5 } });
          helpIds.push("help-dots-" + i, "help-labels-" + i);
          map.on("click", "help-dots-" + i, (e) => {
            const f = e.features[0];
            new maplibregl.Popup().setLngLat(e.lngLat).setHTML(`<b>${P.esc(f.properties.name || "")}</b><br>${P.esc((HELP[f.properties.kind] || [])[1] || f.properties.kind)}`).addTo(map);
          });
        });
        const setVis = () => helpIds.forEach((id) => map.setLayoutProperty(id, "visibility", helpToggle.checked ? "visible" : "none"));
        helpToggle.onchange = () => { P.store.set("map.help", helpToggle.checked); setVis(); };
        setVis();
        paintMarkers();
      });

      let adding = false;
      addMode.onclick = () => { adding = !adding; addMode.classList.toggle("on", adding); addMode.style.outline = adding ? "2px solid var(--accent)" : ""; if (adding) P.toast(X("Tap the map to place a marker", "Karte antippen, um eine Markierung zu setzen")); };
      map.on("click", (e) => {
        const { lat, lng } = e.lngLat;
        coord.textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}  ·  ${dms(lat, "NS")} ${dms(lng, "EW")}`;
        if (adding) {
          adding = false; addMode.style.outline = "";
          const name = prompt(X("Name for this marker:", "Name für diese Markierung:"), X("Meeting point", "Treffpunkt"));
          if (name) { const m = P.store.get("map.markers", []); m.push({ name, lat, lon: lng }); P.store.set("map.markers", m); paintMarkers(); }
        }
      });
      let mk = [];
      function paintMarkers() {
        mk.forEach((m) => m.remove()); mk = [];
        const list = P.store.get("map.markers", []);
        markerList.replaceChildren();
        if (!list.length) markerList.append(h("p.small.muted", X("None yet. Use “Marker” and tap the map. Stored in this browser.", "Noch keine. „Markierung“ wählen und Karte antippen. Wird in diesem Browser gespeichert.")));
        list.forEach((m, i) => {
          mk.push(new maplibregl.Marker({ color: "#c2410c" }).setLngLat([m.lon, m.lat]).setPopup(new maplibregl.Popup().setText(m.name)).addTo(map));
          markerList.append(h("div.row", h("a", { href: "#", onclick: (e) => { e.preventDefault(); map.flyTo({ center: [m.lon, m.lat], zoom: 15 }); } }, m.name), h("span.mono.small.muted", m.lat.toFixed(5) + ", " + m.lon.toFixed(5)),
            h("button.iconbtn", { onclick: () => { const l = P.store.get("map.markers", []); l.splice(i, 1); P.store.set("map.markers", l); paintMarkers(); } }, icon("trash"))));
        });
      }
    }).catch((e) => wrap.replaceChildren(P.card("danger", h("p", X("Map libraries missing: ", "Karten-Bibliotheken fehlen: ") + e.message))));
  }, { icon: "map", key: "nav.map", group: 1 });

  function dms(v, hemi) {
    const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = ((a - d) * 60 - m) * 60;
    return `${d}°${String(m).padStart(2, "0")}'${s.toFixed(1)}"${v >= 0 ? hemi[0] : hemi[1]}`;
  }
})();
