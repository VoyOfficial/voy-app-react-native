import { mapReviewProfilePhotos } from '~/data/helpers';

describe('Data: mapReviewProfilePhotos', () => {
  test('should map string photo urls and keep only the first three', () => {
    const photos = mapReviewProfilePhotos({
      photoOfReviewProfiles: [
        'https://example.com/1.jpg',
        'https://example.com/2.jpg',
        'https://example.com/3.jpg',
        'https://example.com/4.jpg',
      ],
    });

    expect(photos).toEqual([
      'https://example.com/1.jpg',
      'https://example.com/2.jpg',
      'https://example.com/3.jpg',
    ]);
  });

  test('should map reviews profile photos when photoOfReviewProfiles is absent', () => {
    const photos = mapReviewProfilePhotos({
      reviews: [
        { profilePhotoUrl: 'https://example.com/a.jpg' },
        { authorAttribution: { photoUri: 'https://example.com/b.jpg' } },
        { photo: 'https://example.com/c.jpg' },
      ],
    });

    expect(photos).toEqual([
      'https://example.com/a.jpg',
      'https://example.com/b.jpg',
      'https://example.com/c.jpg',
    ]);
  });

  test('should return an empty list when no review photos are available', () => {
    expect(mapReviewProfilePhotos({})).toEqual([]);
  });
});
