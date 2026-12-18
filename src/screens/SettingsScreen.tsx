import { ArrowLeft, ArrowRight } from 'lucide-react';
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
            {STRINGS.nav_settings}
          </h1>
        </header>

        <div className="mt-4 flex flex-col gap-4">
          <GlassCard>
            <h2 className="text-[16px] font-semibold text-white/78">
              {STRINGS.settings_temp_unit}
            </h2>
            <div role="radiogroup" aria-label={STRINGS.settings_temp_unit} className="mt-2 flex flex-col">
              <OptionRow
                label={STRINGS.unit_celsius}
                selected={uiState.temperatureUnit === TemperatureUnit.CELSIUS}
                onClick={() => setTemperatureUnit(TemperatureUnit.CELSIUS)}
              />
              <OptionRow
                label={STRINGS.unit_fahrenheit}
                selected={uiState.temperatureUnit === TemperatureUnit.FAHRENHEIT}
                onClick={() => setTemperatureUnit(TemperatureUnit.FAHRENHEIT)}
              />
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-[16px] font-semibold text-white/78">
              {STRINGS.settings_wind_unit}
            </h2>
            <div role="radiogroup" aria-label={STRINGS.settings_wind_unit} className="mt-2 flex flex-col">
              <OptionRow
                label={STRINGS.unit_kmh}
                selected={uiState.windUnit === WindUnit.KMH}
                onClick={() => setWindUnit(WindUnit.KMH)}
              />
              <OptionRow
                label={STRINGS.unit_ms}
                selected={uiState.windUnit === WindUnit.MS}
                onClick={() => setWindUnit(WindUnit.MS)}
              />
              <OptionRow
                label={STRINGS.unit_mph}
                selected={uiState.windUnit === WindUnit.MPH}
                onClick={() => setWindUnit(WindUnit.MPH)}
              />
              <OptionRow
                label={STRINGS.unit_knots}
                selected={uiState.windUnit === WindUnit.KNOTS}
                onClick={() => setWindUnit(WindUnit.KNOTS)}
              />
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-[16px] font-semibold text-white/78">
              {STRINGS.settings_precip_unit}
            </h2>
            <div
              role="radiogroup"
              aria-label={STRINGS.settings_precip_unit}
              className="mt-2 flex flex-col"
            >
              <OptionRow
                label={STRINGS.unit_mm}
                selected={uiState.precipitationUnit === PrecipitationUnit.MM}
                onClick={() => setPrecipitationUnit(PrecipitationUnit.MM)}
              />
              <OptionRow
                label={STRINGS.unit_inch}
                selected={uiState.precipitationUnit === PrecipitationUnit.INCH}
                onClick={() => setPrecipitationUnit(PrecipitationUnit.INCH)}
              />
            </div>
          </GlassCard>

          <GlassCard>
            <h2 className="text-[16px] font-semibold text-white/78">{STRINGS.settings_about}</h2>
            <div className="mt-3 flex flex-col gap-2">
              <InfoRow label={STRINGS.settings_version} value={APP_VERSION_NAME} />
              <InfoRow
                label={STRINGS.settings_data_source}
                value={STRINGS.settings_data_source_value}
                ltrValue
              />
              <button
                type="button"
                onClick={onPrivacyPolicyClick}
                className="mt-1 flex w-full items-center justify-between rounded-xl px-1 py-2 text-start transition-colors hover:bg-white/[0.10]"
              >
                <span className="text-[14px] font-medium text-[#FFC857]">
                  {STRINGS.settings_privacy_policy}
                </span>
                <ArrowLeft className="h-[18px] w-[18px] text-white/55" aria-hidden="true" />
              </button>
            </div>
          </GlassCard>

          <footer className="mt-4 w-full text-center text-[11px] font-medium text-white/60">
            {STRINGS.copyright}
          </footer>
        </div>
      </div>
    </div>
  );
}

function OptionRow({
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
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-start transition-colors hover:bg-white/[0.10]"
    >
      <span
        aria-hidden="true"
        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
          selected ? 'border-[#FFC857]' : 'border-white/55'
        }`}
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-[#FFC857]" />}
      </span>
      <span className="text-[16px] text-white">{label}</span>
    </button>
  );
}

function InfoRow({
  label,
  value,
  ltrValue = false,
}: {
  label: string;
  value: string;
  ltrValue?: boolean;
}) {
  return (
    <div className="flex w-full items-center justify-between gap-3 text-[14px]">
      <span className="text-white/78">{label}</span>
      <span dir={ltrValue ? 'ltr' : undefined} className="text-white tabular-nums">
        {value}
      </span>
    </div>
  );
}
