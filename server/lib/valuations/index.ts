/**
 * Valuation Methods - Central Export
 */

export * from "./ebitda";
export * from "./dcf";
export * from "./market";
export * from "./substance";
export * from "./practitioners";

// Union type for all valuation results
export type ValuationResult =
  | import("./ebitda").EBITDAResult
  | import("./dcf").DCFResult
  | import("./market").MarketResult
  | import("./substance").SubstanceResult
  | import("./practitioners").PractitionersResult;
