"use client";

import React, { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type Language = "nl" | "en";

const translations = {
  en: {
    nav: {
      home: "Home",
      properties: "Property",
      services: "How It Works",
      blog: "Insights",
      dashboard: "Dashboard",
      sellCta: "Sell Property",
      signIn: "Sign In",
      getStarted: "Submit Property",
      myProperties: "My Properties",
      myBookings: "My Inquiries",
      profile: "My Profile",
      settings: "Settings",
      signOut: "Sign Out",
    },
    banner: {
      badge: "German Direct Property Acquisition",
      headline: "We Buy Rented Homes & Buildings Directly",
      subhead:
        "Huurbaken acquires tenanted houses and residential apartment buildings directly from owners across Germany — fast valuation, zero brokerage fees, and smooth handover.",
      ctaPrimary: "Submit Your Property Details",
      ctaSecondary: "Browse Properties",
      locationPlaceholder: "City in Germany (e.g. Berlin, Munich)",
      typePlaceholder: "Property Type",
      minPrice: "Min Rent (€)",
      maxPrice: "Max Rent (€)",
      search: "Search",
    },
    leadForm: {
      eyebrow: "Direct Owner Acquisition",
      title: "Sell Your Rented House or Building to Huurbaken",
      subtitle:
        "Leave your property and contact details below. Our German acquisition team will review your information and contact you within 24 hours with a no-obligation offer.",
      benefits: [
        "Direct purchase — no real estate agent commissions",
        "All existing tenant leases remain respected",
        "Discreet valuation & fast notary closing in Germany",
        "We buy single rented homes & multi-unit buildings",
      ],
      ownerName: "Your Full Name",
      ownerNamePlaceholder: "e.g. Lukas Weber",
      email: "Email Address",
      emailPlaceholder: "owner@example.de",
      phone: "Phone Number",
      phonePlaceholder: "+49 170 1234567",
      propertyType: "Property Type",
      types: {
        rented_house: "Rented House",
        apartment_building: "Apartment Building",
        multi_family: "Multi-Family Residence",
        mixed_use: "Mixed-Use Building",
      },
      location: "City / Street in Germany",
      locationPlaceholder: "e.g. Kreuzberg, Berlin",
      unitsCount: "Number of Rented Units",
      monthlyRental: "Current Monthly Rent (€)",
      askingPrice: "Expected Price (€, optional)",
      notes: "Additional Property Details",
      notesPlaceholder: "Building year, lease status, condition, or preferred contact time...",
      submit: "Request Direct Offer",
      submitting: "Submitting Details...",
      successTitle: "Thank you! Your details have been received.",
      successMessage:
        "Our Huurbaken acquisition specialist will contact you shortly to discuss your property.",
      submitAnother: "Submit Another Property",
    },
    home: {
      featuredEyebrow: "Recent Acquisitions",
      featuredTitle: "Featured Acquired Properties",
      featuredSubtitle:
        "Explore rented residential houses and apartment buildings across Germany managed and acquired directly by Huurbaken.",
      exploreAll: "Explore All Properties",
      noProperties: "No properties available yet",
      noPropertiesSub: "Submit your rented property details above or check back soon.",
      viewDetails: "View Details",
      beds: "Units/Beds",
      baths: "Baths",
      sqft: "sqft",
    },
    sections: {
      statsEyebrow: "Why Choose Huurbaken",
      statsTitle: "Trusted Across Germany",
      statsSubtitle:
        "A dedicated German acquisition partner helping landlords sell tenanted houses and apartment buildings quickly, discreetly, and fairly.",
      stats: [
        { name: "Acquired Units", value: "1,450+" },
        { name: "Satisfied Owners", value: "320+" },
        { name: "German Cities", value: "18+" },
        { name: "Valuation Turnaround", value: "48h" },
      ],
      citiesEyebrow: "Core Acquisition Markets",
      citiesTitle: "Where We Buy in Germany",
      citiesSubtitle:
        "We actively purchase rented homes and residential buildings in major German metropolitan regions.",
      viewPortfolio: "View Portfolio",
      exploreCity: "Explore Market",
      ownersEyebrow: "For Property Owners",
      ownersTitle: "Why Landlords Sell Directly to Huurbaken",
      ownersSubtitle:
        "Skip lengthy viewings, agent fees, and financing uncertainty. We buy directly with committed capital.",
      steps: [
        {
          title: "1. Submit Your Details",
          desc: "Share your property address, unit count, and rental income in under 2 minutes.",
        },
        {
          title: "2. Personal Contact & Valuation",
          desc: "Our acquisition team contacts you within 24 hours to review documents and prepare a fair offer.",
        },
        {
          title: "3. Notary Closing & Payout",
          desc: "Sign directly at a German notary with zero commission and transparent handover.",
        },
      ],
      reviewsEyebrow: "Owner Testimonials",
      reviewsTitle: "Trusted by Landlords",
      reviewsSubtitle:
        "Read how German and Dutch property owners sold their tenanted homes and apartment blocks to Huurbaken.",
    },
    portal: {
      catTitle: "Sell Rented Houses, Multi-Family Homes & Apartment Buildings",
      catSubtitle: "To your direct sale in just a few steps — simple, discreet, and without broker fees.",
      cats: [
        {
          title: "Rented Houses",
          desc: "Sell your tenanted single-family house directly — existing tenant contracts stay protected.",
          cta: "Submit rented house",
          href: "/#sell-property",
        },
        {
          title: "Apartment Buildings",
          desc: "Sell multi-unit residential properties in Berlin, Munich, Hamburg & across Germany.",
          cta: "Submit apartment building",
          href: "/#sell-property",
        },
        {
          title: "Portfolio & Mixed-Use",
          desc: "Explore verified German residential blocks or discuss tailored portfolio acquisitions.",
          cta: "View portfolio now",
          href: "/properties",
        },
      ],
      startTitle: "Get started now and sell directly or explore our German portfolio",
      startSubtitle: "Whether you want to sell a rented property or browse available homes — start in minutes.",
      startCards: [
        {
          title: "List or sell a rented property",
          desc: "Reach Huurbaken's German acquisition team directly with zero real estate agent fees:",
          bullets: [
            "Free initial valuation within 48 hours",
            "Direct contact with our acquisition specialists",
            "Your existing tenants remain protected",
          ],
          cta: "Create Offer",
          href: "/#sell-property",
        },
        {
          title: "Explore & book verified properties",
          desc: "Create a viewing request or submit your housing preferences in Germany:",
          bullets: [
            "Browse verified German residential listings",
            "Instant appointment confirmation via email",
            "Direct owner & admin support",
          ],
          cta: "Explore Listings",
          href: "/properties",
        },
      ],
      benefitTitle: "More certainty in selling and renting out",
      benefitSubtitle: "Our direct process makes selling rented buildings faster, cleaner, and more transparent.",
      benefits: [
        {
          title: "For Landlords",
          desc: "Sell privately — fair German market valuation, confidential review, zero commission.",
        },
        {
          title: "Huurbaken Direct+",
          desc: "Dedicated German & Dutch specialists handling every document cleanly.",
        },
        {
          title: "Verified Closing",
          desc: "Guaranteed liquidity and notary closing on your preferred handover date.",
        },
      ],
      aboutTitle: "Huurbaken is Germany's direct buyer for tenanted houses and residential buildings.",
      aboutBullets: [
        "Maximum discretion: No public portals, open-house viewings, or tenant unrest.",
        "Wide scope: From single rented houses to 50+ unit multi-family residential blocks.",
        "Zero brokerage fees: 100% commission-free direct purchase starting at €0 seller fee.",
        "Portfolio solutions: Tailored acquisition agreements for private owners and family trusts.",
        "Bilingual Dutch & English support with German notary coordination across all 16 federal states.",
      ],
      trustTopTitle: "TOP SERVICE",
      trustTopSub: "GERMAN ACQUISITION 2026",
      trustSealTitle: "100% VERIFIED BUYER",
      trustSealSub: "No Commission • Direct Capital",
      guidesTitle: "Guides and services for owners & renting",
      guidesSubtitle: "Answers to key questions about selling tenanted buildings, valuation, and closing.",
      allGuides: "All guides",
      guideCols: [
        {
          heading: "Selling a rented house",
          items: [
            { label: "Selling with sitting tenants in Germany", href: "/blog/1" },
            { label: "How Huurbaken calculates offer value", href: "/blog/2" },
            { label: "Documents needed for direct sale", href: "/services" },
            { label: "Avoiding broker fees in 2026", href: "/blog/3" },
            { label: "Submit your property details", href: "/#sell-property" },
          ],
        },
        {
          heading: "Valuation & notary process",
          items: [
            { label: "48-hour acquisition appraisal", href: "/services" },
            { label: "German notary closing timeline", href: "/blog/1" },
            { label: "Lease protection (Kauf bricht nicht Miete)", href: "/blog/2" },
            { label: "Tax-aware multi-unit handovers", href: "/blog/3" },
            { label: "Request a direct offer", href: "/#sell-property" },
          ],
        },
        {
          heading: "For owners & tenants",
          items: [
            { label: "Add a property to Owner Portal", href: "/dashboard/owner/property/add" },
            { label: "Book a viewing appointment", href: "/properties" },
            { label: "Manage bookings in Dashboard", href: "/dashboard" },
            { label: "Explore German cities", href: "/properties" },
          ],
        },
      ],
      promoTitle: "Manage your sale or viewings faster — with the Huurbaken Owner Portal!",
      promoDesc:
        "Submit rented property details directly, receive instant confirmation emails, track acquisition offers in real time, and manage appointments effortlessly from anywhere.",
      promoBtnPrimary: "Submit Property",
      promoBtnSecondary: "Open Dashboard",
      dirCol1: "Rented Houses",
      dirCol2: "Federal States",
      dirCol3: "Apartment Buildings",
      dirCol4: "Huurbaken Portal",
    },
    footer: {
      description:
        "Huurbaken is a German real estate acquisition company buying rented houses and apartment buildings directly from owners — fast, discreet, and commission-free.",
      newsletterPlaceholder: "Enter your email for market updates",
      colCompany: "Huurbaken",
      colSellers: "For Owners",
      colMarkets: "German Markets",
      colLegal: "Legal",
      rights: "All rights reserved.",
    },
  },
  nl: {
    nav: {
      home: "Home",
      properties: "Woningen",
      services: "Hoe het werkt",
      blog: "Inzichten",
      dashboard: "Dashboard",
      sellCta: "Pand aanbieden",
      signIn: "Inloggen",
      getStarted: "Gegevens insturen",
      myProperties: "Mijn panden",
      myBookings: "Mijn aanvragen",
      profile: "Mijn profiel",
      settings: "Instellingen",
      signOut: "Uitloggen",
    },
    banner: {
      badge: "Directe Duitse Vastgoedopkoop",
      headline: "Wij kopen verhuurde huizen en panden direct",
      subhead:
        "Huurbaken koopt verhuurde woningen en appartementencomplexen rechtstreeks van eigenaren in Duitsland — snelle waardebepaling, zonder makelaarskosten.",
      ctaPrimary: "Laat uw gegevens achter",
      ctaSecondary: "Bekijk portefeuille",
      locationPlaceholder: "Stad in Duitsland (bijv. Berlijn, München)",
      typePlaceholder: "Type pand",
      minPrice: "Min. huur (€)",
      maxPrice: "Max. huur (€)",
      search: "Zoeken",
    },
    leadForm: {
      eyebrow: "Directe Overname voor Eigenaren",
      title: "Verkoop uw verhuurde huis of gebouw aan Huurbaken",
      subtitle:
        "Laat hieronder uw pand- en contactgegevens achter. Ons Duitse acquisitieteam neemt binnen 24 uur contact met u op met een vrijblijvend bod.",
      benefits: [
        "Directe aankoop — geen makelaarscourtage",
        "Alle bestaande huurcontracten blijven gerespecteerd",
        "Discrete taxatie & snelle notariële afhandeling in Duitsland",
        "Wij kopen zowel verhuurde woningen als meergezinspanden",
      ],
      ownerName: "Uw volledige naam",
      ownerNamePlaceholder: "bijv. Lukas Weber",
      email: "E-mailadres",
      emailPlaceholder: "eigenaar@voorbeeld.de",
      phone: "Telefoonnummer",
      phonePlaceholder: "+49 170 1234567",
      propertyType: "Type vastgoed",
      types: {
        rented_house: "Verhuurd huis",
        apartment_building: "Appartementencomplex",
        multi_family: "Meergezinswoning",
        mixed_use: "Woon-/winkelpand",
      },
      location: "Stad / Straat in Duitsland",
      locationPlaceholder: "bijv. Kreuzberg, Berlijn",
      unitsCount: "Aantal verhuurde eenheden",
      monthlyRental: "Huidige maandhuur (€)",
      askingPrice: "Richtprijs (€, optioneel)",
      notes: "Aanvullende informatie",
      notesPlaceholder: "Bouwjaar, huursituatie, staat van onderhoud of gewenst belmoment...",
      submit: "Direct bod aanvragen",
      submitting: "Gegevens verzenden...",
      successTitle: "Bedankt! Uw gegevens zijn ontvangen.",
      successMessage:
        "Een acquisitiespecialist van Huurbaken neemt spoedig contact met u op om uw pand te bespreken.",
      submitAnother: "Nog een pand aanbieden",
    },
    home: {
      featuredEyebrow: "Recente Overnames",
      featuredTitle: "Uitgelichte Aangekochte Panden",
      featuredSubtitle:
        "Ontdek verhuurde woningen en appartementencomplexen in Duitsland die direct door Huurbaken van eigenaren zijn aangekocht.",
      exploreAll: "Volledige portefeuille bekijken",
      noProperties: "Nog geen panden beschikbaar",
      noPropertiesSub: "Laat hierboven uw pandgegevens achter of kom later terug.",
      viewDetails: "Details bekijken",
      beds: "Eenheden",
      baths: "Badk.",
      sqft: "sqft",
    },
    sections: {
      statsEyebrow: "Waarom Huurbaken",
      statsTitle: "Vertrouwd in heel Duitsland",
      statsSubtitle:
        "Een betrokken Duitse vastgoedkoper die verhuurders helpt om verhuurde huizen en gebouwen snel, discreet en tegen een eerlijke prijs te verkopen.",
      stats: [
        { name: "Aangekochte eenheden", value: "1.450+" },
        { name: "Tevreden eigenaren", value: "320+" },
        { name: "Duitse steden", value: "18+" },
        { name: "Snelle waardebepaling", value: "48u" },
      ],
      citiesEyebrow: "Kernmarkten in Duitsland",
      citiesTitle: "Waar wij inkopen in Duitsland",
      citiesSubtitle:
        "Wij kopen actief verhuurde huizen en woongebouwen aan in de belangrijkste Duitse stedelijke regio's.",
      viewPortfolio: "Bekijk portefeuille",
      exploreCity: "Bekijk regio",
      ownersEyebrow: "Voor Vastgoedeigenaren",
      ownersTitle: "Waarom verhuurders direct aan Huurbaken verkopen",
      ownersSubtitle:
        "Geen eindeloze bezichtigingen, makelaarskosten of financieringsonzekerheid. Wij kopen direct met eigen kapitaal.",
      steps: [
        {
          title: "1. Deel uw gegevens",
          desc: "Vul binnen 2 minuten het adres, aantal eenheden en huuropbrengst in.",
        },
        {
          title: "2. Persoonlijk contact & bod",
          desc: "Ons acquisitieteam neemt binnen 24 uur contact op en doet een transparant voorstel.",
        },
        {
          title: "3. Notaris & overdracht",
          desc: "Directe notariële afhandeling in Duitsland zonder courtage of verborgen kosten.",
        },
      ],
      reviewsEyebrow: "Ervaringen van Eigenaren",
      reviewsTitle: "Vertrouwd door Verhuurders",
      reviewsSubtitle:
        "Lees hoe Duitse en Nederlandse eigenaren hun verhuurde huizen en complexen aan Huurbaken hebben verkocht.",
    },
    portal: {
      catTitle: "Verhuurde Woningen, Meergezinswoningen & Appartementencomplexen",
      catSubtitle: "In enkele stappen naar een directe verkoop — eenvoudig, discreet en zonder makelaarskosten.",
      cats: [
        {
          title: "Verhuurde Woningen",
          desc: "Verkoop uw verhuurde eengezinswoning direct — bestaande huurcontracten blijven beschermd.",
          cta: "Woning aanbieden",
          href: "/#sell-property",
        },
        {
          title: "Appartementencomplexen",
          desc: "Verkoop meergezinswoningen en woonblokken in Berlijn, München, Hamburg en heel Duitsland.",
          cta: "Complex aanbieden",
          href: "/#sell-property",
        },
        {
          title: "Portefeuille & Gemengd",
          desc: "Bekijk geverifieerd Duits vastgoed of bespreek directe portefeuille-overname.",
          cta: "Bekijk portefeuille",
          href: "/properties",
        },
      ],
      startTitle: "Begin direct en verkoop zonder makelaar of bekijk ons aanbod",
      startSubtitle: "Of u nu een verhuurd pand verkoopt of woningen bekijkt — start gratis binnen enkele minuten.",
      startCards: [
        {
          title: "Bied een verhuurd pand aan",
          desc: "Bereik rechtstreeks het Duitse acquisitieteam van Huurbaken zonder makelaarscourtage:",
          bullets: [
            "Gratis eerste waardebepaling binnen 48 uur",
            "Direct contact met onze Duitse inkopers",
            "Bestaande huurders behouden alle rechten",
          ],
          cta: "Aanbod aanmaken",
          href: "/#sell-property",
        },
        {
          title: "Bekijk & boek geverifieerd vastgoed",
          desc: "Plan eenvoudig een bezichtiging of geef uw woonwensen in Duitsland door:",
          bullets: [
            "Bekijk geverifieerde Duitse huurwoningen",
            "Directe afspraakbevestiging per e-mail",
            "Persoonlijke ondersteuning voor huurders & eigenaren",
          ],
          cta: "Bekijk aanbod",
          href: "/properties",
        },
      ],
      benefitTitle: "Meer zekerheid bij verkoop en verhuur",
      benefitSubtitle: "Onze directe aanpak maakt verkoop en beheer in Duitsland sneller en transparanter.",
      benefits: [
        {
          title: "Voor Eigenaren",
          desc: "Verkoop discreet — eerlijke Duitse marktwaardering en nul commissie.",
        },
        {
          title: "Huurbaken Direct+",
          desc: "Ervaren Nederlands- en Duitssprekende specialisten begeleiden elk dossier.",
        },
        {
          title: "Zekere Overdracht",
          desc: "Vlotte notariële afhandeling en gegarandeerde uitbetaling op de afgesproken datum.",
        },
      ],
      aboutTitle: "Huurbaken is dé directe koper in Duitsland voor verhuurde huizen en woongebouwen.",
      aboutBullets: [
        "Maximale discretie: geen openbare advertenties, bezichtigingen of onrust bij huurders.",
        "Breed aankoopprofiel: van losse verhuurde huizen tot woonblokken met 50+ eenheden.",
        "Nul makelaarskosten: 100% directe aankoop met €0 verkoopcommissie.",
        "Maatwerk voor portefeuilles: flexibele overdrachten voor particulieren en familiefondsen.",
        "Tweetalige ondersteuning (NL/EN) met Duitse notariële begeleiding in alle 16 deelstaten.",
      ],
      trustTopTitle: "TOP SERVICE",
      trustTopSub: "DUITSE ACQUISITIE 2026",
      trustSealTitle: "100% GEVERIFIEERDE KOPER",
      trustSealSub: "Geen Makelaar • Direct Kapitaal",
      guidesTitle: "Gidsen en diensten voor eigenaren & verhuur",
      guidesSubtitle: "Antwoorden op belangrijke vragen over verkoop in verhuurde staat en waardebepaling.",
      allGuides: "Alle gidsen",
      guideCols: [
        {
          heading: "Verhuurd huis verkopen",
          items: [
            { label: "Verkopen met zittende huurders in Duitsland", href: "/blog/1" },
            { label: "Hoe Huurbaken de biedprijs berekent", href: "/blog/2" },
            { label: "Benodigde documenten voor directe verkoop", href: "/services" },
            { label: "Makelaarskosten besparen in 2026", href: "/blog/3" },
            { label: "Gegevens van uw pand indienen", href: "/#sell-property" },
          ],
        },
        {
          heading: "Taxatie & notarisproces",
          items: [
            { label: "Waardebepaling binnen 48 uur", href: "/services" },
            { label: "Duitse notariële doorlooptijd", href: "/blog/1" },
            { label: "Huurbescherming (Kauf bricht nicht Miete)", href: "/blog/2" },
            { label: "Overdracht van meergezinswoningen", href: "/blog/3" },
            { label: "Direct een bod aanvragen", href: "/#sell-property" },
          ],
        },
        {
          heading: "Voor eigenaren & huurders",
          items: [
            { label: "Pand toevoegen in Eigenaarsportaal", href: "/dashboard/owner/property/add" },
            { label: "Bezichtiging of afspraak plannen", href: "/properties" },
            { label: "Afspraken beheren in Dashboard", href: "/dashboard" },
            { label: "Ontdek Duitse steden", href: "/properties" },
          ],
        },
      ],
      promoTitle: "Beheer uw verkoop of afspraken sneller — met het Huurbaken Portaal!",
      promoDesc:
        "Dien verhuurde pandgegevens direct in, ontvang onmiddellijk bevestigingsmails en volg biedingen en afspraken moeiteloos online.",
      promoBtnPrimary: "Pand Indienen",
      promoBtnSecondary: "Open Dashboard",
      dirCol1: "Verhuurde Woningen",
      dirCol2: "Duitse Deelstaten",
      dirCol3: "Wooncomplexen",
      dirCol4: "Huurbaken Portaal",
    },
    footer: {
      description:
        "Huurbaken is een Duits vastgoedbedrijf dat verhuurde huizen en appartementencomplexen rechtstreeks van eigenaren koopt — snel, discreet en zonder makelaarskosten.",
      newsletterPlaceholder: "Uw e-mailadres voor marktupdates",
      colCompany: "Huurbaken",
      colSellers: "Voor Eigenaren",
      colMarkets: "Duitse Regio's",
      colLegal: "Juridisch",
      rights: "Alle rechten voorbehouden.",
    },
  },
};

export type Translations = typeof translations.en;

interface LanguageContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: Translations;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: translations.en,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("huurbaken-lang");
      if (saved === "nl" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem("huurbaken-lang", next);
      document.documentElement.lang = next;
    } catch {
      // ignore
    }
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "nl" : "en");
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
