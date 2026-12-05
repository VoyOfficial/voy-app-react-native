const hasAlphaToken = (value: string): boolean => /[A-Za-zÀ-ÿ]{2,}/.test(value);

const BR_CITY_STATE =
  /([A-Za-zÀ-ÿ][A-Za-zÀ-ÿ\s.'-]*?)\s*-\s*([A-Z]{2})(?:\s*,|$)/;

export const formatShortLocation = (
  address: string,
  city?: string,
  state?: string,
): string => {
  const trimmedCity = city?.trim();
  const trimmedState = state?.trim();

  if (trimmedCity && trimmedState) {
    return `${trimmedCity} - ${trimmedState}`;
  }

  if (trimmedCity) {
    return trimmedCity;
  }

  const trimmedAddress = address.trim();
  if (!trimmedAddress) {
    return '';
  }

  const brMatch = trimmedAddress.match(BR_CITY_STATE);
  if (brMatch) {
    return `${brMatch[1].trim()} - ${brMatch[2]}`;
  }

  const parts = trimmedAddress
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    const cityPart = parts[parts.length - 3];
    const regionPart = parts[parts.length - 2];
    const statePart = regionPart.split(/\s+/)[0];

    if (
      cityPart &&
      statePart &&
      hasAlphaToken(statePart) &&
      !/^\d+$/.test(cityPart)
    ) {
      return `${cityPart} - ${statePart}`;
    }
  }

  return trimmedAddress;
};
