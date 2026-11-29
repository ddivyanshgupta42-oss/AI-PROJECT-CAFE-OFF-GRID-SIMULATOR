import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ApplianceItem,
  BatteryTypeId,
  CAFE_PRESETS,
  CafePresetId,
  CITY_LOOKUP_DICTIONARY,
  getStateProfileByCode,
  PanelTierId,
} from './data/solarAtlasData';
import { runSolarSimulation } from './utils/solarEngine';
import { triggerStandaloneHtmlDownload } from './utils/standaloneHtmlExporter';
import { TopBar } from './components/TopBar';
import { HeroSection } from './components/HeroSection';
import { LookupStatus, SolarResourceSection } from './components/SolarResourceSection';
import { EnergyAuditSection } from './components/EnergyAuditSection';
import { SystemConfigSection } from './components/SystemConfigSection';
import { InvestorReportDashboard } from './components/InvestorReportDashboard';

export default function App() {
  // Section 2: Location, Indian State, Roof Coordinates & Solar Resource
  const [stateCode, setStateCode] = useState<string>('DL');
  const [cityName, setCityName] = useState<string>('Delhi');
  const [latitude, setLatitude] = useState<number>(28.6139);
  const [longitude, setLongitude] = useState<number>(77.209);
  const [peakSunHours, setPeakSunHours] = useState<number>(4.5);
  const [gridTariffInr, setGridTariffInr] = useState<number>(8.5);
  const [lookupStatus, setLookupStatus] = useState<LookupStatus>('idle');
  const [lookupMessage, setLookupMessage] = useState<string>('');

  // Section 3: Energy Audit & Café Presets
  const [activePreset, setActivePreset] = useState<CafePresetId>('boutique');
  const [appliances, setAppliances] = useState<ApplianceItem[]>(() =>
    CAFE_PRESETS.boutique.appliances.map((item) => ({ ...item }))
  );

  // Section 4: Hardware Comparison Board & Offset Target
  const [panelTierId, setPanelTierId] = useState<PanelTierId>('standard_430');
  const [batteryTypeId, setBatteryTypeId] = useState<BatteryTypeId>('lifepo4');
  const [offsetTargetPct, setOffsetTargetPct] = useState<number>(50);

  // Subtle export confirmation toast
  const [exportNotice, setExportNotice] = useState<string>('');

  const selectedState = useMemo(() => getStateProfileByCode(stateCode), [stateCode]);

  // Real-time deterministic solar, battery, CO2 & 10-year cash flow calculation engine
  const simulationResult = useMemo(
    () =>
      runSolarSimulation({
        appliances,
        peakSunHours,
        gridTariffInr,
        panelTierId,
        batteryTypeId,
        offsetTargetPct,
      }),
    [appliances, peakSunHours, gridTariffInr, panelTierId, batteryTypeId, offsetTargetPct]
  );

  const handleStartSimulation = () => {
    const target = document.getElementById('location-environment');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectState = (newStateCode: string) => {
    const profile = getStateProfileByCode(newStateCode);
    setStateCode(profile.code);
    setCityName(profile.defaultCity);
    setLatitude(profile.latitude);
    setLongitude(profile.longitude);
    setPeakSunHours(profile.peakSunHours);
    setLookupStatus('matched');
    setLookupMessage(
      `Loaded ${profile.name} reference coordinates (${profile.latitude.toFixed(4)}° N, ${profile.longitude.toFixed(4)}° E) · ${profile.peakSunHours} PSH.`
    );
  };

  const handleFetchSolarData = () => {
    const normalized = cityName.trim().toLowerCase();
    setLookupStatus('loading');
    setLookupMessage('Fetching regional solar irradiance profile...');

    // 1-second simulated solar API lookup
    window.setTimeout(() => {
      const directCity = CITY_LOOKUP_DICTIONARY[normalized];
      if (directCity) {
        const matchedState = getStateProfileByCode(directCity.stateCode);
        setStateCode(matchedState.code);
        setCityName(directCity.city);
        setLatitude(directCity.latitude);
        setLongitude(directCity.longitude);
        setPeakSunHours(directCity.peakSunHours);
        setLookupStatus('matched');
        setLookupMessage(
          `Solar data resolved for ${directCity.city}, ${matchedState.name} · ${directCity.peakSunHours} PSH · ${directCity.latitude.toFixed(4)}° N, ${directCity.longitude.toFixed(4)}° E.`
        );
        return;
      }

      const partialKey = Object.keys(CITY_LOOKUP_DICTIONARY).find(
        (key) => normalized.length >= 3 && (key.includes(normalized) || normalized.includes(key))
      );
      if (partialKey) {
        const matched = CITY_LOOKUP_DICTIONARY[partialKey];
        const matchedState = getStateProfileByCode(matched.stateCode);
        setStateCode(matchedState.code);
        setCityName(matched.city);
        setLatitude(matched.latitude);
        setLongitude(matched.longitude);
        setPeakSunHours(matched.peakSunHours);
        setLookupStatus('matched');
        setLookupMessage(
          `Solar data resolved for ${matched.city}, ${matchedState.name} · ${matched.peakSunHours} PSH.`
        );
        return;
      }

      setLookupStatus('fallback');
      setLookupMessage(
        `No automated match for "${cityName.trim() || 'empty city'}" — retaining manual PSH (${peakSunHours.toFixed(1)}) and roof coordinates.`
      );
    }, 1000);
  };

  const handleSelectPreset = (presetId: Exclude<CafePresetId, 'custom'>) => {
    setActivePreset(presetId);
    setAppliances(CAFE_PRESETS[presetId].appliances.map((item) => ({ ...item })));
  };

  const handleUpdateAppliance = (id: string, patch: Partial<ApplianceItem>) => {
    setActivePreset('custom');
    setAppliances((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleAddAppliance = (newItem: Omit<ApplianceItem, 'id'>) => {
    setActivePreset('custom');
    setAppliances((prev) => [
      ...prev,
      {
        ...newItem,
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      },
    ]);
  };

  const handleRemoveAppliance = (id: string) => {
    setActivePreset('custom');
    setAppliances((prev) => prev.filter((item) => item.id !== id));
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const handleDownloadHtml = () => {
    triggerStandaloneHtmlDownload({
      stateCode,
      cityName,
      latitude,
      longitude,
      peakSunHours,
      gridTariffInr,
      panelTierId,
      batteryTypeId,
      offsetTargetPct,
      appliances,
    });
    setExportNotice('Standalone single-file HTML simulator downloaded.');
    window.setTimeout(() => setExportNotice(''), 3200);
  };

  const heroSiteLabel = `${cityName.trim() || selectedState.defaultCity}, ${selectedState.name}`;

  return (
    <div className="min-h-screen bg-[#F7F5EF] text-[#1A1A1A]">
      <TopBar onPrintPdf={handlePrintPdf} onDownloadHtml={handleDownloadHtml} />

      <main>
        {/* Section 1: 100vh Cinematic Architectural Hero Header */}
        <HeroSection
          totalDailyLoadKwh={simulationResult.totalDailyLoadKwh}
          requiredPvKwp={simulationResult.requiredPvKwp}
          annualSavingsInr={simulationResult.annualSavingsInr}
          cityLabel={heroSiteLabel}
          onStartSimulation={handleStartSimulation}
        />

        {/* Section 2: Location & Environment (Warm Ivory) */}
        <SolarResourceSection
          selectedState={selectedState}
          cityName={cityName}
          latitude={latitude}
          longitude={longitude}
          peakSunHours={peakSunHours}
          gridTariffInr={gridTariffInr}
          lookupStatus={lookupStatus}
          lookupMessage={lookupMessage}
          onSelectState={handleSelectState}
          onCityNameChange={setCityName}
          onFetchSolarData={handleFetchSolarData}
          onLatitudeChange={setLatitude}
          onLongitudeChange={setLongitude}
          onPeakSunHoursChange={setPeakSunHours}
          onGridTariffChange={setGridTariffInr}
        />

        {/* Section 3: The Energy Audit — Equipment Cards (Crisp Light Stone) */}
        <EnergyAuditSection
          appliances={appliances}
          activePreset={activePreset}
          totalDailyLoadKwh={simulationResult.totalDailyLoadKwh}
          criticalDailyLoadKwh={simulationResult.criticalDailyLoadKwh}
          onSelectPreset={handleSelectPreset}
          onUpdateAppliance={handleUpdateAppliance}
          onAddAppliance={handleAddAppliance}
          onRemoveAppliance={handleRemoveAppliance}
        />

        {/* Section 4: The Hardware Comparison Board (Warm Ivory) */}
        <SystemConfigSection
          panelTierId={panelTierId}
          batteryTypeId={batteryTypeId}
          offsetTargetPct={offsetTargetPct}
          dailySolarGenKwh={simulationResult.dailySolarGenKwh}
          dailyResidualGridKwh={simulationResult.dailyResidualGridKwh}
          onPanelTierChange={setPanelTierId}
          onBatteryTypeChange={setBatteryTypeId}
          onOffsetTargetChange={setOffsetTargetPct}
        />

        {/* Section 5: The Investor Dashboard & 10-Year Model (Crisp Light Stone) */}
        <InvestorReportDashboard
          selectedState={selectedState}
          cityName={cityName}
          latitude={latitude}
          longitude={longitude}
          peakSunHours={peakSunHours}
          gridTariffInr={gridTariffInr}
          panelTierId={panelTierId}
          batteryTypeId={batteryTypeId}
          appliances={appliances}
          result={simulationResult}
        />
      </main>

      {/* Quiet Architectural Footer */}
      <footer className="no-print border-t border-[#A7B9A5]/40 bg-[#F7F5EF] py-8 text-xs text-[#64748B]">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <span className="font-semibold text-[#1A1A1A]">
            AE-1 | The Off-Grid Café Simulator
          </span>
          <span>
            Solar irradiance references linked to{' '}
            <a
              href="https://globalsolaratlas.info/map"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#234638] underline decoration-[#A7B9A5] underline-offset-2 hover:decoration-[#234638]"
            >
              Global Solar Atlas (Solargis / World Bank Group)
            </a>
          </span>
        </div>
      </footer>

      {/* Non-intrusive Export Confirmation Toast */}
      {exportNotice && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed right-6 bottom-6 z-50 inline-flex items-center gap-2 rounded-lg border border-[#234638] bg-[#234638] px-4 py-2.5 text-xs font-semibold text-[#FFFFFF] shadow-lg"
        >
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{exportNotice}</span>
        </div>
      )}
    </div>
  );
}
