/** A univariate time series; `dates` and `values` are index-aligned. */
export interface TimeSeriesData {
  dates: string[];
  /** Missing observations are represented as `NaN`. */
  values: number[];
}

/** A forecast with the bounds of its confidence interval. */
export interface ForecastSeriesData extends TimeSeriesData {
  upper: number[];
  lower: number[];
}
