import { HeroSlideshow } from "./HeroSlideshow";

export interface HeroSlide {
  id: number;
  badge: string;
  titleLine1: string;
  titleLine2: string;
  titleLine3: string;
  buttonText: string;
  buttonHref: string;
  image: string;
  imageAlt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 1,
    badge: "Highlights",
    titleLine1: "Where every",
    titleLine2: "ingredient tells",
    titleLine3: "a story",
    buttonText: "View Our Menus",
    buttonHref: "/menu",
    image:
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "Fresh wood-fired artisan pizza with melted mozzarella and basil",
  },
  {
    id: 2,
    badge: "Wood-Fired Craft",
    titleLine1: "Hand-tossed",
    titleLine2: "crust baked to",
    titleLine3: "perfection",
    buttonText: "Explore Signatures",
    buttonHref: "/menu?category=signature",
    image:
      "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=2069&auto=format&fit=crop",
    imageAlt: "Classic Margherita pizza fresh out of a stone oven",
  },
  {
    id: 3,
    badge: "Hot & Fresh",
    titleLine1: "Crafted with",
    titleLine2: "organic farm",
    titleLine3: "toppings",
    buttonText: "Order Combo Deals",
    buttonHref: "/menu?category=combos",
    image:
      "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?q=80&w=2070&auto=format&fit=crop",
    imageAlt: "Loaded gourmet veggie and pepperoni pizza on a wooden board",
  },
];

export function HeroSection() {
  return (
    <section className="w-full pt-3 pb-12 md:pt-4 md:pb-16">
      {/* Navbar-এর সাথে হুবহু সমান প্রস্থ (max-w-5xl) এবং প্যাডিং (px-4 sm:px-6) */}
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="relative h-[460px] sm:h-[540px] lg:h-[600px] w-full overflow-hidden rounded-[2rem] md:rounded-[2.25rem] bg-card shadow-lg border border-border/60">
          <HeroSlideshow slides={HERO_SLIDES} />
        </div>
      </div>
    </section>
  );
}