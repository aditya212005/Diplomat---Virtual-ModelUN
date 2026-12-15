interface CountryFlagProps {
  flag: string;
  countryName: string;
  size?: "small" | "medium" | "large";
}

export function CountryFlag({ flag, countryName, size = "medium" }: CountryFlagProps) {
  return (
    <span className={`country-flag country-flag-${size}`} role="img" aria-label={`${countryName} flag`}>
      {flag}
    </span>
  );
}
