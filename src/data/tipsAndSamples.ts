import { SavingTip, UsageCategory, UtilityRecord, UtilityType } from '../types/utility';

export const CATEGORY_DESCRIPTIONS: Record<UsageCategory, string> = {
  Essential: 'Core lighting, study workstations, drinking water, and daily sanitation',
  'High-Load': 'Heating, cooling, laundry cycles, water pumping, and peak-draw equipment',
  Standby: 'Idle chargers, continuous routers, trickle leaks, and overnight draw',
};

export const SAVING_TIPS: Record<UsageCategory, Record<UtilityType, SavingTip[]>> = {
  Essential: {
    Electricity: [
      {
        id: 'ess-elec-1',
        category: 'Essential',
        utilityType: 'Electricity',
        headline: 'Pair task lighting with natural daylight zones',
        recommendation:
          'Switch off overhead corridor or room tube lights during daylight hours and use focused 9W LED desk lamps for late-evening study.',
        estimatedImpact: '15–25% reduction in room lighting kWh',
      },
      {
        id: 'ess-elec-2',
        category: 'Essential',
        utilityType: 'Electricity',
        headline: 'Enable laptop battery-saver and display dimming',
        recommendation:
          'Lower workstation screen brightness to 60% and configure sleep mode after 10 minutes of inactivity in shared study halls.',
        estimatedImpact: 'Up to 0.4 kWh saved per workstation daily',
      },
    ],
    Water: [
      {
        id: 'ess-water-1',
        category: 'Essential',
        utilityType: 'Water',
        headline: 'Install 4 L/min tap aerators on hostel washbasins',
        recommendation:
          'Aerators mix air into the water stream, maintaining strong rinse pressure while cutting handwashing and brushing flow in half.',
        estimatedImpact: '40–50% lower basin water consumption',
      },
      {
        id: 'ess-water-2',
        category: 'Essential',
        utilityType: 'Water',
        headline: 'Use dual-flush half-cycles for liquid waste',
        recommendation:
          'Ensure hostel restroom signage and maintenance checks keep dual-flush mechanisms calibrated at 3L half-flush vs. 6L full-flush.',
        estimatedImpact: 'Saves 18–24 Liters per resident each day',
      },
    ],
  },
  'High-Load': {
    Electricity: [
      {
        id: 'high-elec-1',
        category: 'High-Load',
        utilityType: 'Electricity',
        headline: 'Set room cooling to 24–25°C and clean filters monthly',
        recommendation:
          'Each degree below 24°C adds roughly 6% compressor load. Pair AC cooling with a ceiling fan so air circulates evenly at lower power.',
        estimatedImpact: '18–30% cut in peak cooling electricity',
      },
      {
        id: 'high-elec-2',
        category: 'High-Load',
        utilityType: 'Electricity',
        headline: 'Batch laundry and turn off geysers immediately after use',
        recommendation:
          'Avoid running half-empty washing machines and switch off storage water heaters once heated rather than keeping thermostats cycling.',
        estimatedImpact: 'Saves 1.5–3.0 kWh per hostel wing daily',
      },
    ],
    Water: [
      {
        id: 'high-water-1',
        category: 'High-Load',
        utilityType: 'Water',
        headline: 'Run full laundry loads on eco-rinse cycles',
        recommendation:
          'Coordinate floor laundry schedules so machines run at full drum capacity, avoiding partial loads that waste 45–60 Liters per extra cycle.',
        estimatedImpact: '30–40% savings on hostel laundry water',
      },
      {
        id: 'high-water-2',
        category: 'High-Load',
        utilityType: 'Water',
        headline: 'Limit high-flow showers to 5 minutes with low-flow heads',
        recommendation:
          'Replacing standard 12 L/min hostel showerheads with 7 L/min nozzles cuts hot-water volume and heating energy simultaneously.',
        estimatedImpact: '25–35 Liters saved per shower',
      },
    ],
  },
  Standby: {
    Electricity: [
      {
        id: 'standby-elec-1',
        category: 'Standby',
        utilityType: 'Electricity',
        headline: 'Cut phantom load with switched power strips',
        recommendation:
          'Group chargers, monitors, printers, and speakers on a single master-switch strip and power them off completely overnight or during classes.',
        estimatedImpact: 'Eliminates 8–12% hidden hostel room draw',
      },
      {
        id: 'standby-elec-2',
        category: 'Standby',
        utilityType: 'Electricity',
        headline: 'Schedule Wi-Fi access points and water cooler timers',
        recommendation:
          'Put common-room vending lights, display screens, and secondary cooling dispensers on smart timers between 01:00 and 06:00.',
        estimatedImpact: 'Saves 1.2–2.0 kWh nightly per common block',
      },
    ],
    Water: [
      {
        id: 'standby-water-1',
        category: 'Standby',
        utilityType: 'Water',
        headline: 'Inspect dripping taps and silent toilet cistern leaks',
        recommendation:
          'Even a slow drip of 1 drop per second wastes over 25 Liters per day. Report loose washers or running flush valves to maintenance immediately.',
        estimatedImpact: 'Prevents 25–150 Liters/day of silent waste',
      },
      {
        id: 'standby-water-2',
        category: 'Standby',
        utilityType: 'Water',
        headline: 'Check RO purifier reject-water lines and float valves',
        recommendation:
          'Ensure overhead tank float switches shut off cleanly and route drinking-water RO reject output to campus garden irrigation.',
        estimatedImpact: 'Recovers up to 60% of standby purifier outflow',
      },
    ],
  },
};

export function pickSavingTip(
  category: UsageCategory,
  utilityType: UtilityType,
  seedIndex = 0
): SavingTip {
  const options = SAVING_TIPS[category][utilityType];
  return options[Math.abs(seedIndex) % options.length];
}

export const QUICK_APPLIANCE_PRESETS: Array<{
  label: string;
  utilityType: UtilityType;
  category: UsageCategory;
  suggestedQty: string;
}> = [
  {
    label: 'Hostel Geyser (Block B)',
    utilityType: 'Electricity',
    category: 'High-Load',
    suggestedQty: '14.5',
  },
  {
    label: 'LED Study Hall Lighting',
    utilityType: 'Electricity',
    category: 'Essential',
    suggestedQty: '6.2',
  },
  {
    label: 'Overnight Charger Strips',
    utilityType: 'Electricity',
    category: 'Standby',
    suggestedQty: '2.8',
  },
  {
    label: 'Laundry Washer Cycle',
    utilityType: 'Water',
    category: 'High-Load',
    suggestedQty: '185',
  },
  {
    label: 'Floor Washbasin & Drinking Tap',
    utilityType: 'Water',
    category: 'Essential',
    suggestedQty: '120',
  },
  {
    label: 'Restroom Cistern Drip Audit',
    utilityType: 'Water',
    category: 'Standby',
    suggestedQty: '48',
  },
];

function getRelativeDate(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().slice(0, 10);
}

export function createSampleRecords(): UtilityRecord[] {
  return [
    {
      id: 'sample-1',
      itemName: 'Block A Water Heater Geyser',
      utilityType: 'Electricity',
      category: 'High-Load',
      quantity: 18.4,
      date: getRelativeDate(0),
      notes: 'Morning peak 06:30–09:00 across 2nd floor baths',
      status: 'Logged',
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      id: 'sample-2',
      itemName: 'Hostel Laundry Washer Bank',
      utilityType: 'Water',
      category: 'High-Load',
      quantity: 240,
      date: getRelativeDate(0),
      notes: 'Four full student wash cycles logged in utility room',
      status: 'Reviewed',
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
    {
      id: 'sample-3',
      itemName: 'Reading Room LED Luminaires',
      utilityType: 'Electricity',
      category: 'Essential',
      quantity: 9.6,
      date: getRelativeDate(1),
      notes: 'Evening study hours 18:00–23:30',
      status: 'Optimized',
      createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
      id: 'sample-4',
      itemName: 'Drinking & Washbasin Supply',
      utilityType: 'Water',
      category: 'Essential',
      quantity: 165,
      date: getRelativeDate(1),
      notes: 'Wing 1 floor meter reading after aerator install',
      status: 'Optimized',
      createdAt: new Date(Date.now() - 86400000 * 1.2).toISOString(),
    },
    {
      id: 'sample-5',
      itemName: 'Common Room TV & Router Rack',
      utilityType: 'Electricity',
      category: 'Standby',
      quantity: 4.3,
      date: getRelativeDate(2),
      notes: 'Overnight idle draw measured with smart plug',
      status: 'Logged',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
      id: 'sample-6',
      itemName: 'RO Purifier Reject & Tap Drip',
      utilityType: 'Water',
      category: 'Standby',
      quantity: 62,
      date: getRelativeDate(2),
      notes: 'Pending valve tightening on 3rd floor pantry sink',
      status: 'Reviewed',
      createdAt: new Date(Date.now() - 86400000 * 2.4).toISOString(),
    },
    {
      id: 'sample-7',
      itemName: 'Dorm Room Ceiling Fans & Lamps',
      utilityType: 'Electricity',
      category: 'Essential',
      quantity: 11.2,
      date: getRelativeDate(3),
      notes: 'Rooms 201–208 daily meter check',
      status: 'Logged',
      createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
  ];
}
