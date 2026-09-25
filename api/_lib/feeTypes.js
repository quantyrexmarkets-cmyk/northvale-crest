export const COMPLIANCE_FEES = {
  high_value_validation: {
    id: "high_value_validation",
    name: "High-Value Transaction Validation",
    scope: "transfer",
    type: "deposit",
    amount: 1250,
    currency: "USD",
    instruction: "Required for high-value cross-border clearance.",
  },
  funds_authentication: {
    id: "funds_authentication",
    name: "Funds Authentication Requirement",
    scope: "account",
    type: "deposit",
    amount: 2500,
    currency: "USD",
    instruction: "Account-level authentication deposit required.",
  },
};
