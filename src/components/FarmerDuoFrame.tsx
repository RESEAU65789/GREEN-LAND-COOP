import {
  FARMER_FEMALE_IMAGE,
  FARMER_MALE_IMAGE,
  HERO_IMAGE,
} from '../data/greenlandContent';
import { ResilientImage } from './ResilientImage';

interface FarmerDuoFrameProps {
  className?: string;
  compact?: boolean;
}

export function FarmerDuoFrame({ className = '', compact = false }: FarmerDuoFrameProps) {
  return (
    <div
      className={`relative overflow-hidden bg-[#0E3F1E] ${className}`}
    >
      {/* Sweeping African plantation backdrop behind the two farmers */}
      <ResilientImage
        src={HERO_IMAGE}
        alt="Plantation agricole verdoyante en arrière-plan"
        className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover object-center opacity-50 blur-[1px]"
        fallbackTitle="Plantations GREEN HAND COOP CA"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#082312]/85 via-[#0E3F1E]/20 to-transparent"
      />

      {/* Paired side-by-side duo ("collés à deux") with feathered center seam & soft outer integration */}
      <div
        className={`relative grid grid-cols-2 items-stretch ${
          compact ? 'h-56 sm:h-64' : 'h-72 sm:h-80 lg:h-[340px]'
        }`}
      >
        {/* Left: Cultivateur */}
        <div className="relative h-full overflow-hidden">
          <img
            src={FARMER_MALE_IMAGE}
            alt="Cultivateur partenaire de GREEN HAND COOP CA dans les plantations"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[center_10%]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)',
              maskImage:
                'linear-gradient(to right, rgba(0,0,0,0.85) 0%, rgba(0,0,0,1) 14%, rgba(0,0,0,1) 82%, rgba(0,0,0,0) 100%)',
            }}
          />
        </div>

        {/* Right: Cultivatrice (slightly overlapping across center seam for seamless duo pairing) */}
        <div className="relative -ml-5 h-full overflow-hidden sm:-ml-7">
          <img
            src={FARMER_FEMALE_IMAGE}
            alt="Cultivatrice partenaire de GREEN HAND COOP CA inspectant les récoltes"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-[58%_14%]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 88%, rgba(0,0,0,0.85) 100%)',
              maskImage:
                'linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 18%, rgba(0,0,0,1) 88%, rgba(0,0,0,0.85) 100%)',
            }}
          />
        </div>

        {/* Subtle bottom vignette integrating both portraits cleanly into the frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#082312]/85 via-[#082312]/35 to-transparent"
        />
      </div>
    </div>
  );
}
