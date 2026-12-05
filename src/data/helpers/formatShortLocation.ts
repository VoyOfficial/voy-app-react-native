const hasAlphaToken = (value: string): boolean => /[A-Za-zÀ-ÿ]{2,}/.test(value);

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

  const parts = address
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 3) {
    const cityPart = parts[parts.length - 3];
    const regionPart = parts[parts.length - 2];
    const statePart = regionPart.split(/\s+/)[0];

    if (cityPart && statePart && hasAlphaToken(statePart)) {
      return `${cityPart} - ${statePart}`;
    }
  }

  return address.trim();
};
