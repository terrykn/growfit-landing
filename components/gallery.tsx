"use client";

import { siteConfig } from "@/lib/site-config";
import { BlurFade } from "@/components/ui/blur-fade";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function AppGallery() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const screenshots = siteConfig.gallery.screenshots;

  const getPosition = (idx: number) => {
    const total = screenshots.length;
    let diff = idx - currentIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const next = () => {
    setCurrentIndex((prev) => (prev + 1) % screenshots.length);
  };

  const prev = () => {
    setCurrentIndex((prev) => (prev - 1 + screenshots.length) % screenshots.length);
  };

  return (
    <section id="features" className="py-24 bg-muted/20 overflow-hidden">
      <div className="container px-4 md:px-6 mx-auto mb-12 text-center">
        <BlurFade inView>
          <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl mb-4">
            {siteConfig.gallery.title}
          </h2>
        </BlurFade>
        <BlurFade inView delay={0.1}>
          <p className="text-muted-foreground text-lg max-w-[600px] mx-auto">
            {siteConfig.gallery.subtitle}
          </p>
        </BlurFade>
      </div>

      <div className="container px-4 mx-auto relative max-w-6xl">
        <div className="relative flex items-center justify-center min-h-[540px] md:min-h-[620px]">
          {/* Main Display */}
          <div className="relative w-full flex items-center justify-center">
            {screenshots.map((shot, idx) => {
              const pos = getPosition(idx);
              const isVisible = Math.abs(pos) <= 2;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`View ${shot.label}`}
                  className={cn(
                    "absolute transition-all duration-700 ease-in-out transform w-60 sm:w-64 md:w-68 focus:outline-none cursor-pointer",
                    pos === 0 && "opacity-100 translate-x-0 scale-100 z-30",
                    pos === 1 && "opacity-75 translate-x-36 md:translate-x-52 scale-85 z-20",
                    pos === -1 && "opacity-75 -translate-x-36 md:-translate-x-52 scale-85 z-20",
                    pos === 2 && "opacity-35 translate-x-60 md:translate-x-[23rem] scale-70 z-10",
                    pos === -2 && "opacity-35 -translate-x-60 md:-translate-x-[23rem] scale-70 z-10",
                    !isVisible && "opacity-0 scale-50 pointer-events-none"
                  )}
                >
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-[2rem] border bg-white shadow-2xl transition-all",
                      pos === 0 ? "border-black/15 dark:border-white/25" : "border-black/10 dark:border-white/10"
                    )}
                  >
                    <img
                      src={shot.url}
                      alt={shot.label}
                      className="block w-full h-auto"
                    />
                  </div>
                  <div
                    className={cn(
                      "mt-4 text-center transition-opacity duration-500",
                      pos === 0 ? "opacity-100" : "opacity-0"
                    )}
                  >
                    <p className="text-lg font-bold">{shot.label}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Controls */}
          <button
            type="button"
            onClick={prev}
            aria-label="Previous screenshot"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-40 p-4 rounded-full bg-background/50 backdrop-blur-md border hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next screenshot"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-40 p-4 rounded-full bg-background/50 backdrop-blur-md border hover:bg-primary hover:text-primary-foreground transition-all cursor-pointer"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>

        {/* Indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {screenshots.map((shot, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Go to ${shot.label}`}
              className={cn(
                "h-2 w-2 rounded-full transition-all cursor-pointer",
                idx === currentIndex ? "bg-primary w-8" : "bg-primary/20"
              )}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
