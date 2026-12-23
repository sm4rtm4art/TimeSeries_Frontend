import * as d3 from "d3";

/**
 * Returns the earliest and latest date as a scale domain.
 *
 * Empty input yields a zero-length domain at the Unix epoch.
 */
export function dateDomain(dates: Date[]): [Date, Date] {
  const [start = new Date(0), end = start] = d3.extent(dates);
  return [start, end];
}

/**
 * Returns the value range as a scale domain, with both ends scaled for padding.
 *
 * `NaN` values are ignored. Empty input yields `[0, 0]`.
 */
export function valueDomain(
  values: number[],
  lowerFactor = 0.9,
  upperFactor = 1.1,
): [number, number] {
  const [min = 0, max = 0] = d3.extent(values);
  return [min * lowerFactor, max * upperFactor];
}
