import type { Result } from "@/src/intelligence/types";

export type EntitlementFailureKind =
  | "cancelled"
  | "not-allowed"
  | "no-config"
  | "no-offer"
  | "network"
  | "store-error"
  | "unknown";

export interface EntitlementFailure {
  kind: EntitlementFailureKind;
}

export interface Entitlement {
  isPro: boolean;
  productId: string | null;
  expiresAt: number | null;
  willRenew: boolean;
  managementUrl: string | null;
}

export type ProOfferTerm =
  | "weekly"
  | "monthly"
  | "two-month"
  | "three-month"
  | "six-month"
  | "annual"
  | "lifetime";

export interface ProOffer {
  priceLabel: string;
  productId: string;
  term: ProOfferTerm | null;
}

export interface Entitlements {
  getEntitlement(): Promise<Result<Entitlement, EntitlementFailure>>;
  getOffer(): Promise<Result<ProOffer, EntitlementFailure>>;
  purchase(offer: ProOffer): Promise<Result<Entitlement, EntitlementFailure>>;
  restore(): Promise<Result<Entitlement, EntitlementFailure>>;
  getAppUserId(): Promise<string | null>;
  subscribe(onChange: (entitlement: Entitlement) => void): () => void;
}

export type { Result };
