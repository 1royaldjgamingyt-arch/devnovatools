import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

// Base unit: Kelvin (K)
const TEMPERATURE_UNITS: UnitSpec[] = [
  {
    id: 'c',
    label: 'Celsius',
    symbol: '°C',
    toBase: (v) => v + 273.15,
    fromBase: (k) => k - 273.15,
  },
  {
    id: 'f',
    label: 'Fahrenheit',
    symbol: '°F',
    toBase: (v) => ((v - 32) * 5) / 9 + 273.15,
    fromBase: (k) => ((k - 273.15) * 9) / 5 + 32,
  },
  {
    id: 'k',
    label: 'Kelvin',
    symbol: 'K',
    toBase: (v) => v,
    fromBase: (k) => k,
  },
  {
    id: 'r',
    label: 'Rankine',
    symbol: '°R',
    toBase: (v) => (v * 5) / 9,
    fromBase: (k) => (k * 9) / 5,
  },
];

export const TemperatureConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={TEMPERATURE_UNITS}
    defaultFrom="c"
    defaultTo="f"
    defaultValue="25"
    allowNegative
    minBaseValue={0}
    minBaseError="Temperature cannot be below absolute zero (0 K / -273.15 °C / -459.67 °F)."
    quickValues={[0, 20, 37, 100, -40]}
    formulaNote={(from, to) => {
      if (from.id === 'c' && to.id === 'f') return 'Formula: °F = (°C × 9/5) + 32';
      if (from.id === 'f' && to.id === 'c') return 'Formula: °C = (°F − 32) × 5/9';
      if (from.id === 'c' && to.id === 'k') return 'Formula: K = °C + 273.15';
      if (from.id === 'k' && to.id === 'c') return 'Formula: °C = K − 273.15';
      return 'Converted via exact thermodynamic Kelvin reference scale (0 °C = 273.15 K).';
    }}
  />
);
