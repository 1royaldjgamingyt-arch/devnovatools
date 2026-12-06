import React from 'react';
import { SingleUnitConverter, UnitSpec } from '../components/tools/SingleUnitConverter';

// Base unit: meters per second (m/s)
const SPEED_UNITS: UnitSpec[] = [
  { id: 'ms', label: 'Meters per Second', symbol: 'm/s', factor: 1 },
  { id: 'kmh', label: 'Kilometers per Hour', symbol: 'km/h', factor: 1 / 3.6 },
  { id: 'mph', label: 'Miles per Hour', symbol: 'mph', factor: 0.44704 },
  { id: 'kn', label: 'Knots', symbol: 'kn', factor: 1852 / 3600 },
  { id: 'fts', label: 'Feet per Second', symbol: 'ft/s', factor: 0.3048 },
  { id: 'mach', label: 'Mach (Sea Level)', symbol: 'Mach', factor: 340.29 },
];

export const SpeedConverterTool: React.FC = () => (
  <SingleUnitConverter
    units={SPEED_UNITS}
    defaultFrom="mph"
    defaultTo="kmh"
    defaultValue="65"
    quickValues={[10, 50, 65, 100, 120]}
    formulaNote={(from, to) =>
      `Exact ratio: 1 ${from.symbol} = ${((from.factor ?? 1) / (to.factor ?? 1)).toPrecision(7)} ${to.symbol}`
    }
  />
);
