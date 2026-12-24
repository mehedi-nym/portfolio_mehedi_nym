"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  label: string;
  images?: string[];
  featured?: boolean;
};

export function ProjectVisual({ label, images = [], featured = false }: Props) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const openGallery = (index: number) => setSelectedIndex(index);
  const closeGallery = () => setSelectedIndex(null);

  const nextImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setSelectedIndex((prev) => (prev !== null ? (prev + 1) % images.length : 0));
    }
  };

  const prevImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (images.length > 0) {
      setSelectedIndex((prev) => (prev !== null ? (prev - 1 + images.length) % images.length : 0));
    }
  };

  // Logic for the "+ more" indicator
  const displayImages = images.slice(0, 9);

  return (
    <>
      <div className={cn("group relative overflow-hidden rounded-xl border border-line/80 bg-ink text-white", featured ? "aspect-[16/10]" : "aspect-[4/3]")}>
        {images[0] ? (
          <img src={images[0]} alt={label} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,#0f172a,#0f766e_50%,#f97316)]" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/10" />
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">System preview</p>
            <p className="mt-2 text-xl font-semibold leading-tight sm:text-2xl">{label}</p>
          </div>
          {images.length ? <span className="rounded-full bg-black/50 px-3 py-1.5 text-xs font-semibold text-white/80 backdrop-blur">{images.length} {images.length === 1 ? "view" : "views"}</span> : null}
        </div>
        {images.length > 1 ? (
          <div className="absolute left-5 right-5 top-5 flex gap-2 overflow-hidden sm:left-6 sm:right-6 sm:top-6">
            {displayImages.slice(1, 5).map((img, i) => (
              <button key={img} type="button" onClick={() => openGallery(i + 1)} className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-white/30 bg-black/30 opacity-80 transition hover:opacity-100 sm:h-14 sm:w-20">
                <img src={img} alt={`${label} preview ${i + 2}`} className="h-full w-full object-cover" />
              </button>
            ))}
            {images.length > 5 ? <span className="self-center rounded-full bg-black/50 px-2.5 py-1 text-xs text-white/80">+{images.length - 5}</span> : null}
          </div>
        ) : null}
      </div>

      {/* FULLSCREEN GALLERY POPUP */}
      {selectedIndex !== null && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-md p-4"
          onClick={closeGallery}
        >
          {/* Close Button */}
          <button 
            className="absolute right-6 top-6 z-[110] text-white/70 hover:text-white transition-colors"
            onClick={closeGallery}
          >
            <X size={32} />
          </button>

          {/* Navigation Buttons */}
          {images.length > 1 && (
            <>
              <button 
                className="absolute left-4 top-1/2 z-[110] -translate-y-1/2 p-3 bg-black/5 hover:bg-black/10 border border-white/10 rounded-full text-white transition-all backdrop-blur-md"
                onClick={prevImage}
              >
                <ChevronLeft size={32} />
              </button>
              <button 
                className="absolute right-4 top-1/2 z-[110] -translate-y-1/2 p-3 bg-black/5 hover:bg-black/10 border border-white/10 rounded-full text-white transition-all backdrop-blur-md"
                onClick={nextImage}
              >
                <ChevronRight size={32} />
              </button>
            </>
          )}

          {/* Large Image Container */}
          <div className="max-w-6xl w-full h-full flex flex-col items-center justify-center gap-6">
            <img
              src={images[selectedIndex]}
              alt="full-screen-preview"
              className="max-h-[85vh] w-auto rounded-2xl object-contain shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10"
              onClick={(e) => e.stopPropagation()} 
            />
            
            {/* Gallery Indicator/Thumbnails */}
            <div className="flex items-center gap-3">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIndex(idx);
                  }}
                  className={cn(
                    "h-2 rounded-full transition-all duration-300",
                    idx === selectedIndex ? "w-8 bg-teal-400" : "w-2 bg-white/20 hover:bg-white/40"
                  )}
                />
              ))}
            </div>
            <p className="text-white/60 text-sm font-medium tracking-wide uppercase">{label}</p>
          </div>
        </div>
      )}
    </>
  );
}
