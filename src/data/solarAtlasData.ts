export interface StateSolarProfile {
  code: string;
  name: string;
  defaultCity: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  ghiKwhM2Day: number;
  dniKwhM2Day: number;
  pvoutKwhKwpYr: number;
  optimalTiltDeg: number;
  avgTempC: number;
  typicalTariffInr: number;
}

export interface CityLookupEntry {
  city: string;
  stateCode: string;
  latitude: number;
  longitude: number;
  peakSunHours: number;
  ghiKwhM2Day: number;
  dniKwhM2Day: number;
  pvoutKwhKwpYr: number;
  optimalTiltDeg: number;
}

export interface ApplianceItem {
  id: string;
  name: string;
  ratedKw: number;
  quantity: number;
  dailyHours: number;
  dutyCyclePct: number;
  isCritical: boolean;
  enabled: boolean;
}

export type CafePresetId = 'kiosk' | 'boutique' | 'roastery' | 'custom';
export type PanelTierId = 'standard_430' | 'perc_550';
export type BatteryTypeId = 'none' | 'lead_acid' | 'lifepo4';

export interface PanelTier {
  id: PanelTierId;
  tierName: string;
  label: string;
  shortLabel: string;
  wattage: number;
  costPerKwpInr: number;
  areaPerPanelSqFt: number;
  efficiencyNote: string;
}

export interface BatteryTier {
  id: BatteryTypeId;
  tierName: string;
  label: string;
  shortLabel: string;
  dod: number;
  lifespanLabel: string;
  lifespanYears: number;
  costPerKwhInr: number;
  replacementsIn10Years: number;
  replacementYears: number[];
  summaryNote: string;
}

export const PANEL_TIERS: Record<PanelTierId, PanelTier> = {
  standard_430: {
    id: 'standard_430',
    tierName: 'Standard Tier',
    label: '430W Standard Mono',
    shortLabel: '430W Standard Mono',
    wattage: 430,
    costPerKwpInr: 20000,
    areaPerPanelSqFt: 21.5,
    efficiencyNote: 'Larger footprint, highly cost-effective.',
  },
  perc_550: {
    id: 'perc_550',
    tierName: 'Premium Tier',
    label: '550W High-Efficiency PERC',
    shortLabel: '550W High-Efficiency PERC',
    wattage: 550,
    costPerKwpInr: 25000,
    areaPerPanelSqFt: 27.8,
    efficiencyNote: 'Space-saving, maximum yield per square meter.',
  },
};

export const BATTERY_TIERS: Record<BatteryTypeId, BatteryTier> = {
  none: {
    id: 'none',
    tierName: 'Grid-Tied Only',
    label: 'No Battery',
    shortLabel: 'No Battery (Grid-Tied)',
    dod: 0,
    lifespanLabel: '0-year life',
    lifespanYears: 0,
    costPerKwhInr: 0,
    replacementsIn10Years: 0,
    replacementYears: [],
    summaryNote: 'Shuts down during grid outages. Maximizes ROI.',
  },
  lead_acid: {
    id: 'lead_acid',
    tierName: 'Value Backup (Lead-Acid)',
    label: 'Tubular Lead-Acid',
    shortLabel: 'Tubular Lead-Acid',
    dod: 0.5,
    lifespanLabel: '4–5 year lifespan',
    lifespanYears: 5,
    costPerKwhInr: 8000,
    replacementsIn10Years: 1,
    replacementYears: [6],
    summaryNote: 'Cheap upfront, requires replacement in Year 6.',
  },
  lifepo4: {
    id: 'lifepo4',
    tierName: 'Premium Backup (LiFePO4)',
    label: 'Lithium Iron Phosphate',
    shortLabel: 'LiFePO4 Lithium',
    dod: 0.9,
    lifespanLabel: '10+ year lifespan',
    lifespanYears: 10,
    costPerKwhInr: 22000,
    replacementsIn10Years: 0,
    replacementYears: [],
    summaryNote: 'High upfront cost, zero maintenance, lasts a decade.',
  },
};

/**
 * Curated Indian States & Union Territories dataset grounded in
 * Global Solar Atlas (Solargis / World Bank Group) regional irradiance baselines.
 */
export const INDIAN_STATE_PROFILES: StateSolarProfile[] = [
  {
    code: 'DL',
    name: 'Delhi NCR',
    defaultCity: 'Delhi',
    latitude: 28.6139,
    longitude: 77.209,
    peakSunHours: 4.5,
    ghiKwhM2Day: 5.18,
    dniKwhM2Day: 4.21,
    pvoutKwhKwpYr: 1515,
    optimalTiltDeg: 27,
    avgTempC: 25.1,
    typicalTariffInr: 8.5,
  },
  {
    code: 'MH',
    name: 'Maharashtra',
    defaultCity: 'Mumbai',
    latitude: 19.076,
    longitude: 72.8777,
    peakSunHours: 5.0,
    ghiKwhM2Day: 5.42,
    dniKwhM2Day: 4.46,
    pvoutKwhKwpYr: 1580,
    optimalTiltDeg: 19,
    avgTempC: 27.4,
    typicalTariffInr: 11.2,
  },
  {
    code: 'KA',
    name: 'Karnataka',
    defaultCity: 'Bangalore',
    latitude: 12.9716,
    longitude: 77.5946,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.64,
    dniKwhM2Day: 4.78,
    pvoutKwhKwpYr: 1645,
    optimalTiltDeg: 14,
    avgTempC: 23.8,
    typicalTariffInr: 9.4,
  },
  {
    code: 'RJ',
    name: 'Rajasthan',
    defaultCity: 'Jaipur',
    latitude: 26.9124,
    longitude: 75.7873,
    peakSunHours: 5.8,
    ghiKwhM2Day: 5.86,
    dniKwhM2Day: 5.24,
    pvoutKwhKwpYr: 1710,
    optimalTiltDeg: 26,
    avgTempC: 25.6,
    typicalTariffInr: 9.1,
  },
  {
    code: 'GJ',
    name: 'Gujarat',
    defaultCity: 'Ahmedabad',
    latitude: 23.0225,
    longitude: 72.5714,
    peakSunHours: 5.7,
    ghiKwhM2Day: 5.81,
    dniKwhM2Day: 5.15,
    pvoutKwhKwpYr: 1695,
    optimalTiltDeg: 23,
    avgTempC: 27.2,
    typicalTariffInr: 8.8,
  },
  {
    code: 'TN',
    name: 'Tamil Nadu',
    defaultCity: 'Chennai',
    latitude: 13.0827,
    longitude: 80.2707,
    peakSunHours: 5.3,
    ghiKwhM2Day: 5.56,
    dniKwhM2Day: 4.42,
    pvoutKwhKwpYr: 1605,
    optimalTiltDeg: 14,
    avgTempC: 28.6,
    typicalTariffInr: 9.8,
  },
  {
    code: 'TS',
    name: 'Telangana',
    defaultCity: 'Hyderabad',
    latitude: 17.385,
    longitude: 78.4867,
    peakSunHours: 5.4,
    ghiKwhM2Day: 5.62,
    dniKwhM2Day: 4.72,
    pvoutKwhKwpYr: 1635,
    optimalTiltDeg: 18,
    avgTempC: 26.5,
    typicalTariffInr: 9.5,
  },
  {
    code: 'GA',
    name: 'Goa',
    defaultCity: 'Panaji',
    latitude: 15.4909,
    longitude: 73.8278,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.68,
    dniKwhM2Day: 4.82,
    pvoutKwhKwpYr: 1640,
    optimalTiltDeg: 16,
    avgTempC: 27.1,
    typicalTariffInr: 7.4,
  },
  {
    code: 'KL',
    name: 'Kerala',
    defaultCity: 'Kochi',
    latitude: 9.9312,
    longitude: 76.2673,
    peakSunHours: 5.1,
    ghiKwhM2Day: 5.44,
    dniKwhM2Day: 4.28,
    pvoutKwhKwpYr: 1565,
    optimalTiltDeg: 11,
    avgTempC: 27.3,
    typicalTariffInr: 9.2,
  },
  {
    code: 'WB',
    name: 'West Bengal',
    defaultCity: 'Kolkata',
    latitude: 22.5726,
    longitude: 88.3639,
    peakSunHours: 4.4,
    ghiKwhM2Day: 4.84,
    dniKwhM2Day: 3.74,
    pvoutKwhKwpYr: 1425,
    optimalTiltDeg: 22,
    avgTempC: 26.8,
    typicalTariffInr: 9.6,
  },
  {
    code: 'UP',
    name: 'Uttar Pradesh',
    defaultCity: 'Lucknow',
    latitude: 26.8467,
    longitude: 80.9462,
    peakSunHours: 4.7,
    ghiKwhM2Day: 5.12,
    dniKwhM2Day: 4.18,
    pvoutKwhKwpYr: 1505,
    optimalTiltDeg: 26,
    avgTempC: 25.4,
    typicalTariffInr: 8.9,
  },
  {
    code: 'HR',
    name: 'Haryana',
    defaultCity: 'Gurugram',
    latitude: 28.4595,
    longitude: 77.0266,
    peakSunHours: 4.8,
    ghiKwhM2Day: 5.26,
    dniKwhM2Day: 4.35,
    pvoutKwhKwpYr: 1545,
    optimalTiltDeg: 27,
    avgTempC: 24.9,
    typicalTariffInr: 8.6,
  },
  {
    code: 'PB',
    name: 'Punjab',
    defaultCity: 'Chandigarh',
    latitude: 30.7333,
    longitude: 76.7794,
    peakSunHours: 4.9,
    ghiKwhM2Day: 5.24,
    dniKwhM2Day: 4.49,
    pvoutKwhKwpYr: 1560,
    optimalTiltDeg: 29,
    avgTempC: 23.6,
    typicalTariffInr: 8.4,
  },
  {
    code: 'MP',
    name: 'Madhya Pradesh',
    defaultCity: 'Indore',
    latitude: 22.7196,
    longitude: 75.8577,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.69,
    dniKwhM2Day: 4.96,
    pvoutKwhKwpYr: 1655,
    optimalTiltDeg: 23,
    avgTempC: 25.2,
    typicalTariffInr: 8.9,
  },
  {
    code: 'AP',
    name: 'Andhra Pradesh',
    defaultCity: 'Visakhapatnam',
    latitude: 17.6868,
    longitude: 83.2185,
    peakSunHours: 5.3,
    ghiKwhM2Day: 5.52,
    dniKwhM2Day: 4.55,
    pvoutKwhKwpYr: 1610,
    optimalTiltDeg: 18,
    avgTempC: 27.9,
    typicalTariffInr: 9.3,
  },
  {
    code: 'HP',
    name: 'Himachal Pradesh',
    defaultCity: 'Shimla',
    latitude: 31.1048,
    longitude: 77.1734,
    peakSunHours: 5.1,
    ghiKwhM2Day: 5.31,
    dniKwhM2Day: 5.12,
    pvoutKwhKwpYr: 1680,
    optimalTiltDeg: 30,
    avgTempC: 14.5,
    typicalTariffInr: 6.8,
  },
  {
    code: 'UK',
    name: 'Uttarakhand',
    defaultCity: 'Dehradun',
    latitude: 30.3165,
    longitude: 78.0322,
    peakSunHours: 4.9,
    ghiKwhM2Day: 5.18,
    dniKwhM2Day: 4.66,
    pvoutKwhKwpYr: 1585,
    optimalTiltDeg: 29,
    avgTempC: 21.4,
    typicalTariffInr: 7.6,
  },
  {
    code: 'OR',
    name: 'Odisha',
    defaultCity: 'Bhubaneswar',
    latitude: 20.2961,
    longitude: 85.8245,
    peakSunHours: 4.8,
    ghiKwhM2Day: 5.16,
    dniKwhM2Day: 4.02,
    pvoutKwhKwpYr: 1495,
    optimalTiltDeg: 20,
    avgTempC: 27.2,
    typicalTariffInr: 7.9,
  },
  {
    code: 'AS',
    name: 'Assam',
    defaultCity: 'Guwahati',
    latitude: 26.1445,
    longitude: 91.7362,
    peakSunHours: 4.2,
    ghiKwhM2Day: 4.58,
    dniKwhM2Day: 3.45,
    pvoutKwhKwpYr: 1365,
    optimalTiltDeg: 25,
    avgTempC: 24.4,
    typicalTariffInr: 8.7,
  },
  {
    code: 'CH',
    name: 'Chandigarh UT',
    defaultCity: 'Chandigarh',
    latitude: 30.7333,
    longitude: 76.7794,
    peakSunHours: 4.9,
    ghiKwhM2Day: 5.24,
    dniKwhM2Day: 4.49,
    pvoutKwhKwpYr: 1560,
    optimalTiltDeg: 29,
    avgTempC: 23.6,
    typicalTariffInr: 7.2,
  },
];

export const CITY_LOOKUP_DICTIONARY: Record<string, CityLookupEntry> = {
  delhi: {
    city: 'Delhi',
    stateCode: 'DL',
    latitude: 28.6139,
    longitude: 77.209,
    peakSunHours: 4.5,
    ghiKwhM2Day: 5.18,
    dniKwhM2Day: 4.21,
    pvoutKwhKwpYr: 1515,
    optimalTiltDeg: 27,
  },
  'new delhi': {
    city: 'New Delhi',
    stateCode: 'DL',
    latitude: 28.6139,
    longitude: 77.209,
    peakSunHours: 4.5,
    ghiKwhM2Day: 5.18,
    dniKwhM2Day: 4.21,
    pvoutKwhKwpYr: 1515,
    optimalTiltDeg: 27,
  },
  mumbai: {
    city: 'Mumbai',
    stateCode: 'MH',
    latitude: 19.076,
    longitude: 72.8777,
    peakSunHours: 5.0,
    ghiKwhM2Day: 5.42,
    dniKwhM2Day: 4.46,
    pvoutKwhKwpYr: 1580,
    optimalTiltDeg: 19,
  },
  pune: {
    city: 'Pune',
    stateCode: 'MH',
    latitude: 18.5204,
    longitude: 73.8567,
    peakSunHours: 5.4,
    ghiKwhM2Day: 5.65,
    dniKwhM2Day: 4.88,
    pvoutKwhKwpYr: 1650,
    optimalTiltDeg: 19,
  },
  bangalore: {
    city: 'Bangalore',
    stateCode: 'KA',
    latitude: 12.9716,
    longitude: 77.5946,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.64,
    dniKwhM2Day: 4.78,
    pvoutKwhKwpYr: 1645,
    optimalTiltDeg: 14,
  },
  bengaluru: {
    city: 'Bengaluru',
    stateCode: 'KA',
    latitude: 12.9716,
    longitude: 77.5946,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.64,
    dniKwhM2Day: 4.78,
    pvoutKwhKwpYr: 1645,
    optimalTiltDeg: 14,
  },
  jaipur: {
    city: 'Jaipur',
    stateCode: 'RJ',
    latitude: 26.9124,
    longitude: 75.7873,
    peakSunHours: 5.8,
    ghiKwhM2Day: 5.86,
    dniKwhM2Day: 5.24,
    pvoutKwhKwpYr: 1710,
    optimalTiltDeg: 26,
  },
  udaipur: {
    city: 'Udaipur',
    stateCode: 'RJ',
    latitude: 24.5854,
    longitude: 73.7125,
    peakSunHours: 5.8,
    ghiKwhM2Day: 5.88,
    dniKwhM2Day: 5.31,
    pvoutKwhKwpYr: 1720,
    optimalTiltDeg: 24,
  },
  chennai: {
    city: 'Chennai',
    stateCode: 'TN',
    latitude: 13.0827,
    longitude: 80.2707,
    peakSunHours: 5.3,
    ghiKwhM2Day: 5.56,
    dniKwhM2Day: 4.42,
    pvoutKwhKwpYr: 1605,
    optimalTiltDeg: 14,
  },
  hyderabad: {
    city: 'Hyderabad',
    stateCode: 'TS',
    latitude: 17.385,
    longitude: 78.4867,
    peakSunHours: 5.4,
    ghiKwhM2Day: 5.62,
    dniKwhM2Day: 4.72,
    pvoutKwhKwpYr: 1635,
    optimalTiltDeg: 18,
  },
  ahmedabad: {
    city: 'Ahmedabad',
    stateCode: 'GJ',
    latitude: 23.0225,
    longitude: 72.5714,
    peakSunHours: 5.7,
    ghiKwhM2Day: 5.81,
    dniKwhM2Day: 5.15,
    pvoutKwhKwpYr: 1695,
    optimalTiltDeg: 23,
  },
  goa: {
    city: 'Panaji, Goa',
    stateCode: 'GA',
    latitude: 15.4909,
    longitude: 73.8278,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.68,
    dniKwhM2Day: 4.82,
    pvoutKwhKwpYr: 1640,
    optimalTiltDeg: 16,
  },
  panaji: {
    city: 'Panaji',
    stateCode: 'GA',
    latitude: 15.4909,
    longitude: 73.8278,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.68,
    dniKwhM2Day: 4.82,
    pvoutKwhKwpYr: 1640,
    optimalTiltDeg: 16,
  },
  kolkata: {
    city: 'Kolkata',
    stateCode: 'WB',
    latitude: 22.5726,
    longitude: 88.3639,
    peakSunHours: 4.4,
    ghiKwhM2Day: 4.84,
    dniKwhM2Day: 3.74,
    pvoutKwhKwpYr: 1425,
    optimalTiltDeg: 22,
  },
  kochi: {
    city: 'Kochi',
    stateCode: 'KL',
    latitude: 9.9312,
    longitude: 76.2673,
    peakSunHours: 5.1,
    ghiKwhM2Day: 5.44,
    dniKwhM2Day: 4.28,
    pvoutKwhKwpYr: 1565,
    optimalTiltDeg: 11,
  },
  chandigarh: {
    city: 'Chandigarh',
    stateCode: 'CH',
    latitude: 30.7333,
    longitude: 76.7794,
    peakSunHours: 4.9,
    ghiKwhM2Day: 5.24,
    dniKwhM2Day: 4.49,
    pvoutKwhKwpYr: 1560,
    optimalTiltDeg: 29,
  },
  gurugram: {
    city: 'Gurugram',
    stateCode: 'HR',
    latitude: 28.4595,
    longitude: 77.0266,
    peakSunHours: 4.8,
    ghiKwhM2Day: 5.26,
    dniKwhM2Day: 4.35,
    pvoutKwhKwpYr: 1545,
    optimalTiltDeg: 27,
  },
  gurgaon: {
    city: 'Gurugram',
    stateCode: 'HR',
    latitude: 28.4595,
    longitude: 77.0266,
    peakSunHours: 4.8,
    ghiKwhM2Day: 5.26,
    dniKwhM2Day: 4.35,
    pvoutKwhKwpYr: 1545,
    optimalTiltDeg: 27,
  },
  noida: {
    city: 'Noida',
    stateCode: 'UP',
    latitude: 28.5355,
    longitude: 77.391,
    peakSunHours: 4.6,
    ghiKwhM2Day: 5.17,
    dniKwhM2Day: 4.2,
    pvoutKwhKwpYr: 1518,
    optimalTiltDeg: 27,
  },
  indore: {
    city: 'Indore',
    stateCode: 'MP',
    latitude: 22.7196,
    longitude: 75.8577,
    peakSunHours: 5.5,
    ghiKwhM2Day: 5.69,
    dniKwhM2Day: 4.96,
    pvoutKwhKwpYr: 1655,
    optimalTiltDeg: 23,
  },
  shimla: {
    city: 'Shimla',
    stateCode: 'HP',
    latitude: 31.1048,
    longitude: 77.1734,
    peakSunHours: 5.1,
    ghiKwhM2Day: 5.31,
    dniKwhM2Day: 5.12,
    pvoutKwhKwpYr: 1680,
    optimalTiltDeg: 30,
  },
  dehradun: {
    city: 'Dehradun',
    stateCode: 'UK',
    latitude: 30.3165,
    longitude: 78.0322,
    peakSunHours: 4.9,
    ghiKwhM2Day: 5.18,
    dniKwhM2Day: 4.66,
    pvoutKwhKwpYr: 1585,
    optimalTiltDeg: 29,
  },
  guwahati: {
    city: 'Guwahati',
    stateCode: 'AS',
    latitude: 26.1445,
    longitude: 91.7362,
    peakSunHours: 4.2,
    ghiKwhM2Day: 4.58,
    dniKwhM2Day: 3.45,
    pvoutKwhKwpYr: 1365,
    optimalTiltDeg: 25,
  },
};

export const CAFE_PRESETS: Record<Exclude<CafePresetId, 'custom'>, { label: string; subtitle: string; appliances: ApplianceItem[] }> = {
  kiosk: {
    label: 'Express Kiosk',
    subtitle: '200 sq.ft takeaway counter',
    appliances: [
      { id: 'ac', name: 'Commercial AC', ratedKw: 1.5, quantity: 1, dailyHours: 10, dutyCyclePct: 55, isCritical: false, enabled: true },
      { id: 'espresso', name: 'Espresso Machine', ratedKw: 3.2, quantity: 1, dailyHours: 10, dutyCyclePct: 25, isCritical: false, enabled: true },
      { id: 'fridge', name: 'Display Fridge', ratedKw: 0.19, quantity: 1, dailyHours: 24, dutyCyclePct: 100, isCritical: true, enabled: true },
      { id: 'ice', name: 'Ice Machine', ratedKw: 0.3, quantity: 1, dailyHours: 8, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'blender', name: 'Blender / Grinder', ratedKw: 1.2, quantity: 1, dailyHours: 0.5, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'pos', name: 'Lighting & POS', ratedKw: 0.25, quantity: 1, dailyHours: 12, dutyCyclePct: 100, isCritical: true, enabled: true },
    ],
  },
  boutique: {
    label: 'Boutique Café',
    subtitle: 'Standard 35-seat café',
    appliances: [
      { id: 'ac', name: 'Commercial AC', ratedKw: 2.1, quantity: 1, dailyHours: 12, dutyCyclePct: 60, isCritical: false, enabled: true },
      { id: 'espresso', name: 'Espresso Machine', ratedKw: 4.6, quantity: 1, dailyHours: 12, dutyCyclePct: 25, isCritical: false, enabled: true },
      { id: 'fridge', name: 'Display Fridge', ratedKw: 0.19, quantity: 1, dailyHours: 24, dutyCyclePct: 100, isCritical: true, enabled: true },
      { id: 'ice', name: 'Ice Machine', ratedKw: 0.38, quantity: 1, dailyHours: 12, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'blender', name: 'Blender / Grinder', ratedKw: 1.5, quantity: 1, dailyHours: 0.5, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'pos', name: 'Lighting & POS', ratedKw: 0.4, quantity: 1, dailyHours: 12, dutyCyclePct: 100, isCritical: true, enabled: true },
    ],
  },
  roastery: {
    label: 'Flagship Roastery',
    subtitle: '80-seat café + kitchen',
    appliances: [
      { id: 'ac', name: 'Commercial AC', ratedKw: 2.1, quantity: 3, dailyHours: 14, dutyCyclePct: 65, isCritical: false, enabled: true },
      { id: 'espresso', name: 'Espresso Machine', ratedKw: 4.6, quantity: 2, dailyHours: 14, dutyCyclePct: 30, isCritical: false, enabled: true },
      { id: 'fridge', name: 'Display Fridge', ratedKw: 0.19, quantity: 3, dailyHours: 24, dutyCyclePct: 100, isCritical: true, enabled: true },
      { id: 'ice', name: 'Ice Machine', ratedKw: 0.38, quantity: 2, dailyHours: 14, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'blender', name: 'Blender / Grinder', ratedKw: 1.5, quantity: 2, dailyHours: 1.2, dutyCyclePct: 100, isCritical: false, enabled: true },
      { id: 'pos', name: 'Lighting & POS', ratedKw: 0.4, quantity: 2, dailyHours: 14, dutyCyclePct: 100, isCritical: true, enabled: true },
      { id: 'oven', name: 'Convection Oven', ratedKw: 3.0, quantity: 1, dailyHours: 6, dutyCyclePct: 50, isCritical: false, enabled: true },
    ],
  },
};

export function getStateProfileByCode(code: string): StateSolarProfile {
  return INDIAN_STATE_PROFILES.find((s) => s.code === code) ?? INDIAN_STATE_PROFILES[0];
}

export function clampCoordinate(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Builds direct coordinate-anchored Global Solar Atlas map & site report URLs.
 * Parameters: c=lat,lng,zoom centers the map; s=lat,lng drops the roof pin; m=site opens site analysis.
 */
export function buildGlobalSolarAtlasMapUrl(latitude: number, longitude: number): string {
  const lat = clampCoordinate(latitude, -90, 90).toFixed(6);
  const lng = clampCoordinate(longitude, -180, 180).toFixed(6);
  return `https://globalsolaratlas.info/map?c=${lat},${lng},11&s=${lat},${lng}&m=site`;
}

export function buildGlobalSolarAtlasDetailUrl(latitude: number, longitude: number): string {
  const lat = clampCoordinate(latitude, -90, 90).toFixed(6);
  const lng = clampCoordinate(longitude, -180, 180).toFixed(6);
  return `https://globalsolaratlas.info/detail?c=${lat},${lng},11&s=${lat},${lng}&m=site`;
}

/**
 * Estimates optimal south-facing rooftop PV tilt angle from exact roof latitude.
 */
export function computeOptimalTiltFromLatitude(latitude: number): number {
  const absLat = Math.abs(clampCoordinate(latitude, -90, 90));
  return Math.max(8, Math.min(35, Math.round(absLat * 0.92)));
}
