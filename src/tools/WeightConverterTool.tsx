import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

const WEIGHT_UNITS: UnitSpec[] = [
  { id: 'mg', label: 'Milligram', symbol: 'mg', factor: 0.000001 },
  { id: 'g', label: 'Gram', symbol: 'g', factor: 0.001 },
  { id: 'kg', label: 'Kilogram', symbol: 'kg', factor: 1 },
  { id: 't', label: 'Metric Tonne', symbol: 't', factor: 1000 },
  { id: 'oz', label: 'Ounce', symbol: 'oz', factor: 0.028349523125 },
  { id: 'lb', label: 'Pound', symbol: 'lb', factor: 0.45359237 },
  { id: 'st', label: 'Stone (UK)', symbol: 'st', factor: 6.35029318 },
  { id: 'ton_us', label: 'US Short Ton', symbol: 'US ton', factor: 907.18474 },
  { id: 'ton_uk', label: 'UK Long Ton', symbol: 'UK ton', factor: 1016.0469088 },
];

export const WeightConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={WEIGHT_UNITS}
    defaultFrom="lb"
    defaultTo="kg"
    defaultValue="150"
    quickValues={[1, 10, 50, 100, 1000]}
    formulaNote={(from, to) =>
      `Exact ratio: 1 ${from.symbol} = ${((from.factor ?? 1) / (to.factor ?? 1)).toPrecision(7)} ${to.symbol}`
    }
  />
);
