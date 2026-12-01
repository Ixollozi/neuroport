"use client";

import { Hero } from "@/components/home/Hero";
import { EffectsStack } from "@/components/home/EffectsStack";
import {
  BentoBlock,
  DevicesBlock,
  ParentsBenefitsBlock,
  PlacesBlock,
  RehabBlock,
  RestoreBlock,
  ReviewsBlock,
  StatsBlock,
} from "@/components/home/HomeSections";

export function HomePage() {
  return (
    <div className="np-home">
      <Hero />
      <RehabBlock />
      <BentoBlock />
      <EffectsStack />
      <RestoreBlock />
      <ParentsBenefitsBlock />
      <div className="np-slope">
        <DevicesBlock />
        <ReviewsBlock />
      </div>
      <StatsBlock />
      <PlacesBlock />
    </div>
  );
}
