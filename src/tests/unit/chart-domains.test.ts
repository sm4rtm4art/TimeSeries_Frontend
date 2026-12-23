import { assertEquals } from "std/assert";
import { dateDomain, valueDomain } from "../../lib/chart-domains.ts";

Deno.test("dateDomain - spans the earliest and latest date", () => {
  const early = new Date("2020-01-01");
  const middle = new Date("2020-01-15");
  const late = new Date("2020-02-01");

  assertEquals(dateDomain([middle, late, early]), [early, late]);
});

Deno.test("dateDomain - returns a zero-length domain for empty input", () => {
  assertEquals(dateDomain([]), [new Date(0), new Date(0)]);
});

Deno.test("valueDomain - pads both ends and ignores missing values", () => {
  assertEquals(valueDomain([20, Number.NaN, 10], 0.5, 2), [5, 40]);
});

Deno.test("valueDomain - returns zeros for empty input", () => {
  assertEquals(valueDomain([]), [0, 0]);
});
