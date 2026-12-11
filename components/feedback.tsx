'use client'
import React, { useEffect, useRef, useState } from "react"
import { OptimizedVideo } from "./optimized-video"
import { getProxyVideoUrl } from "@/lib/videoProxy"

const testimonials = [
  "They didn't just plan our wedding. They created our perfect day and made us feel like the most important people in the world.",
  "Every detail felt intentional, every moment felt sacred. They understood not just what we wanted, but who we are.",
  "Our families are still talking about how beautifully everything honored our traditions while feeling completely personal to us.",
]

const videos = [
  "https://hsrtiles.in/wp-content/uploads/2026/04/AW_testimonial_xjjdey.webm",
  "https://hsrtiles.in/wp-content/uploads/2026/04/Testimonial_1_1_g5dyft.mp4",
  "https://hsrtiles.in/wp-content/uploads/2026/04/Testimonial_2_1_xm1x4v.mp4",
  "https://hsrtiles.in/wp-content/uploads/2026/11/IMG_6413-2.mp4",
  "https://hsrtiles.in/wp-content/uploads/2026/12/IMG_7175.mp4"
]

function useInView<T extends HTMLElement = HTMLElement>(
  options: IntersectionObserverInit = {}
): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true)
        observer.disconnect()
      }
    }, { threshold: 0.12, ...options })

    observer.observe(node)
    return () => observer.disconnect()
  }, [options])

  return [ref, inView]
}

function VideoCard({
  src,
  animationStyle,
  featured = false,
}: {
  src: string
  animationStyle: React.CSSProperties
  featured?: boolean
}) {
  // Preserved in case OptimizedVideo uses or inspects proxy URLs internally
  const _proxiedSrc = getProxyVideoUrl(src)

  return (
    <div
      style={{
        ...animationStyle,
        minWidth: 0,
        width: "100%",
      }}
      className="group transition-transform duration-700 ease-out"
    >
      <div
        className="relative overflow-hidden w-full bg-stone-900/5"
        style={{
          aspectRatio: "9/16",
          borderRadius: featured ? "28px" : "24px",
          boxShadow: featured
            ? "0 20px 60px -10px rgba(120,100,80,0.24), 0 4px 16px 0 rgba(0,0,0,0.08)"
            : "0 12px 44px -8px rgba(120,100,80,0.16), 0 2px 10px 0 rgba(0,0,0,0.06)",
        }}
      >
        {/* Subtle inner hairline border */}
        <div
          className="absolute inset-0 pointer-events-none z-10"
          style={{
            borderRadius: featured ? "28px" : "24px",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.22)",
          }}
        />

        <OptimizedVideo
          src={src}
          className="absolute inset-0 w-full h-full object-cover block"
          controls
          muted
          playsInline
          loop
          lazy={true}
        />
      </div>
    </div>
  )
}

function Feedback() {
  const [sectionRef, sectionInView] = useInView()
  const galleryRef = useRef<HTMLDivElement | null>(null)
  const [parallaxOffset, setParallaxOffset] = useState(0)

  // Lightweight scroll-driven parallax for the staggered columns
  useEffect(() => {
    let rafId: number | null = null

    const handleScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(() => {
        if (galleryRef.current) {
          const rect = galleryRef.current.getBoundingClientRect()
          const windowHeight = window.innerHeight
          // Normalized progress (-1 to 1) as the gallery passes through viewport center
          const centerOffset = rect.top + rect.height / 2 - windowHeight / 2
          const normalized = Math.max(-1, Math.min(1, centerOffset / windowHeight))
          setParallaxOffset(normalized * 48)
        }
        rafId = null
      })
    }

    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
      if (rafId !== null) window.cancelAnimationFrame(rafId)
    }
  }, [])

  // Split 5 videos into an editorial 2 - 1 - 2 symmetric layout
  const leftColumn = [videos[0], videos[3]]
  const centerFeatured = videos[2]
  const rightColumn = [videos[1], videos[4]]

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-24 md:px-12 lg:px-20 bg-background overflow-hidden"
    >
      {/* Soft ambient background glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 75% 60% at 50% 55%, rgba(180,160,140,0.12) 0%, transparent 80%)",
        }}
      />

      <div className="relative max-w-xl mx-auto flex flex-col items-center gap-10">
        {/* Header */}
        <div
          className="text-center"
          style={{
            opacity: sectionInView ? 1 : 0,
            transform: sectionInView ? "translateY(0)" : "translateY(24px)",
            transition: "opacity 0.8s ease, transform 0.8s ease",
          }}
        >
          <p className="text-[10px] tracking-[0.4em] uppercase text-muted-foreground mb-3">
            What Our Couples Say
          </p>
          <h2 className="text-2xl md:text-3xl font-extralight tracking-wide text-foreground">
            Words from the Heart
          </h2>
          <div
            className="mx-auto mt-4 h-px bg-foreground/15"
            style={{
              width: sectionInView ? "64px" : "0px",
              transition: "width 1s ease 0.4s",
            }}
          />
        </div>

        {/* 3 Story Cards */}
        <div className="flex flex-col gap-4 w-full">
          {testimonials.map((quote, idx) => (
            <div
              key={idx}
              style={{
                opacity: sectionInView ? 1 : 0,
                transform: sectionInView ? "translateY(0)" : "translateY(32px)",
                transition: `opacity 0.7s ease ${0.3 + idx * 0.15}s, transform 0.7s ease ${0.3 + idx * 0.15}s`,
              }}
            >
              <div
                className="relative bg-white/70 rounded-2xl px-6 py-5 text-center"
                style={{
                  boxShadow:
                    "0 2px 24px 0 rgba(160,140,120,0.10), 0 1px 4px 0 rgba(0,0,0,0.04)",
                  border: "1px solid rgba(180,160,140,0.13)",
                  backdropFilter: "blur(8px)",
                }}
              >
                <span
                  className="absolute top-3 left-5 text-3xl font-serif leading-none select-none"
                  style={{ color: "rgba(180,160,140,0.25)" }}
                  aria-hidden
                >
                  &ldquo;
                </span>
                <p className="text-[14px] md:text-[15px] font-light text-foreground/70 leading-relaxed pt-2">
                  {quote}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Editorial 5-Video Parallax Gallery (2 - 1 - 2 Symmetric Staggered Grid) */}
      <div
        ref={galleryRef}
        className="relative max-w-6xl mx-auto pt-16 pb-8 px-1 sm:px-4"
      >
        {/* Desktop & Tablet 3-Column Staggered Parallax Layout */}
        <div className="hidden md:grid md:grid-cols-3 gap-7 lg:gap-9 items-center">
          {/* Left Column (2 Videos) */}
          <div
            className="flex flex-col gap-7 lg:gap-9 will-change-transform"
            style={{
              transform: `translate3d(0, ${parallaxOffset * 0.65}px, 0)`,
            }}
          >
            {leftColumn.map((src, idx) => (
              <VideoCard
                key={src}
                src={src}
                animationStyle={{
                  opacity: sectionInView ? 1 : 0,
                  transform: sectionInView
                    ? "translateY(0) scale(1)"
                    : "translateY(40px) scale(0.97)",
                  transition: `opacity 0.9s ease ${0.4 + idx * 0.2}s, transform 0.9s ease ${0.4 + idx * 0.2}s`,
                }}
              />
            ))}
          </div>

          {/* Center Column (1 Featured Video moving in opposite parallax direction) */}
          <div
            className="flex flex-col justify-center will-change-transform"
            style={{
              transform: `translate3d(0, ${-parallaxOffset * 0.9}px, 0)`,
            }}
          >
            <VideoCard
              src={centerFeatured}
              featured
              animationStyle={{
                opacity: sectionInView ? 1 : 0,
                transform: sectionInView
                  ? "translateY(0) scale(1.03)"
                  : "translateY(48px) scale(0.96)",
                transition: "opacity 0.95s ease 0.5s, transform 0.95s ease 0.5s",
              }}
            />
          </div>

          {/* Right Column (2 Videos) */}
          <div
            className="flex flex-col gap-7 lg:gap-9 will-change-transform"
            style={{
              transform: `translate3d(0, ${parallaxOffset * 0.65}px, 0)`,
            }}
          >
            {rightColumn.map((src, idx) => (
              <VideoCard
                key={src}
                src={src}
                animationStyle={{
                  opacity: sectionInView ? 1 : 0,
                  transform: sectionInView
                    ? "translateY(0) scale(1)"
                    : "translateY(40px) scale(0.97)",
                  transition: `opacity 0.9s ease ${0.55 + idx * 0.2}s, transform 0.9s ease ${0.55 + idx * 0.2}s`,
                }}
              />
            ))}
          </div>
        </div>

        {/* Mobile / Small Screens: 2-column grid with centered 5th card */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:hidden max-w-xl mx-auto">
          {videos.map((src, idx) => (
            <div
              key={src}
              className={
                idx === 4
                  ? "sm:col-span-2 sm:max-w-[calc(50%-0.75rem)] sm:mx-auto w-full"
                  : "w-full"
              }
            >
              <VideoCard
                src={src}
                animationStyle={{
                  opacity: sectionInView ? 1 : 0,
                  transform: sectionInView
                    ? "translateY(0) scale(1)"
                    : "translateY(32px) scale(0.97)",
                  transition: `opacity 0.8s ease ${0.35 + idx * 0.12}s, transform 0.8s ease ${0.35 + idx * 0.12}s`,
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Feedback