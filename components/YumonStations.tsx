"use client";

import { track } from "@/lib/analytics/client";
import { STATIONS } from "./studio/stations";

import "./studio/studio.css";

export function YumonStations() {
  return (
    <div className="stations" style={{ display: "flex", flexDirection: "column" }}>
        {STATIONS.map((s, i) => {
            // const st = info?.specialists.find((x) => x.id === s.id);
            return (
              <button key={s.id} className="station" style={{ "--accent": s.accent } as React.CSSProperties} onClick={() => {
                track("station_selected", { name: s.name });
                window.open('https://getfreeai.online', '_blank', 'noopener,noreferrer');
              }}>
                <span className="station-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="station-name">{s.name}</span>
                <span className="station-does">{s.does}</span>
                <span className="station-out">{s.output}</span>
              </button>
            );
          })}
    </div>
  );
}