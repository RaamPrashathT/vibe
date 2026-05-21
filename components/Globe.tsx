"use client";

import { useEffect, useRef, useState } from "react";

interface GlobeProps {
  origin?: { lat: number; lng: number; name: string; code?: string };
  destination?: { lat: number; lng: number; name: string; code?: string };
  width?: number;
  height?: number;
  autoRotate?: boolean;
}

export default function Globe({
  origin,
  destination,
  width = 600,
  height = 600,
  autoRotate = true,
}: GlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let globeInstance: any = null;

    // Dynamically import globe.gl
    import("globe.gl").then((GlobeModule) => {
      const Globe = GlobeModule.default;
      
      if (!containerRef.current) return;

      // Empty container to prevent multiple instances
      containerRef.current.innerHTML = "";

      // Initialize
      globeInstance = new Globe(containerRef.current)
        .width(width)
        .height(height)
        .backgroundColor("rgba(5, 8, 22, 0)") // Transparent background to layer over dark bg
        .showGlobe(true)
        .showAtmosphere(true)
        .atmosphereColor("#06B6D4") // Cyan bloom
        .atmosphereAltitude(0.12)
        .globeImageUrl("//unpkg.com/three-globe/example/img/earth-night.jpg"); // Dark Earth with night lights

      setLoading(false);

      // Auto rotation
      const controls = globeInstance.controls();
      if (controls) {
        controls.autoRotate = autoRotate;
        controls.autoRotateSpeed = 0.6;
        controls.enableZoom = true;
      }

      // If flight route exists, add route arcs & points
      if (origin && destination) {
        if (controls) {
          controls.autoRotate = false; // focus on route
        }

        const arcData = [
          {
            startLat: origin.lat,
            startLng: origin.lng,
            endLat: destination.lat,
            endLng: destination.lng,
            color: ["#06B6D4", "#10B981"], // Cyan to Green gradient
            label: `${origin.name} (${origin.code || ""}) → ${destination.name} (${destination.code || ""})`,
          },
        ];

        const ringData = [
          { lat: origin.lat, lng: origin.lng, maxR: 4, color: "#06B6D4", speed: 1.5 },
          { lat: destination.lat, lng: destination.lng, maxR: 6, color: "#10B981", speed: 2.2 },
        ];

        const labelData = [
          { lat: origin.lat, lng: origin.lng, text: origin.code || "", color: "#06B6D4", size: 1.2 },
          { lat: destination.lat, lng: destination.lng, text: destination.code || "", color: "#10B981", size: 1.5 },
        ];

        globeInstance
          .arcsData(arcData)
          .arcColor("color")
          .arcDashLength(0.3)
          .arcDashGap(0.08)
          .arcDashAnimateTime(1800)
          .arcStroke(1.8)
          .ringsData(ringData)
          .ringColor("color")
          .ringMaxRadius("maxR")
          .ringPropagationSpeed("speed")
          .labelsData(labelData)
          .labelText("text")
          .labelColor("color")
          .labelSize("size")
          .labelDotRadius(0.4)
          .labelResolution(6);

        // Position camera to look at the midpoint
        const midLat = (origin.lat + destination.lat) / 2;
        const midLng = (origin.lng + destination.lng) / 2;
        
        setTimeout(() => {
          globeInstance.pointOfView({ lat: midLat, lng: midLng, altitude: 1.8 }, 1200);
        }, 300);
      }
    });

    return () => {
      if (globeInstance) {
        // Destroy / clean up globe elements
        try {
          globeInstance._destructor?.();
        } catch {
          // ignore cleanup issues
        }
      }
    };
  }, [origin, destination, width, height, autoRotate]);

  return (
    <div className="relative flex items-center justify-center" style={{ width, height }}>
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-cyan-400">
          <div className="w-12 h-12 border-2 border-t-cyan-400 border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin mb-4" />
          <span className="text-xs uppercase tracking-widest text-[#64748B]">Initializing Radar...</span>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
