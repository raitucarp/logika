import { PiCheckCircleBold, PiXCircleBold } from "react-icons/pi";
import type { ReflexiveEncodingConfiguration } from "@/data/schema/reflections-lab";
import { MathTex } from "@/components/MathTex";
import { RichMathText } from "@/components/RichMathText";
import { crossReadTex, sameFamily, type OrderPair } from "./reflexive-encoding-math";
import { ReflexiveEncodingColumn } from "./ReflexiveEncodingColumn";
import { LAB_BADGES } from "./lab-looks";
import { lab } from "./lab.styles";
import { reflexive as otherReflexive } from "./ReflectionsLabs.styles";
import { REFLEXIVE_ENCODING_CARD } from "./ReflexiveEncodingCard-parts";

interface EqualityBannerProps {
  readonly configuration: ReflexiveEncodingConfiguration;
  readonly kuratowskiCodes: string[];
  readonly swappedCodes: string[];
}

/** Whether the two codes are equal sets. */
export function EqualityBanner({ configuration, kuratowskiCodes, swappedCodes }: EqualityBannerProps) {
  const isEqual = sameFamily(kuratowskiCodes, swappedCodes);
  const verdictTex = `R ${isEqual ? "=" : "\\neq"} S`;
  const equalityIcon = isEqual ? (
    <PiCheckCircleBold {...REFLEXIVE_ENCODING_CARD.equalIcon} />
  ) : (
    <PiXCircleBold className={lab.resultIcon()} />
  );
  const equalityBanner = isEqual ? configuration.equalBanner : configuration.differentBanner;
  return (
    <div className={lab.resultBanner({ isEqual })}>
      <div {...REFLEXIVE_ENCODING_CARD.equalityRow}>
        {equalityIcon}
        <span {...REFLEXIVE_ENCODING_CARD.equalityText}>
          <RichMathText text={equalityBanner} />
        </span>
      </div>
      <span className={LAB_BADGES.selection}>
        <MathTex tex={verdictTex} />
      </span>
    </div>
  );
}

interface CodeColumnsProps {
  readonly configuration: ReflexiveEncodingConfiguration;
  readonly pairs: OrderPair[];
}

/** The same pair coded in two ways. */
export function CodeColumns({ configuration, pairs }: CodeColumnsProps) {
  const crossRead = {
    prefix: configuration.crossReadPrefix,
    verdict: configuration.crossReadVerdict,
    tex: crossReadTex,
  };
  return (
    <div className={otherReflexive.columns()}>
      <ReflexiveEncodingColumn
        {...REFLEXIVE_ENCODING_CARD.kuratowskiColumn}
        title={configuration.kuratowskiTitle}
        ruleTex={configuration.kuratowskiRuleTex}
        decodeHint={configuration.kuratowskiDecodeHint}
        pairs={pairs}
        crossRead={crossRead}
      />
      <ReflexiveEncodingColumn
        {...REFLEXIVE_ENCODING_CARD.swappedColumn}
        title={configuration.swappedTitle}
        ruleTex={configuration.swappedRuleTex}
        decodeHint={configuration.swappedDecodeHint}
        pairs={pairs}
      />
    </div>
  );
}
