import { filterItems } from "../../utils"; // Adjust the import to the correct path

const accountItems = [
  {
    account_uuid: "9d2fd1ce-d7e6-4264-9ee1-7985916b0438",
    available_balance: "7.367100000000000000",
    available_balance_in_irr: "7.367100000000000000",
    available_balance_in_usdt: "0.000011873322857488",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-10-14T11:49:55.615914",
    currency_type: "IRR",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "7.367100000000000000",
    total_balance_in_irr: "7.367100000000000000",
    total_balance_in_usdt: "0.000011873322857488",
    updated_at: "2024-07-03T12:19:45.662387",
  },
  {
    account_uuid: "ddf175e9-fbde-494e-9433-1a5cfb59c92e",
    available_balance: "0E-18",
    available_balance_in_irr: "0E-18",
    available_balance_in_usdt: "0E-18",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-10-22T07:33:26.651865",
    currency_type: "ADA",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "0E-18",
    total_balance_in_irr: "0E-18",
    total_balance_in_usdt: "0E-18",
    updated_at: "2023-10-11T13:56:58.150419",
  },
  {
    account_uuid: "39ed0063-774f-4d75-ae80-8b1fed2efbe9",
    available_balance: "0.001772969500000000",
    available_balance_in_irr: "1100.083250512500000000",
    available_balance_in_usdt: "0.001772969500000000",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-10-22T09:41:25.306658",
    currency_type: "USDT",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "0.001772969500000000",
    total_balance_in_irr: "1100.083250512500000000",
    total_balance_in_usdt: "0.001772969500000000",
    updated_at: "2024-06-30T14:06:50.964728",
  },
  {
    account_uuid: "95fd5849-f903-4522-a0e2-e5a19494ff1e",
    available_balance: "5.95000000000E-7",
    available_balance_in_irr: "20530.230507330472420986",
    available_balance_in_usdt: "0.033087925391563676",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-10-25T08:46:05.076892",
    currency_type: "BTC",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "5.95000000000E-7",
    total_balance_in_irr: "20530.230507330472420986",
    total_balance_in_usdt: "0.033087925391563676",
    updated_at: "2024-06-29T14:45:49.838280",
  },
  {
    account_uuid: "7d27a0d5-c654-401d-87f3-c9db92e33d77",
    available_balance: "0E-18",
    available_balance_in_irr: "0E-18",
    available_balance_in_usdt: "0E-18",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-11-26T11:04:43.945922",
    currency_type: "SHIB",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "0E-18",
    total_balance_in_irr: "0E-18",
    total_balance_in_usdt: "0E-18",
    updated_at: "2023-11-25T13:23:57.864838",
  },
  {
    account_uuid: "3e75ff92-6414-400c-8335-64cb58168464",
    available_balance: "0E-18",
    available_balance_in_irr: "0E-18",
    available_balance_in_usdt: "0E-18",
    blocked_balance: "0E-18",
    blocked_balance_in_irr: "0E-18",
    blocked_balance_in_usdt: "0E-18",
    created_at: "2023-11-27T13:09:38.200367",
    currency_type: "BNB",
    customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
    total_balance: "0E-18",
    total_balance_in_irr: "0E-18",
    total_balance_in_usdt: "0E-18",
    updated_at: "2023-11-25T13:23:57.864838",
  },
];

const marketItems = [
  {
    market_config_uuid: "67955968-7e3e-45f7-926a-5fb01d710840",
    market_type: {
      code: "USDT_IRR",
      base_currency_type: "USDT",
      quote_currency_type: "IRR",
    },
    tick_size: "10.000000000000000000",
    amount_step_size: "0.010000000000000000",
    minimum_limit_order_value: "2000000.000000000000000000",
    maximum_limit_order_value: "10000000000.000000000000000000",
    market_order_price_threshold_percentage: "1.000000000000000000",
    display_position: 1,
    status_type: "ACTIVE",
    created_at: "2023-10-30T12:58:15.870668",
    updated_at: "2023-10-30T12:58:15.870668",
  },
  {
    market_config_uuid: "5fb03074-d283-4925-9f96-9e36845c9bfe",
    market_type: {
      code: "BTC_USDT",
      base_currency_type: "BTC",
      quote_currency_type: "USDT",
    },
    tick_size: "0.010000000000000000",
    amount_step_size: "0.000001000000000000",
    minimum_limit_order_value: "1.000000000000000000",
    maximum_limit_order_value: "1000000.000000000000000000",
    market_order_price_threshold_percentage: "0.500000000000000000",
    display_position: 2,
    status_type: "ACTIVE",
    created_at: "2023-10-30T12:58:15.870668",
    updated_at: "2023-10-30T12:58:15.870668",
  },
  {
    market_config_uuid: "5ccfd04a-8d73-4bb9-aead-65aaa25b798d",
    market_type: {
      code: "BTC_IRR",
      base_currency_type: "BTC",
      quote_currency_type: "IRR",
    },
    tick_size: "10.000000000000000000",
    amount_step_size: "0.000001000000000000",
    minimum_limit_order_value: "2000000.000000000000000000",
    maximum_limit_order_value: "10000000000.000000000000000000",
    market_order_price_threshold_percentage: "0.500000000000000000",
    display_position: 3,
    status_type: "ACTIVE",
    created_at: "2023-10-30T12:58:15.870668",
    updated_at: "2023-10-30T12:58:15.870668",
  },
  {
    market_config_uuid: "de415674-e927-417b-9959-f79558ade692",
    market_type: {
      code: "ETH_USDT",
      base_currency_type: "ETH",
      quote_currency_type: "USDT",
    },
    tick_size: "0.010000000000000000",
    amount_step_size: "0.000010000000000000",
    minimum_limit_order_value: "1.000000000000000000",
    maximum_limit_order_value: "1000000.000000000000000000",
    market_order_price_threshold_percentage: "0.500000000000000000",
    display_position: 4,
    status_type: "ACTIVE",
    created_at: "2023-10-30T12:58:15.870668",
    updated_at: "2023-10-30T12:58:15.870668",
  },
  {
    market_config_uuid: "d49fd8c2-af9d-42a5-91f7-7c5fdc741c16",
    market_type: {
      code: "ETH_IRR",
      base_currency_type: "ETH",
      quote_currency_type: "IRR",
    },
    tick_size: "10.000000000000000000",
    amount_step_size: "0.000010000000000000",
    minimum_limit_order_value: "2000000.000000000000000000",
    maximum_limit_order_value: "10000000000.000000000000000000",
    market_order_price_threshold_percentage: "0.500000000000000000",
    display_position: 5,
    status_type: "ACTIVE",
    created_at: "2023-10-30T12:58:15.870668",
    updated_at: "2023-10-30T12:58:15.870668",
  },
];

const currencyItems = [
  {
    code: "ADA",
    english_name: "Cardano",
    persian_name: "کاردانو",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/ADA/ADA.png",
    precision: "0.01",
  },
  {
    code: "BNB",
    english_name: "BNB",
    persian_name: "بایننس کوین",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/BNB/BNB.png",
    precision: "0.0001",
  },
  {
    code: "BTC",
    english_name: "Bitcoin",
    persian_name: "بیت‌کوین",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/BTC/BTC.png",
    precision: "1E-8",
  },
  {
    code: "DOGE",
    english_name: "Doge",
    persian_name: "دوج‌کوین",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/DOGE/DOGE.png",
    precision: "0.001",
  },
  {
    code: "ETH",
    english_name: "Ethereum",
    persian_name: "اتریوم",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/ETH/ETH.png",
    precision: "0.000001",
  },
  {
    code: "FTM",
    english_name: "Fantom",
    persian_name: "فانتوم",
    can_be_quote_currency: false,
    logo_path: "media/static/currency/logos/FTM/FTM.png",
    precision: "0.001",
  },
  {
    code: "IRR",
    english_name: "Rial",
    persian_name: "ریال",
    can_be_quote_currency: true,
    logo_path: "media/static/currency/logos/IRR/IRR.png",
    precision: "1",
  },
];

describe("filterItems", () => {
  it("should filter account items by currency_type", () => {
    const filtered = filterItems(accountItems, "USDT");
    expect(filtered).toEqual([
      {
        account_uuid: "39ed0063-774f-4d75-ae80-8b1fed2efbe9",
        available_balance: "0.001772969500000000",
        available_balance_in_irr: "1100.083250512500000000",
        available_balance_in_usdt: "0.001772969500000000",
        blocked_balance: "0E-18",
        blocked_balance_in_irr: "0E-18",
        blocked_balance_in_usdt: "0E-18",
        created_at: "2023-10-22T09:41:25.306658",
        currency_type: "USDT",
        customer_uuid: "4f184f70-e261-40a7-9471-7176ba2edd94",
        total_balance: "0.001772969500000000",
        total_balance_in_irr: "1100.083250512500000000",
        total_balance_in_usdt: "0.001772969500000000",
        updated_at: "2024-06-30T14:06:50.964728",
      },
    ]);
  });

  it("should return all account items if filter value is empty", () => {
    const filtered = filterItems(accountItems, "");
    expect(filtered).toEqual(accountItems);
  });

  it("should filter marketItems by market type code", () => {
    const filtered = filterItems(marketItems, "BTC_USDT");
    expect(filtered).toEqual([
      {
        market_config_uuid: "5fb03074-d283-4925-9f96-9e36845c9bfe",
        market_type: {
          code: "BTC_USDT",
          base_currency_type: "BTC",
          quote_currency_type: "USDT",
        },
        tick_size: "0.010000000000000000",
        amount_step_size: "0.000001000000000000",
        minimum_limit_order_value: "1.000000000000000000",
        maximum_limit_order_value: "1000000.000000000000000000",
        market_order_price_threshold_percentage: "0.500000000000000000",
        display_position: 2,
        status_type: "ACTIVE",
        created_at: "2023-10-30T12:58:15.870668",
        updated_at: "2023-10-30T12:58:15.870668",
      },
    ]);
  });

  it("should filter marketItems by market type code lowercase", () => {
    const filtered = filterItems(marketItems, "btc_usdt");
    expect(filtered).toEqual([
      {
        market_config_uuid: "5fb03074-d283-4925-9f96-9e36845c9bfe",
        market_type: {
          code: "BTC_USDT",
          base_currency_type: "BTC",
          quote_currency_type: "USDT",
        },
        tick_size: "0.010000000000000000",
        amount_step_size: "0.000001000000000000",
        minimum_limit_order_value: "1.000000000000000000",
        maximum_limit_order_value: "1000000.000000000000000000",
        market_order_price_threshold_percentage: "0.500000000000000000",
        display_position: 2,
        status_type: "ACTIVE",
        created_at: "2023-10-30T12:58:15.870668",
        updated_at: "2023-10-30T12:58:15.870668",
      },
    ]);
  });

  it("should filter marketItems by market type base_currency_type", () => {
    const filtered = filterItems(marketItems, "BTC");
    expect(filtered).toEqual([
      {
        market_config_uuid: "5fb03074-d283-4925-9f96-9e36845c9bfe",
        market_type: {
          code: "BTC_USDT",
          base_currency_type: "BTC",
          quote_currency_type: "USDT",
        },
        tick_size: "0.010000000000000000",
        amount_step_size: "0.000001000000000000",
        minimum_limit_order_value: "1.000000000000000000",
        maximum_limit_order_value: "1000000.000000000000000000",
        market_order_price_threshold_percentage: "0.500000000000000000",
        display_position: 2,
        status_type: "ACTIVE",
        created_at: "2023-10-30T12:58:15.870668",
        updated_at: "2023-10-30T12:58:15.870668",
      },
      {
        market_config_uuid: "5ccfd04a-8d73-4bb9-aead-65aaa25b798d",
        market_type: {
          code: "BTC_IRR",
          base_currency_type: "BTC",
          quote_currency_type: "IRR",
        },
        tick_size: "10.000000000000000000",
        amount_step_size: "0.000001000000000000",
        minimum_limit_order_value: "2000000.000000000000000000",
        maximum_limit_order_value: "10000000000.000000000000000000",
        market_order_price_threshold_percentage: "0.500000000000000000",
        display_position: 3,
        status_type: "ACTIVE",
        created_at: "2023-10-30T12:58:15.870668",
        updated_at: "2023-10-30T12:58:15.870668",
      },
    ]);
  });

  it("should filter currencyItems by code", () => {
    const filtered = filterItems(currencyItems, "btc");
    expect(filtered).toEqual([
      {
        code: "BTC",
        english_name: "Bitcoin",
        persian_name: "بیت‌کوین",
        can_be_quote_currency: false,
        logo_path: "media/static/currency/logos/BTC/BTC.png",
        precision: "1E-8",
      },
    ]);
  });

  it("should filter currencyItems by english_name", () => {
    const filtered = filterItems(currencyItems, "bitcoin");
    expect(filtered).toEqual([
      {
        code: "BTC",
        english_name: "Bitcoin",
        persian_name: "بیت‌کوین",
        can_be_quote_currency: false,
        logo_path: "media/static/currency/logos/BTC/BTC.png",
        precision: "1E-8",
      },
    ]);
  });

  it("should filter currencyItems by persian_name", () => {
    const filtered = filterItems(currencyItems, "بیت‌کوین");
    expect(filtered).toEqual([
      {
        code: "BTC",
        english_name: "Bitcoin",
        persian_name: "بیت‌کوین",
        can_be_quote_currency: false,
        logo_path: "media/static/currency/logos/BTC/BTC.png",
        precision: "1E-8",
      },
    ]);
  });

  it("should return an empty array if no items match", () => {
    const filtered = filterItems(currencyItems, "Non-existent");
    expect(filtered).toEqual([]);
  });
});
