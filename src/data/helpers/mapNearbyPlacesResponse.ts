export type NearbyPlacesResponseBody = {
  places: unknown[];
  nextPageToken?: string;
};

export const mapNearbyPlacesResponse = (
  body: unknown,
): NearbyPlacesResponseBody => {
  if (Array.isArray(body)) {
    return { places: body };
  }

  const response = body as {
    places?: unknown[];
    data?: unknown[];
    nextPageToken?: string | null;
  } | null;

  if (!response) {
    return { places: [] };
  }

  const places = Array.isArray(response.places)
    ? response.places
    : Array.isArray(response.data)
    ? response.data
    : [];
  const nextPageToken = response.nextPageToken || undefined;

  return { places, nextPageToken };
};
