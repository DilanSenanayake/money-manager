namespace Ledgerly.Api.Models;

public static class AccountTypes
{
    public const string Cash = "cash";
    public const string Checking = "checking";
    public const string Savings = "savings";
    public const string Credit = "credit";

    public static readonly HashSet<string> All =
    [
        Cash, Checking, Savings, Credit
    ];
}

public static class CategoryTypes
{
    public const string Income = "income";
    public const string Expense = "expense";

    public static readonly HashSet<string> All = [Income, Expense];
}

public static class TransactionTypes
{
    public const string Income = "income";
    public const string Expense = "expense";
    public const string Transfer = "transfer";

    public static readonly HashSet<string> All = [Income, Expense, Transfer];
}

public static class RecurringFrequencies
{
    public const string Weekly = "weekly";
    public const string Monthly = "monthly";
    public const string Yearly = "yearly";

    public static readonly HashSet<string> All = [Weekly, Monthly, Yearly];
}

public static class Currencies
{
    /// <summary>Common circulating ISO 4217 codes (national and regional), alphabetical.</summary>
    public static readonly string[] Codes =
    [
        "AED", "AFN", "ALL", "AMD", "ANG", "AOA", "ARS", "AUD", "AWG", "AZN",
        "BAM", "BBD", "BDT", "BGN", "BHD", "BIF", "BMD", "BND", "BOB", "BRL",
        "BSD", "BTN", "BWP", "BYN", "BZD", "CAD", "CDF", "CHF", "CLP", "CNY",
        "COP", "CRC", "CUP", "CVE", "CZK", "DJF", "DKK", "DOP", "DZD", "EGP",
        "ERN", "ETB", "EUR", "FJD", "FKP", "GBP", "GEL", "GHS", "GIP", "GMD",
        "GNF", "GTQ", "GYD", "HKD", "HNL", "HTG", "HUF", "IDR", "ILS", "INR",
        "IQD", "IRR", "ISK", "JMD", "JOD", "JPY", "KES", "KGS", "KHR", "KMF",
        "KRW", "KWD", "KYD", "KZT", "LAK", "LBP", "LKR", "LRD", "LSL", "LYD",
        "MAD", "MDL", "MGA", "MKD", "MMK", "MNT", "MOP", "MRU", "MUR", "MVR",
        "MWK", "MXN", "MYR", "MZN", "NAD", "NGN", "NIO", "NOK", "NPR", "NZD",
        "OMR", "PAB", "PEN", "PGK", "PHP", "PKR", "PLN", "PYG", "QAR", "RON",
        "RSD", "RUB", "RWF", "SAR", "SBD", "SCR", "SDG", "SEK", "SGD", "SHP",
        "SLE", "SOS", "SRD", "SSP", "STN", "SYP", "SZL", "THB", "TJS", "TMT",
        "TND", "TOP", "TRY", "TTD", "TWD", "TZS", "UAH", "UGX", "USD", "UYU",
        "UZS", "VES", "VND", "VUV", "WST", "XAF", "XCD", "XOF", "XPF", "YER",
        "ZAR", "ZMW", "ZWL",
    ];

    public static readonly HashSet<string> All = new(Codes, StringComparer.Ordinal);

    /// <summary>ISO 4217 currencies with 0 minor units.</summary>
    private static readonly HashSet<string> ZeroMinor =
    [
        "BIF", "CLP", "DJF", "GNF", "ISK", "JPY", "KMF", "KRW", "PYG", "RWF",
        "UGX", "VND", "VUV", "XAF", "XOF", "XPF",
    ];

    /// <summary>ISO 4217 currencies with 3 minor units.</summary>
    private static readonly HashSet<string> ThreeMinor =
    [
        "BHD", "IQD", "JOD", "KWD", "LYD", "OMR", "TND",
    ];

    public static int MinorUnits(string? currency)
    {
        var code = (currency ?? "").Trim().ToUpperInvariant();
        if (ZeroMinor.Contains(code)) return 0;
        if (ThreeMinor.Contains(code)) return 3;
        return 2;
    }
}
