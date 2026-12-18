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
  const language = uiState.privacyPolicyLanguage;
  const isEnglish = language === PrivacyPolicyLanguage.ENGLISH;

  const rawText = isEnglish ? PRIVACY_POLICY_CONTENT.ENGLISH : PRIVACY_POLICY_CONTENT.ARABIC;
  const blocks = useMemo(() => parsePolicyMarkdown(rawText), [rawText]);

  return (
    <div className="min-h-dvh w-full bg-[#0A3B93]">
      <div className="mx-auto flex w-full max-w-3xl flex-col px-4 pt-3 pb-12 sm:px-6">
        <header className="flex w-full items-center gap-1">
          <button
            type="button"
            onClick={onBack}
            aria-label={STRINGS.cd_back}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors duration-150 hover:bg-white/[0.14]"
          >
            <ArrowRight className="h-5 w-5" strokeWidth={2} />
          </button>
          <h1 className="text-[22px] font-semibold leading-[29px] text-white">
            {STRINGS.settings_privacy_policy}
          </h1>
        </header>

        <div
          role="tablist"
          aria-label={STRINGS.settings_privacy_policy}
          className="mt-4 flex h-11 w-full rounded-full bg-white/[0.13] p-1"
        >
          <LanguageToggleOption
            label={STRINGS.lang_toggle_arabic}
            selected={!isEnglish}
            onClick={() => setPrivacyPolicyLanguage(PrivacyPolicyLanguage.ARABIC)}
          />
          <LanguageToggleOption
            label={STRINGS.lang_toggle_english}
            selected={isEnglish}
            onClick={() => setPrivacyPolicyLanguage(PrivacyPolicyLanguage.ENGLISH)}
          />
        </div>

        <div className="mt-4">
          <GlassCard>
            <article dir={isEnglish ? 'ltr' : 'rtl'} className="flex flex-col text-start">
              {blocks.map((block, index) => {
                switch (block.type) {
                  case 'major':
                    return (
                      <h2
                        key={index}
                        className="mt-2 mb-1 text-[16px] font-semibold leading-[24px] text-[#FFC857]"
                      >
                        <InlineFormatted text={block.text} />
                      </h2>
                    );
                  case 'minor':
                    return (
                      <h3
                        key={index}
                        className="mt-1.5 mb-1 text-[14px] font-semibold leading-[22px] text-white"
                      >
                        <InlineFormatted text={block.text} />
                      </h3>
                    );
                  case 'paragraph':
                    return (
                      <p key={index} className="mb-1.5 text-[14px] leading-[23px] text-white/80">
                        <InlineFormatted text={block.text} />
                      </p>
                    );
                  case 'bullets':
                    return (
                      <ul key={index} className="mb-2 flex flex-col gap-1">
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start text-[14px] leading-[22px]">
                            <span
                              aria-hidden="true"
                              className="w-5 shrink-0 font-bold text-[#FFC857]"
                            >
                              •
                            </span>
                            <span className="flex-1 text-white/80">
                              <InlineFormatted text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    );
                  case 'divider':
                    return <hr key={index} className="my-3 border-t border-white/[0.20]" />;
                }
              })}
            </article>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

function LanguageToggleOption({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`flex flex-1 items-center justify-center rounded-full text-[14px] font-semibold transition-colors duration-150 ${
        selected ? 'bg-[#FFC857] text-[#1B1035]' : 'bg-transparent text-white/78 hover:text-white'
      }`}
    >
      {label}
    </button>
  );
}
