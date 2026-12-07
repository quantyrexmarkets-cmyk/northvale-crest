// Northvale Crest banking details for incoming wires
// TODO: Move to platform_settings collection (admin-editable) later

export const CB_WIRE_DETAILS = {
  beneficiary: 'Northvale CrestPro Strata Bank Ltd',
  bank: 'JPMorgan Chase Bank, N.A.',
  accountNumber: '4827163592',
  routing: '021000021',
  swift: 'CHASUS33',
  iban: 'GB29CRWN60161331926819',
  bankAddress: '270 Park Avenue, New York, NY 10017, USA',
  referencePrefix: 'NC-DEP',
};

export const CB_CRYPTO_WALLETS = {
  BTC: {
    network: 'Bitcoin',
    address: 'bc1qNorthvale Crest9x8r4kznvzqmstr5pjvw3lcrlsf',
    minDeposit: 0.0005,
  },
  USDT_TRC20: {
    network: 'TRON (TRC-20)',
    address: 'TNorthvale CrestUsdt8x7VQNzWvBKLPmZyA',
    minDeposit: 10,
  },
  USDT_ERC20: {
    network: 'Ethereum (ERC-20)',
    address: '0xCrownBr1dge8a7B9c0D1eF2A3B4C5D6E7F8901234',
    minDeposit: 10,
  },
  ETH: {
    network: 'Ethereum',
    address: '0xCrownBr1dgeETh8a7B9c0D1eF2A3B4C5D6E7F890',
    minDeposit: 0.01,
  },
};
