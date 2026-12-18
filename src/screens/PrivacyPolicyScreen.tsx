import { ArrowRight } from 'lucide-react';
import { Fragment, useMemo } from 'react';
import { GlassCard } from '../components/GlassCard';
import { STRINGS } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { PRIVACY_POLICY_CONTENT } from '../data/privacyPolicyContent';
import { PrivacyPolicyLanguage } from '../types/weather';

interface PrivacyPolicyScreenProps {
  onBack: () => void;
}

type PolicyBlock =
  | { type: 'major'; text: string }
  | { type: 'minor'; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'bullets'; items: string[] }
  | { type: 'divider' };

function parsePolicyMarkdown(raw: string): PolicyBlock[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const blocks: PolicyBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line === '---') {
      blocks.push({ type: 'divider' });
      i += 1;
    } else if (line.startsWith('### ')) {
      blocks.push({ type: 'minor', text: line.slice(4) });
      i += 1;
    } else if (line.startsWith('## ')) {
      blocks.push({ type: 'major', text: line.slice(3) });
      i += 1;
    } else if (line.startsWith('# ')) {
      blocks.push({ type: 'major', text: line.slice(2) });
      i += 1;
    } else if (line.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith('* ')) {
        items.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push({ type: 'bullets', items });
    } else {
      blocks.push({ type: 'paragraph', text: line });
      i += 1;
    }
  }

  return blocks;
}

function InlineFormatted({ text }: { text: string }) {
  const segments = text.split('**');
  return (
    <>
      {segments.map((segment, index) =>
        index % 2 === 1 ? (
          <strong key={index} className="font-bold text-white">
            {segment}
          </strong>
        ) : (
          <Fragment key={index}>{segment}</Fragment>
        )
      )}
    </>
  );
}

export function PrivacyPolicyScreen({ onBack }: PrivacyPolicyScreenProps) {
  const { uiState, setPrivacyPolicyLanguage } = useWeather();
  const isEnglish = uiState.privacyPolicyLanguage === PrivacyPolicyLanguage.ENGLISH;
  const rawText = isEnglish ? PRIVACY_POLICY_CONTENT.ENGLISH : PRIVACY_POLICY_CONTENT.ARABIC;
  const blocks = useMemo(() => parsePolicyMarkdown(rawText), [rawText]);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label={STRINGS.cd_back}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.16] bg-white/[0.08] text-white transition-colors hover:bg-white/[0.16]"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={2} />
          </button>
          <h1 className="text-[24px] leading-tight font-bold text-white sm:text-[30px]">
            {STRINGS.settings_privacy_policy}
          </h1>
        </div>

        <div
          role="tablist"
          aria-label={STRINGS.settings_privacy_policy}
          className="flex items-center rounded-xl border border-white/[0.14] bg-black/30 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!isEnglish}
            onClick={() => setPrivacyPolicyLanguage(PrivacyPolicyLanguage.ARABIC)}
            className={`min-h-[38px] rounded-lg px-4 text-[13px] font-semibold transition-colors ${
              !isEnglish ? 'bg-[#F6C453] text-[#111622]' : 'text-white/75 hover:text-white'
            }`}
          >
            {STRINGS.lang_toggle_arabic}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isEnglish}
            onClick={() => setPrivacyPolicyLanguage(PrivacyPolicyLanguage.ENGLISH)}
            className={`min-h-[38px] rounded-lg px-4 text-[13px] font-semibold transition-colors ${
              isEnglish ? 'bg-[#F6C453] text-[#111622]' : 'text-white/75 hover:text-white'
            }`}
          >
            {STRINGS.lang_toggle_english}
          </button>
        </div>
      </header>

      <GlassCard strong className="mt-6 p-6 sm:p-8">
        <article dir={isEnglish ? 'ltr' : 'rtl'} className="flex flex-col text-start">
          {blocks.map((block, index) => {
            switch (block.type) {
              case 'major':
                return (
                  <h2
                    key={index}
                    className="mt-4 mb-1.5 text-[17px] leading-[1.5] font-bold text-[#F6C453] first:mt-0"
                  >
                    <InlineFormatted text={block.text} />
                  </h2>
                );
              case 'minor':
                return (
                  <h3
                    key={index}
                    className="mt-3 mb-1 text-[15px] leading-[1.55] font-semibold text-white"
                  >
                    <InlineFormatted text={block.text} />
                  </h3>
                );
              case 'paragraph':
                return (
                  <p key={index} className="mb-2.5 text-[14.5px] leading-[1.8] text-white/82">
                    <InlineFormatted text={block.text} />
                  </p>
                );
              case 'bullets':
                return (
                  <ul key={index} className="mb-3 flex flex-col gap-1.5">
                    {block.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="flex items-start text-[14.5px] leading-[1.75]">
                        <span aria-hidden="true" className="w-5 shrink-0 font-bold text-[#F6C453]">
                          •
                        </span>
                        <span className="flex-1 text-white/82">
                          <InlineFormatted text={item} />
                        </span>
                      </li>
                    ))}
                  </ul>
                );
              case 'divider':
                return <hr key={index} className="my-4 border-t border-white/[0.14]" />;
            }
          })}
        </article>
      </GlassCard>
    </div>
  );
}
