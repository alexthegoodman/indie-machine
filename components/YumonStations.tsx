"use client";

import Link from "next/link";
import { track } from "@/lib/analytics/client";
import { getStationSlug } from "@/lib/studio-stations";
import { STATIONS } from "./studio/stations";

import "./studio/studio.css";

export function YumonStations() {
  return (
    <div className="stations" style={{ display: "flex", flexDirection: "column" }}>
        {STATIONS.map((s, i) => {
            return (
              <Link
                key={s.id}
                href={`/free-ai/${getStationSlug(s.id)}`}
                className="station"
                style={{ "--accent": s.accent } as React.CSSProperties}
                onClick={() => track("station_selected", { name: s.name })}
              >
                <span className="station-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="station-name">{s.name}</span>
                <span className="station-does">{s.does}</span>
                <span className="station-out">{s.output}</span>
              </Link>
            );
          })}
    </div>
  );
}