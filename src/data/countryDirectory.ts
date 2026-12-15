import type { Country } from "@/types/delegate";

export const countryDirectory: Country[] = [
  { id: "us", officialName: "United States", alpha2: "US", alpha3: "USA", flagIdentifier: "🇺🇸", region: "Americas" },
  { id: "gb", officialName: "United Kingdom", alpha2: "GB", alpha3: "GBR", flagIdentifier: "🇬🇧", region: "Europe" },
  { id: "fr", officialName: "France", alpha2: "FR", alpha3: "FRA", flagIdentifier: "🇫🇷", region: "Europe" },
  { id: "ru", officialName: "Russian Federation", alpha2: "RU", alpha3: "RUS", flagIdentifier: "🇷🇺", region: "Europe" },
  { id: "cn", officialName: "China", alpha2: "CN", alpha3: "CHN", flagIdentifier: "🇨🇳", region: "Asia" },
  { id: "jp", officialName: "Japan", alpha2: "JP", alpha3: "JPN", flagIdentifier: "🇯🇵", region: "Asia" },
  { id: "br", officialName: "Brazil", alpha2: "BR", alpha3: "BRA", flagIdentifier: "🇧🇷", region: "Americas" },
  { id: "in", officialName: "India", alpha2: "IN", alpha3: "IND", flagIdentifier: "🇮🇳", region: "Asia" },
  { id: "au", officialName: "Australia", alpha2: "AU", alpha3: "AUS", flagIdentifier: "🇦🇺", region: "Oceania" },
  { id: "za", officialName: "South Africa", alpha2: "ZA", alpha3: "ZAF", flagIdentifier: "🇿🇦", region: "Africa" },
  { id: "mx", officialName: "Mexico", alpha2: "MX", alpha3: "MEX", flagIdentifier: "🇲🇽", region: "Americas" },
  { id: "ke", officialName: "Kenya", alpha2: "KE", alpha3: "KEN", flagIdentifier: "🇰🇪", region: "Africa" },
  { id: "de", officialName: "Germany", alpha2: "DE", alpha3: "DEU", flagIdentifier: "🇩🇪", region: "Europe" },
  { id: "eg", officialName: "Egypt", alpha2: "EG", alpha3: "EGY", flagIdentifier: "🇪🇬", region: "Africa" },
  { id: "ng", officialName: "Nigeria", alpha2: "NG", alpha3: "NGA", flagIdentifier: "🇳🇬", region: "Africa" },
  { id: "ca", officialName: "Canada", alpha2: "CA", alpha3: "CAN", flagIdentifier: "🇨🇦", region: "Americas" },
  { id: "kr", officialName: "Republic of Korea", alpha2: "KR", alpha3: "KOR", flagIdentifier: "🇰🇷", region: "Asia" },
  { id: "sa", officialName: "Saudi Arabia", alpha2: "SA", alpha3: "SAU", flagIdentifier: "🇸🇦", region: "Asia" },
  { id: "ae", officialName: "United Arab Emirates", alpha2: "AE", alpha3: "ARE", flagIdentifier: "🇦🇪", region: "Asia" },
  { id: "ar", officialName: "Argentina", alpha2: "AR", alpha3: "ARG", flagIdentifier: "🇦🇷", region: "Americas" },
  { id: "co", officialName: "Colombia", alpha2: "CO", alpha3: "COL", flagIdentifier: "🇨🇴", region: "Americas" },
  { id: "cl", officialName: "Chile", alpha2: "CL", alpha3: "CHL", flagIdentifier: "🇨🇱", region: "Americas" },
  { id: "pe", officialName: "Peru", alpha2: "PE", alpha3: "PER", flagIdentifier: "🇵🇪", region: "Americas" },
  { id: "es", officialName: "Spain", alpha2: "ES", alpha3: "ESP", flagIdentifier: "🇪🇸", region: "Europe" },
  { id: "it", officialName: "Italy", alpha2: "IT", alpha3: "ITA", flagIdentifier: "🇮🇹", region: "Europe" },
  { id: "nl", officialName: "Netherlands", alpha2: "NL", alpha3: "NLD", flagIdentifier: "🇳🇱", region: "Europe" },
  { id: "se", officialName: "Sweden", alpha2: "SE", alpha3: "SWE", flagIdentifier: "🇸🇪", region: "Europe" },
  { id: "tr", officialName: "Türkiye", alpha2: "TR", alpha3: "TUR", flagIdentifier: "🇹🇷", region: "Asia" },
  { id: "ua", officialName: "Ukraine", alpha2: "UA", alpha3: "UKR", flagIdentifier: "🇺🇦", region: "Europe" },
  { id: "pk", officialName: "Pakistan", alpha2: "PK", alpha3: "PAK", flagIdentifier: "🇵🇰", region: "Asia" },
  { id: "bd", officialName: "Bangladesh", alpha2: "BD", alpha3: "BGD", flagIdentifier: "🇧🇩", region: "Asia" },
  { id: "et", officialName: "Ethiopia", alpha2: "ET", alpha3: "ETH", flagIdentifier: "🇪🇹", region: "Africa" },
  { id: "gh", officialName: "Ghana", alpha2: "GH", alpha3: "GHA", flagIdentifier: "🇬🇭", region: "Africa" },
  { id: "dz", officialName: "Algeria", alpha2: "DZ", alpha3: "DZA", flagIdentifier: "🇩🇿", region: "Africa" },
  { id: "ma", officialName: "Morocco", alpha2: "MA", alpha3: "MAR", flagIdentifier: "🇲🇦", region: "Africa" },
  { id: "nz", officialName: "New Zealand", alpha2: "NZ", alpha3: "NZL", flagIdentifier: "🇳🇿", region: "Oceania" },
  { id: "no", officialName: "Norway", alpha2: "NO", alpha3: "NOR", flagIdentifier: "🇳🇴", region: "Europe" },
  { id: "sg", officialName: "Singapore", alpha2: "SG", alpha3: "SGP", flagIdentifier: "🇸🇬", region: "Asia" },
  { id: "id", officialName: "Indonesia", alpha2: "ID", alpha3: "IDN", flagIdentifier: "🇮🇩", region: "Asia" },
  { id: "ph", officialName: "Philippines", alpha2: "PH", alpha3: "PHL", flagIdentifier: "🇵🇭", region: "Asia" },
  { id: "vn", officialName: "Viet Nam", alpha2: "VN", alpha3: "VNM", flagIdentifier: "🇻🇳", region: "Asia" },
];

export const countryDirectoryById = new Map(
  countryDirectory.map((country) => [country.id, country]),
);

export function searchCountries(query: string): Country[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return countryDirectory;
  return countryDirectory.filter((country) =>
    country.officialName.toLowerCase().includes(normalized) ||
    country.alpha2.toLowerCase().includes(normalized) ||
    country.alpha3.toLowerCase().includes(normalized),
  );
}
