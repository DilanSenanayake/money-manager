import 'package:intl/intl.dart';

const _currencyLocales = <String, String>{
  'AED': 'ar_AE',
  'AFN': 'fa_AF',
  'ALL': 'sq_AL',
  'AMD': 'hy_AM',
  'ANG': 'nl_CW',
  'AOA': 'pt_AO',
  'ARS': 'es_AR',
  'AUD': 'en_AU',
  'AWG': 'nl_AW',
  'AZN': 'az_AZ',
  'BAM': 'bs_BA',
  'BBD': 'en_BB',
  'BDT': 'bn_BD',
  'BGN': 'bg_BG',
  'BHD': 'ar_BH',
  'BIF': 'fr_BI',
  'BMD': 'en_BM',
  'BND': 'ms_BN',
  'BOB': 'es_BO',
  'BRL': 'pt_BR',
  'BSD': 'en_BS',
  'BTN': 'dz_BT',
  'BWP': 'en_BW',
  'BYN': 'be_BY',
  'BZD': 'en_BZ',
  'CAD': 'en_CA',
  'CDF': 'fr_CD',
  'CHF': 'de_CH',
  'CLP': 'es_CL',
  'CNY': 'zh_CN',
  'COP': 'es_CO',
  'CRC': 'es_CR',
  'CUP': 'es_CU',
  'CVE': 'pt_CV',
  'CZK': 'cs_CZ',
  'DJF': 'fr_DJ',
  'DKK': 'da_DK',
  'DOP': 'es_DO',
  'DZD': 'ar_DZ',
  'EGP': 'ar_EG',
  'ERN': 'ti_ER',
  'ETB': 'am_ET',
  'EUR': 'de_DE',
  'FJD': 'en_FJ',
  'FKP': 'en_FK',
  'GBP': 'en_GB',
  'GEL': 'ka_GE',
  'GHS': 'en_GH',
  'GIP': 'en_GI',
  'GMD': 'en_GM',
  'GNF': 'fr_GN',
  'GTQ': 'es_GT',
  'GYD': 'en_GY',
  'HKD': 'zh_HK',
  'HNL': 'es_HN',
  'HTG': 'fr_HT',
  'HUF': 'hu_HU',
  'IDR': 'id_ID',
  'ILS': 'he_IL',
  'INR': 'en_IN',
  'IQD': 'ar_IQ',
  'IRR': 'fa_IR',
  'ISK': 'is_IS',
  'JMD': 'en_JM',
  'JOD': 'ar_JO',
  'JPY': 'ja_JP',
  'KES': 'en_KE',
  'KGS': 'ky_KG',
  'KHR': 'km_KH',
  'KMF': 'ar_KM',
  'KRW': 'ko_KR',
  'KWD': 'ar_KW',
  'KYD': 'en_KY',
  'KZT': 'kk_KZ',
  'LAK': 'lo_LA',
  'LBP': 'ar_LB',
  'LKR': 'en_LK',
  'LRD': 'en_LR',
  'LSL': 'en_LS',
  'LYD': 'ar_LY',
  'MAD': 'ar_MA',
  'MDL': 'ro_MD',
  'MGA': 'fr_MG',
  'MKD': 'mk_MK',
  'MMK': 'my_MM',
  'MNT': 'mn_MN',
  'MOP': 'zh_MO',
  'MRU': 'ar_MR',
  'MUR': 'en_MU',
  'MVR': 'dv_MV',
  'MWK': 'en_MW',
  'MXN': 'es_MX',
  'MYR': 'ms_MY',
  'MZN': 'pt_MZ',
  'NAD': 'en_NA',
  'NGN': 'en_NG',
  'NIO': 'es_NI',
  'NOK': 'nb_NO',
  'NPR': 'ne_NP',
  'NZD': 'en_NZ',
  'OMR': 'ar_OM',
  'PAB': 'es_PA',
  'PEN': 'es_PE',
  'PGK': 'en_PG',
  'PHP': 'en_PH',
  'PKR': 'ur_PK',
  'PLN': 'pl_PL',
  'PYG': 'es_PY',
  'QAR': 'ar_QA',
  'RON': 'ro_RO',
  'RSD': 'sr_RS',
  'RUB': 'ru_RU',
  'RWF': 'rw_RW',
  'SAR': 'ar_SA',
  'SBD': 'en_SB',
  'SCR': 'en_SC',
  'SDG': 'ar_SD',
  'SEK': 'sv_SE',
  'SGD': 'en_SG',
  'SHP': 'en_SH',
  'SLE': 'en_SL',
  'SOS': 'so_SO',
  'SRD': 'nl_SR',
  'SSP': 'en_SS',
  'STN': 'pt_ST',
  'SYP': 'ar_SY',
  'SZL': 'en_SZ',
  'THB': 'th_TH',
  'TJS': 'tg_TJ',
  'TMT': 'tk_TM',
  'TND': 'ar_TN',
  'TOP': 'to_TO',
  'TRY': 'tr_TR',
  'TTD': 'en_TT',
  'TWD': 'zh_TW',
  'TZS': 'sw_TZ',
  'UAH': 'uk_UA',
  'UGX': 'en_UG',
  'USD': 'en_US',
  'UYU': 'es_UY',
  'UZS': 'uz_UZ',
  'VES': 'es_VE',
  'VND': 'vi_VN',
  'VUV': 'bi_VU',
  'WST': 'sm_WS',
  'XAF': 'fr_CM',
  'XCD': 'en_AG',
  'XOF': 'fr_SN',
  'XPF': 'fr_PF',
  'YER': 'ar_YE',
  'ZAR': 'en_ZA',
  'ZMW': 'en_ZM',
  'ZWL': 'en_ZW',
};

const _zeroDecimal = {
  'BIF',
  'CLP',
  'DJF',
  'GNF',
  'ISK',
  'JPY',
  'KMF',
  'KRW',
  'PYG',
  'RWF',
  'UGX',
  'VND',
  'VUV',
  'XAF',
  'XOF',
  'XPF',
};

const _threeDecimal = {
  'BHD',
  'IQD',
  'JOD',
  'KWD',
  'LYD',
  'OMR',
  'TND',
};

int currencyFractionDigits(String currency) {
  final code = currency.toUpperCase();
  if (_zeroDecimal.contains(code)) return 0;
  if (_threeDecimal.contains(code)) return 3;
  return 2;
}

String formatMoney(num amount, [String currency = 'USD']) {
  final code = currency.toUpperCase();
  final locale = _currencyLocales[code] ?? 'en_US';
  final digits = currencyFractionDigits(code);
  try {
    return NumberFormat.currency(
      locale: locale,
      symbol: _symbolFor(code),
      decimalDigits: digits,
    ).format(amount);
  } catch (_) {
    return '${amount.toStringAsFixed(digits)} $code';
  }
}

String _symbolFor(String currency) {
  switch (currency) {
    case 'USD':
      return '\$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    case 'JPY':
    case 'CNY':
      return '¥';
    case 'INR':
      return '₹';
    case 'LKR':
      return 'Rs ';
    case 'KRW':
      return '₩';
    case 'THB':
      return '฿';
    case 'TRY':
      return '₺';
    case 'RUB':
      return '₽';
    case 'UAH':
      return '₴';
    case 'NGN':
      return '₦';
    case 'PHP':
      return '₱';
    case 'VND':
      return '₫';
    case 'ILS':
      return '₪';
    default:
      return '$currency ';
  }
}

String budgetStatus(num spent, num limit) {
  if (limit <= 0) return 'none';
  final ratio = spent / limit;
  if (ratio >= 1) return 'over';
  if (ratio >= 0.8) return 'warn';
  return 'ok';
}
