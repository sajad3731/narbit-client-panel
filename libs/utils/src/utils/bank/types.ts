export interface BankInfo {
  code: string;
  englishName: string;
  persianName: string;
  logoUrl: string;
}

export interface BankConfigEntry {
  code: string;
  englishName: string;
  persianName: string;
  logoUrl: string;
  cardPrefixes: string[];
  shebaCodes: string[];
}

export interface BankConfigSource {
  code: string;
  english_name: string;
  persian_name: string;
  logo_url: string;
  card_prefix: (string | null)[];
  sheba_code?: string[];
}

export interface BankLookup {
  byCardPrefix: ReadonlyMap<string, BankInfo>;
  byShebaCode: ReadonlyMap<string, BankInfo>;
}
