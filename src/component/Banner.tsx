"use client"; 
import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import gsap from 'gsap'; // Corrected Import
import { MapPin, Home, Euro, Search, ChevronDown, ChevronLeft, ChevronRight, ArrowDownRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

const Banner = () => {
    const router = useRouter();
    const { t } = useLanguage();
    const [location, setLocation] = useState('');
    const [propertyType, setPropertyType] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    const [currentSlide, setCurrentSlide] = useState(0);

    const bannerRef = useRef(null);
    const bgRef = useRef(null);
    const headlineRef = useRef(null);
    const subheadRef = useRef(null);
    const searchRef = useRef(null);

    const slideImages = [
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?q=80&w=2070&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=2075&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?q=80&w=2070&auto=format&fit=crop"
    ];

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % slideImages.length);
        }, 3000);
        return () => clearInterval(timer);
    }, []);

    const nextSlide = () => {
        setCurrentSlide((prev) => (prev + 1) % slideImages.length);
    };

    const prevSlide = () => {
        setCurrentSlide((prev) => (prev - 1 + slideImages.length) % slideImages.length);
    };

    useEffect(() => {
        // gsap.context helps prevent animation bugs in React 18+ Strict Mode
        let ctx = gsap.context(() => {
            const tl = gsap.timeline();

            tl.fromTo(bgRef.current,
                { scale: 1.15, filter: 'blur(10px)' },
                { scale: 1, filter: 'blur(0px)', duration: 1.5, ease: "power2.out" }
            )
            .fromTo(headlineRef.current,
                { y: 50, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
                "-=0.8"
            )
            .fromTo(subheadRef.current,
                { y: 30, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
                "-=0.4" 
            )
            .fromTo(searchRef.current,
                { y: 40, opacity: 0, scale: 0.95 },
                { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.2)" },
                "-=0.3"
            );
        }, bannerRef);

        // Cleanup function
        return () => ctx.revert(); 
    }, []);

    return (
        <section className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div ref={bannerRef} className="relative w-full min-h-[540px] sm:min-h-[600px] py-12 sm:py-16 md:py-0 flex items-center justify-center overflow-hidden rounded-[32px] shadow-xl border border-black/5 dark:border-white/10">
                
                {/* Background Image Slider */}
                <div ref={bgRef} className="absolute inset-0 w-full h-full scale-105">
                    {slideImages.map((img, index) => (
                        <div 
                            key={index}
                            className={`absolute inset-0 w-full h-full bg-cover bg-center bg-no-repeat transition-opacity duration-1000 ease-in-out ${index === currentSlide ? 'opacity-100' : 'opacity-0'}`}
                            style={{ backgroundImage: `url('${img}')` }}
                        ></div>
                    ))}
                </div>

            {/* Primary Dark Overlay */}
            <div className="absolute inset-0 bg-[#0B1A18]/65 backdrop-blur-[2px]"></div>

            {/* Slider Navigation Arrows */}
            <button 
                onClick={prevSlide}
                aria-label="Previous slide"
                className="hidden sm:flex absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-black/30 hover:bg-[#009282] text-white backdrop-blur-sm transition-all shadow-lg border border-white/10 hover:border-transparent group"
            >
                <ChevronLeft className="w-6 h-6 md:w-8 md:h-8 group-hover:-translate-x-1 transition-transform" />
            </button>
            <button 
                onClick={nextSlide}
                aria-label="Next slide"
                className="hidden sm:flex absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 p-2 md:p-3 rounded-full bg-black/30 hover:bg-[#009282] text-white backdrop-blur-sm transition-all shadow-lg border border-white/10 hover:border-transparent group"
            >
                <ChevronRight className="w-6 h-6 md:w-8 md:h-8 group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Main Content */}
            <div className="relative z-10 w-full max-w-4xl px-4 md:px-10 flex flex-col items-center text-center mt-2 sm:mt-4">
                <span className="inline-block px-4 py-1.5 mb-4 bg-white/15 text-white text-[11px] sm:text-xs font-bold uppercase tracking-widest rounded-full backdrop-blur-md border border-white/25">
                    {t.banner.badge}
                </span>

                {/* Headline */}
                <h1 ref={headlineRef} className="text-3xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 sm:mb-5 tracking-tight drop-shadow-lg font-serif max-w-4xl leading-tight">
                    {t.banner.headline}
                </h1>
                
                {/* Subheadline */}
                <p ref={subheadRef} className="text-base sm:text-lg md:text-xl text-gray-200 mb-6 sm:mb-8 max-w-3xl drop-shadow-md">
                    {t.banner.subhead}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-4 mb-10">
                    <a
                        href="#sell-property"
                        className="px-7 py-3.5 rounded-2xl bg-[#009282] hover:bg-[#007A6C] text-white font-bold text-sm md:text-base shadow-lg shadow-[#009282]/30 transition-all inline-flex items-center gap-2"
                    >
                        {t.banner.ctaPrimary}
                        <ArrowDownRight className="w-4 h-4" />
                    </a>
                    <button
                        type="button"
                        onClick={() => router.push('/properties')}
                        className="px-7 py-3.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/25 backdrop-blur-md font-bold text-sm md:text-base transition-all"
                    >
                        {t.banner.ctaSecondary}
                    </button>
                </div>

                {/* Glassmorphism Search Bar */}
                <div 
                    ref={searchRef}
                    className="w-full bg-white/10 backdrop-blur-md border border-white/20 p-4 md:p-5 rounded-3xl shadow-2xl flex flex-col md:flex-row items-center gap-3 md:gap-4"
                >
                    {/* Location Input */}
                    <div className="flex w-full md:w-1/4 items-center bg-white rounded-2xl px-4 py-3.5 transition-all focus-within:ring-2 focus-within:ring-[#009282] focus-within:border-transparent">
                        <MapPin className="text-[#009282] w-5 h-5 mr-3" />
                        <input 
                            type="text" 
                            placeholder={t.banner.locationPlaceholder} 
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400 font-medium text-sm md:text-base" 
                        />
                    </div>

                    {/* Property Type Dropdown */}
                    <div className="flex w-full md:w-1/4 items-center bg-white rounded-2xl px-4 py-3.5 relative transition-all focus-within:ring-2 focus-within:ring-[#009282] focus-within:border-transparent">
                        <Home className="text-[#009282] w-5 h-5 mr-3" />
                        <select 
                            value={propertyType}
                            onChange={(e) => setPropertyType(e.target.value)}
                            className="w-full bg-transparent outline-none text-gray-800 cursor-pointer appearance-none font-medium text-sm md:text-base pr-8"
                        >
                            <option value="">{t.banner.typePlaceholder}</option>
                            <option value="apartment">Apartment Building</option>
                            <option value="house">Rented House</option>
                            <option value="commercial">Mixed-Use / Commercial</option>
                            <option value="studio">Studio Block</option>
                        </select>
                        <ChevronDown className="absolute right-4 text-gray-400 w-4 h-4 pointer-events-none" />
                    </div>

                    {/* Min Price */}
                    <div className="flex w-full md:w-[15%] items-center bg-white rounded-2xl px-4 py-3.5 transition-all focus-within:ring-2 focus-within:ring-[#009282] focus-within:border-transparent">
                        <Euro className="text-[#009282] w-5 h-5 mr-1" />
                        <input 
                            type="number" 
                            placeholder={t.banner.minPrice} 
                            value={minPrice}
                            onChange={(e) => setMinPrice(e.target.value)}
                            className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400 font-medium text-sm md:text-base" 
                        />
                    </div>

                    {/* Max Price */}
                    <div className="flex w-full md:w-[15%] items-center bg-white rounded-2xl px-4 py-3.5 transition-all focus-within:ring-2 focus-within:ring-[#009282] focus-within:border-transparent">
                        <Euro className="text-[#009282] w-5 h-5 mr-1" />
                        <input 
                            type="number" 
                            placeholder={t.banner.maxPrice} 
                            value={maxPrice}
                            onChange={(e) => setMaxPrice(e.target.value)}
                            className="w-full bg-transparent outline-none text-gray-800 placeholder-gray-400 font-medium text-sm md:text-base" 
                        />
                    </div>

                    {/* Search Button */}
                    <button 
                        onClick={() => {
                            const params = new URLSearchParams();
                            if (location) params.set('location', location);
                            if (propertyType) params.set('propertyType', propertyType);
                            if (minPrice) params.set('minPrice', minPrice);
                            if (maxPrice) params.set('maxPrice', maxPrice);
                            router.push(`/properties?${params.toString()}`);
                        }}
                        className="w-full md:w-auto flex-1 bg-[#009282] hover:bg-[#007A6C] text-white rounded-2xl px-6 py-3.5 flex items-center justify-center font-bold transition-all shadow-md active:scale-[0.98] text-sm md:text-base cursor-pointer"
                    >
                        <Search className="w-5 h-5 mr-2" />
                        {t.banner.search}
                    </button>
                </div>
            </div>
        </div>
        </section>
    );
};

export default Banner;