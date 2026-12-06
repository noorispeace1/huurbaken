"use client";

import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight, Home, Map } from 'lucide-react';

const blogPosts = [
  {
    id: 1,
    title: "Selling a Rented Apartment Building in Berlin: What Owners Should Know",
    excerpt: "Understand how Germany's § 566 BGB protects existing tenants when you sell a rented building directly to Huurbaken.",
    image: "https://images.unsplash.com/photo-1560969184-10fe8719e047?q=80&w=800&auto=format&fit=crop",
    category: "Home",
    date: "November 15, 2026",
    readTime: "5 min read",
    icon: Home
  },
  {
    id: 2,
    title: "Munich & Bavaria Multi-Family Valuation Guide for Landlords",
    excerpt: "Learn how rental yield, building condition, and energy class shape direct off-market offers in Munich.",
    image: "https://images.unsplash.com/photo-1595867818082-083862f3d630?q=80&w=800&auto=format&fit=crop",
    category: "Market",
    date: "November 12, 2026",
    readTime: "7 min read",
    icon: Map
  },
  {
    id: 3,
    title: "Why Direct Sale Beats Broker Listings for Tenanted Houses",
    excerpt: "Avoid disruptive tenant viewings and 3–7% brokerage fees by submitting your details directly to an acquisition buyer.",
    image: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?q=80&w=800&auto=format&fit=crop",
    category: "Home",
    date: "November 08, 2026",
    readTime: "4 min read",
    icon: Home
  },
  {
    id: 4,
    title: "Hamburg & Northern Germany Residential Investment Insights",
    excerpt: "Explore strong long-term rental demand across Eppendorf, Altona, and central Hamburg neighborhoods.",
    image: "https://images.unsplash.com/photo-1559563362-c667ba5f5480?q=80&w=800&auto=format&fit=crop",
    category: "Market",
    date: "November 05, 2026",
    readTime: "6 min read",
    icon: Map
  },
  {
    id: 5,
    title: "German Notary Closing Checklist for Property Owners",
    excerpt: "From Grundbuchauszug to rental schedules, prepare the key documents for a smooth 4-week notary transfer.",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?q=80&w=800&auto=format&fit=crop",
    category: "Home",
    date: "November 01, 2026",
    readTime: "8 min read",
    icon: Home
  },
  {
    id: 6,
    title: "Frankfurt & Rhine-Main: Mixed-Use Building Acquisition Trends",
    excerpt: "How landlords with combined residential and ground-floor retail buildings achieve fast liquidity.",
    image: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?q=80&w=800&auto=format&fit=crop",
    category: "Market",
    date: "October 28, 2026",
    readTime: "5 min read",
    icon: Map
  }
];

export const exportedBlogPosts = blogPosts;

export default function BlogPage() {
  return (
    <div className="min-h-screen w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-20">
      {/* Hero Section (Contained inside 1200px frame, 3-color palette) */}
      <section className="relative bg-[#0B1A18] rounded-[32px] py-16 sm:py-24 px-6 sm:px-10 overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-[420px] h-[420px] bg-[#009282] opacity-15 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="relative z-10 max-w-3xl mx-auto text-center">
          <h1 className="text-3xl sm:text-5xl font-black text-white mb-5 tracking-tight">
            Huurbaken <span className="text-[#009282]">Insights & Guides</span>
          </h1>
          <p className="text-base sm:text-lg text-gray-300 max-w-2xl mx-auto font-medium">
            Practical guides for German property owners selling rented houses and residential apartment buildings.
          </p>
        </div>
      </section>

      {/* Main Blog Grid Section */}
      <section className="mt-10 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => {
            const CategoryIcon = post.icon;
            
            return (
              <div 
                key={post.id} 
                className={`bg-white rounded-[2rem] overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col group border border-[#E5E7EB] animate-in slide-in-from-bottom-12 fade-in fill-mode-both`}
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Image Wrapper */}
                <div className="relative h-60 overflow-hidden cursor-pointer">
                  <img 
                    src={post.image} 
                    alt={post.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-in-out"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                  
                  {/* Category Badge */}
                  <div className="absolute top-4 left-4">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider backdrop-blur-md shadow-sm border border-white/20 ${
                      post.category === 'Home' 
                        ? 'bg-[#009282]/90 text-white' 
                        : 'bg-orange-500/90 text-white'
                    }`}>
                      <CategoryIcon className="w-3.5 h-3.5" />
                      {post.category}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 sm:p-8 flex flex-col flex-grow">
                  <div className="flex items-center gap-4 text-xs font-semibold text-[#6B7280] mb-4">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-[#009282]" />
                      {post.date}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[#009282]" />
                      {post.readTime}
                    </div>
                  </div>

                  <Link href={`/blog/${post.id}`}>
                    <h3 className="text-xl sm:text-2xl font-bold text-[#1C1C1E] mb-3 leading-snug group-hover:text-[#009282] transition-colors cursor-pointer">
                      {post.title}
                    </h3>
                  </Link>
                  
                  <p className="text-[#4B5563] text-sm mb-6 flex-grow leading-relaxed">
                    {post.excerpt}
                  </p>

                  <Link 
                    href={`/blog/${post.id}`}
                    className="inline-flex items-center gap-2 text-[#009282] font-black text-sm hover:text-[#007A6C] transition-colors group/btn mt-auto w-fit"
                  >
                    Read Full Article
                    <div className="bg-[#E0F5F3] p-1.5 rounded-full group-hover/btn:bg-[#009282] group-hover/btn:text-white transition-colors">
                      <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Load More Button */}
        <div className="mt-16 text-center animate-in fade-in duration-1000 delay-1000 fill-mode-both">
          <button className="bg-white border-2 border-[#009282] text-[#009282] hover:bg-[#009282] hover:text-white px-8 py-3.5 rounded-full font-bold transition-all shadow-sm hover:shadow-lg hover:-translate-y-1">
            Load More Articles
          </button>
        </div>
      </section>
    </div>
  );
}
