import { formatBase64Image } from './formatBase64Image';

const MAX_REVIEW_PROFILE_PHOTOS = 3;

const toImageUri = (value: string): string => {
  if (!value) {
    return '';
  }

  if (value.startsWith('http') || value.startsWith('data:')) {
    return value;
  }

  return formatBase64Image(value);
};

const fromPhotoEntry = (photo: unknown): string => {
  if (typeof photo === 'string') {
    return toImageUri(photo);
  }

  if (!photo || typeof photo !== 'object') {
    return '';
  }

  const entry = photo as {
    imageBase64?: string;
    url?: string;
    photoUri?: string;
  };

  return toImageUri(entry.url || entry.photoUri || entry.imageBase64 || '');
};

const fromReviewEntry = (review: unknown): string => {
  if (!review || typeof review !== 'object') {
    return '';
  }

  const entry = review as {
    profilePhotoUrl?: string;
    photo?: string;
    authorAttribution?: { photoUri?: string };
  };

  return toImageUri(
    entry.profilePhotoUrl ||
      entry.authorAttribution?.photoUri ||
      entry.photo ||
      '',
  );
};

export const mapReviewProfilePhotos = (data: {
  photoOfReviewProfiles?: unknown;
  reviews?: unknown;
}): Array<string> => {
  if (Array.isArray(data.photoOfReviewProfiles)) {
    return data.photoOfReviewProfiles
      .map(fromPhotoEntry)
      .filter(Boolean)
      .slice(0, MAX_REVIEW_PROFILE_PHOTOS);
  }

  if (Array.isArray(data.reviews)) {
    return data.reviews
      .map(fromReviewEntry)
      .filter(Boolean)
      .slice(0, MAX_REVIEW_PROFILE_PHOTOS);
  }

  return [];
};
