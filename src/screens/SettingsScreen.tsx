import { ArrowLeft, ArrowRight, Droplets, Info, Shield, SlidersHorizontal, Thermometer, Wind } from 'lucide-react';
import { GlassCard } from '../components/GlassCard';
import { APP_VERSION_NAME } from '../config/constants';
import { STRINGS } from '../config/strings';
import { useWeather } from '../context/WeatherContext';
import { PrecipitationUnit, TemperatureUnit, WindUnit } from '../types/weather';

interface SettingsScreenProps {
  onBack: () => void;
  onPrivacyPolicyClick: () => void;
}

export function SettingsScreen({ onBack, onPrivacyPolicyClick }: SettingsScreenProps) {
  const { uiState, setTemperatureUnit, setWindUnit, setPrecipitationUnit } = useWeather();

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-3 sm:px-6 sm:pt-8">
      <header className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label={STRINGS.cd_back}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/[0.14] bg-white/[0.06] text-white transition-colors hover:bg-white/[0.14] md:hidden"
        >
          <ArrowRight className="h-5 w-5" strokeWidth={2} />
        </button>
        <h1 className="text-[26px] leading-tight font-bold text-white sm:text-[34px]">
          {STRINGS.nav_settings}
        </h1>
      </header>

      <div className="mt-6 flex flex-col gap-5">
        <GlassCard strong as="section" ariaLabel={STRINGS.settings_units}>
          <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
            <SlidersHorizontal className="h-4 w-4 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
            <h2>{STRINGS.settings_units}</h2>
          </div>

          <div className="mt-4 divide-y divide-white/[0.10]">
            {/* Temperature unit */}
            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-[14px] font-medium text-white/85">
                <Thermometer className="h-4 w-4 text-[#FB923C]" strokeWidth={2} aria-hidden="true" />
                <span>{STRINGS.settings_temp_unit}</span>
              </div>
              <SegmentedGroup
                ariaLabel={STRINGS.settings_temp_unit}
                value={uiState.temperatureUnit}
                onChange={setTemperatureUnit}
                options={[
                  { value: TemperatureUnit.CELSIUS, label: 'مئوية °C' },
                  { value: TemperatureUnit.FAHRENHEIT, label: 'فهرنهايت °F' },
                ]}
              />
            </div>

            {/* Wind unit */}
            <div className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-[14px] font-medium text-white/85">
                <Wind className="h-4 w-4 text-[#7CE8B8]" strokeWidth={2} aria-hidden="true" />
                <span>{STRINGS.settings_wind_unit}</span>
              </div>
              <SegmentedGroup
                ariaLabel={STRINGS.settings_wind_unit}
                value={uiState.windUnit}
                onChange={setWindUnit}
                options={[
                  { value: WindUnit.KMH, label: STRINGS.unit_kmh },
                  { value: WindUnit.MS, label: STRINGS.unit_ms },
                  { value: WindUnit.MPH, label: STRINGS.unit_mph },
                  { value: WindUnit.KNOTS, label: STRINGS.unit_knots },
                ]}
              />
            </div>

            {/* Precipitation unit */}
            <div className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5 text-[14px] font-medium text-white/85">
                <Droplets className="h-4 w-4 text-[#5CC8FF]" strokeWidth={2} aria-hidden="true" />
                <span>{STRINGS.settings_precip_unit}</span>
              </div>
              <SegmentedGroup
                ariaLabel={STRINGS.settings_precip_unit}
                value={uiState.precipitationUnit}
                onChange={setPrecipitationUnit}
                options={[
                  { value: PrecipitationUnit.MM, label: STRINGS.unit_mm },
                  { value: PrecipitationUnit.INCH, label: STRINGS.unit_inch },
                ]}
              />
            </div>
          </div>
        </GlassCard>

        <GlassCard as="section" ariaLabel={STRINGS.settings_about}>
          <div className="flex items-center gap-2 text-[14px] font-semibold text-white">
            <Info className="h-4 w-4 text-white/75" strokeWidth={2} aria-hidden="true" />
            <h2>{STRINGS.settings_about}</h2>
          </div>

          <div className="mt-3 divide-y divide-white/[0.10] text-[14px]">
            <div className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-white/72">{STRINGS.settings_version}</span>
              <span dir="ltr" className="font-semibold text-white tabular-nums">
                {APP_VERSION_NAME}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4 py-3.5">
              <span className="text-white/72">{STRINGS.settings_data_source}</span>
              <span dir="ltr" className="font-semibold text-white">
                {STRINGS.settings_data_source_value}
              </span>
            </div>

            <button
              type="button"
              onClick={onPrivacyPolicyClick}
              className="flex min-h-[50px] w-full items-center justify-between gap-4 pt-3.5 text-start transition-colors hover:text-[#FFD26E]"
            >
              <span className="flex items-center gap-2 font-medium text-white">
                <Shield className="h-4 w-4 text-[#F6C453]" strokeWidth={2} aria-hidden="true" />
                <span>{STRINGS.settings_privacy_policy}</span>
              </span>
              <ArrowLeft className="h-4 w-4 shrink-0 text-white/65" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        </GlassCard>
      </div>

      <footer className="mt-10 w-full text-center text-[12px] font-medium text-white/55">
        {STRINGS.copyright}
      </footer>
    </div>
  );
}

function SegmentedGroup<T extends string>({
  ariaLabel,
  value,
  options,
  onChange,
}: {
  ariaLabel: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (next: T) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className="flex flex-wrap items-center rounded-xl border border-white/[0.12] bg-black/28 p-1 sm:flex-nowrap"
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={`min-h-[38px] flex-1 rounded-lg px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors sm:flex-initial ${
              selected
                ? 'bg-[#F6C453] text-[#111622]'
                : 'text-white/72 hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
