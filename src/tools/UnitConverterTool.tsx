import React, { useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';

type UnitGroup = 'length' | 'weight' | 'temperature' | 'data' | 'speed' | 'area';

interface UnitDef {
  id: string;
  label: string;
  symbol: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

const UNIT_GROUPS: Record<UnitGroup, { label: string; units: UnitDef[] }> = {
  length: {
    label: 'Length',
    units: [
      { id: 'm', label: 'Meters', symbol: 'm', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'mi', label: 'Miles (US/UK)', symbol: 'mi', toBase: (v) => v * 1609.344, fromBase: (v) => v / 1609.344 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: (v) => v * 0.9144, fromBase: (v) => v / 0.9144 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: (v) => v * 0.3048, fromBase: (v) => v / 0.3048 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  weight: {
    label: 'Weight & Mass',
    units: [
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: (v) => v, fromBase: (v) => v },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'lb', label: 'Pounds (US/UK)', symbol: 'lb', toBase: (v) => v * 0.45359237, fromBase: (v) => v / 0.45359237 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: (v) => v * 0.028349523125, fromBase: (v) => v / 0.028349523125 },
      { id: 'st', label: 'Stones (UK)', symbol: 'st', toBase: (v) => v * 6.35029318, fromBase: (v) => v / 6.35029318 },
    ],
  },
  temperature: {
    label: 'Temperature',
    units: [
      { id: 'c', label: 'Celsius', symbol: '°C', toBase: (v) => v, fromBase: (v) => v },
      { id: 'f', label: 'Fahrenheit', symbol: '°F', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (v) => (v * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin', symbol: 'K', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
    ],
  },
  data: {
    label: 'Digital Storage',
    units: [
      { id: 'b', label: 'Bytes', symbol: 'B', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kb', label: 'Kilobytes', symbol: 'KB', toBase: (v) => v * 1024, fromBase: (v) => v / 1024 },
      { id: 'mb', label: 'Megabytes', symbol: 'MB', toBase: (v) => v * 1024 ** 2, fromBase: (v) => v / 1024 ** 2 },
      { id: 'gb', label: 'Gigabytes', symbol: 'GB', toBase: (v) => v * 1024 ** 3, fromBase: (v) => v / 1024 ** 3 },
      { id: 'tb', label: 'Terabytes', symbol: 'TB', toBase: (v) => v * 1024 ** 4, fromBase: (v) => v / 1024 ** 4 },
    ],
  },
  speed: {
    label: 'Speed',
    units: [
      { id: 'kmh', label: 'Kilometers / hour', symbol: 'km/h', toBase: (v) => v / 3.6, fromBase: (v) => v * 3.6 },
      { id: 'mph', label: 'Miles / hour', symbol: 'mph', toBase: (v) => v * 0.44704, fromBase: (v) => v / 0.44704 },
      { id: 'ms', label: 'Meters / second', symbol: 'm/s', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kt', label: 'Knots', symbol: 'kn', toBase: (v) => v * 0.514444, fromBase: (v) => v / 0.514444 },
    ],
  },
  area: {
    label: 'Area',
    units: [
      { id: 'sqm', label: 'Square Meters', symbol: 'm²', toBase: (v) => v, fromBase: (v) => v },
      { id: 'sqft', label: 'Square Feet', symbol: 'ft²', toBase: (v) => v * 0.09290304, fromBase: (v) => v / 0.09290304 },
      { id: 'acre', label: 'Acres', symbol: 'ac', toBase: (v) => v * 4046.8564224, fromBase: (v) => v / 4046.8564224 },
      { id: 'ha', label: 'Hectares', symbol: 'ha', toBase: (v) => v * 10000, fromBase: (v) => v / 10000 },
    ],
  },
};

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) !== 0 && (Math.abs(n) < 0.0001 || Math.abs(n) >= 1e9)) {
    return n.toExponential(4);
  }
  return Number(n.toFixed(6)).toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export const UnitConverterTool: React.FC = () => {
  const [group, setGroup] = useState<UnitGroup>('length');
  const [fromId, setFromId] = useState<string>('mi');
  const [toId, setToId] = useState<string>('km');
  const [amount, setAmount] = useState<string>('10');

  const activeUnits = UNIT_GROUPS[group].units;
  const fromUnit = activeUnits.find((u) => u.id === fromId) ?? activeUnits[0];
  const toUnit = activeUnits.find((u) => u.id === toId) ?? activeUnits[1];

  const numericValue = parseFloat(amount);
  const baseValue = Number.isFinite(numericValue) ? fromUnit.toBase(numericValue) : NaN;
  const convertedValue = Number.isFinite(baseValue) ? toUnit.fromBase(baseValue) : NaN;

  const handleGroupChange = (nextGroup: UnitGroup) => {
    setGroup(nextGroup);
    const nextUnits = UNIT_GROUPS[nextGroup].units;
    setFromId(nextUnits[0].id);
    setToId(nextUnits[1]?.id ?? nextUnits[0].id);
  };

  const handleSwap = () => {
    setFromId(toUnit.id);
    setToId(fromUnit.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 dark:bg-navy-900 p-1.5 border border-slate-200 dark:border-slate-800">
        {(Object.keys(UNIT_GROUPS) as UnitGroup[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => handleGroupChange(key)}
            className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              group === key
                ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {UNIT_GROUPS[key].label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 items-end gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 md:grid-cols-[1fr_auto_1fr]">
        <div className="space-y-2">
          <label htmlFor="unit-from-val" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            From
          </label>
          <input
            id="unit-from-val"
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white"
          />
          <select
            aria-label="Source unit"
            value={fromUnit.id}
            onChange={(e) => setFromId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-800 dark:text-slate-200"
          >
            {activeUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSwap}
          aria-label="Swap units"
          className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
        >
          <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="space-y-2">
          <span className="block text-xs font-medium text-slate-500 dark:text-slate-400">To</span>
          <div className="w-full rounded-lg border border-blue-500/30 bg-blue-500/5 px-3.5 py-2.5 font-mono text-lg font-semibold tabular-nums text-blue-700 dark:text-blue-300">
            {fmt(convertedValue)}
          </div>
          <select
            aria-label="Target unit"
            value={toUnit.id}
            onChange={(e) => setToId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-800 dark:text-slate-200"
          >
            {activeUnits.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label} ({u.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          All {UNIT_GROUPS[group].label} Equivalents
        </h3>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {activeUnits.map((unit) => (
            <div
              key={unit.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 px-3.5 py-2.5 text-sm"
            >
              <span className="text-slate-600 dark:text-slate-400">{unit.label}</span>
              <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
                {Number.isFinite(baseValue) ? fmt(unit.fromBase(baseValue)) : '—'} {unit.symbol}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
