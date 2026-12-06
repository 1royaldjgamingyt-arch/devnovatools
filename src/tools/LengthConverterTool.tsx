import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

const LENGTH_UNITS: UnitSpec[] = [
  { id: 'mm', label: 'Millimeter', symbol: 'mm', factor: 0.001 },
  { id: 'cm', label: 'Centimeter', symbol: 'cm', factor: 0.01 },
  { id: 'm', label: 'Meter', symbol: 'm', factor: 1 },
  { id: 'km', label: 'Kilometer', symbol: 'km', factor: 1000 },
  { id: 'in', label: 'Inch', symbol: 'in', factor: 0.0254 },
  { id: 'ft', label: 'Foot', symbol: 'ft', factor: 0.3048 },
  { id: 'yd', label: 'Yard', symbol: 'yd', factor: 0.9144 },
  { id: 'mi', label: 'Mile', symbol: 'mi', factor: 1609.344 },
  { id: 'nmi', label: 'Nautical Mile', symbol: 'nmi', factor: 1852 },
];

export const LengthConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={LENGTH_UNITS}
    defaultFrom="mi"
    defaultTo="km"
    defaultValue="5"
    quickValues={[1, 5, 10, 100, 1000]}
    formulaNote={(from, to) =>
      `Exact ratio: 1 ${from.symbol} = ${((from.factor ?? 1) / (to.factor ?? 1)).toPrecision(7)} ${to.symbol}`
    }
  />
);
