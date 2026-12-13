"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { cn } from "@/lib/utils";
import type { HeroSlide } from "./HeroSection";

interface HeroSlideshowProps {
  slides: HeroSlide[];
}

export function HeroSlideshow({ slides }: HeroSlideshowProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const activeSlide = slides[currentSlide];

  return (
    <>
      {/* Background Slideshow Images */}
      {slides.map((slide, index) => {
        const isActive = index === currentSlide;
        return (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 ease-in-out",
              isActive
                ? "opacity-100 z-10"
                : "opacity-0 z-0 pointer-events-none",
            )}
          >
            <Image
              src={slide.image}
              alt={slide.imageAlt}
              fill
              priority={index === 0}
              sizes="(max-width: 1280px) 100vw, 1280px"
              className={cn(
                "object-cover object-center transition-transform duration-[6000ms] ease-out",
                isActive ? "scale-105" : "scale-100",
              )}
            />

            {/* বাম-নিচে সফট ডার্ক গ্রেডিয়েন্ট ওভারলে */}
            <div className="absolute inset-0 bg-gradient-to-tr from-black/80 via-black/35 to-transparent" />
          </div>
        );
      })}

      {/* বাম-নিচের Text এবং CTA Button কন্টেন্ট */}
      <div className="relative z-20 flex h-full flex-col justify-end p-6 sm:p-10 md:p-14 lg:p-16">
        <div
          key={activeSlide.id}
          className="max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-700"
        >
          <span className="inline-block text-xs sm:text-sm font-semibold tracking-wide text-white/90 mb-2 sm:mb-3 drop-shadow-xs">
            {activeSlide.badge}
          </span>

          <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.5rem] font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm">
            <span className="block">{activeSlide.titleLine1}</span>
            <span className="block">{activeSlide.titleLine2}</span>
            <span className="block">{activeSlide.titleLine3}</span>
          </h1>

          <div className="mt-6 sm:mt-8">
            <Link
              href={activeSlide.buttonHref}
              className="group inline-flex items-center gap-2.5 rounded-full bg-accent px-6 py-3 sm:px-7 sm:py-3.5 text-xs sm:text-sm font-bold text-accent-foreground shadow-md transition-all duration-300 hover:brightness-95 hover:scale-[1.02] active:scale-[0.98]"
            >
              <span>{activeSlide.buttonText}</span>
              <HugeiconsIcon
                icon={ArrowRight02Icon}
                size={16}
                strokeWidth={2.2}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>

        {/* ডান-নিচে স্লাইডশো ইন্ডিকেটর ডটস */}
        <div className="mt-6 sm:mt-0 sm:absolute sm:bottom-10 sm:right-12 lg:bottom-14 lg:right-16 flex items-center gap-2">
          {slides.map((slide, index) => {
            const isActive = index === currentSlide;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => setCurrentSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={isActive ? "true" : undefined}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300 cursor-pointer",
                  isActive
                    ? "w-8 bg-accent"
                    : "w-2.5 bg-white/50 hover:bg-white/80",
                )}
              />
            );
          })}
        </div>
      </div>
    </>
  );
}