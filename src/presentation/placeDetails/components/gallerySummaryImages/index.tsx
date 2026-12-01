import React from 'react';
import {
  GallerySummaryImage,
  GallerySummaryImageBackground,
  GallerySummaryImageButton,
  GallerySummaryImageShadow,
  MostAvailableNumberOfImages,
  WrapperMostAvailableNumberOfImages,
} from './styles';

const GallerySummaryImages = ({
  images,
  press,
}: {
  images: Array<string>;
  press: (image: string, showInGallery: boolean) => void;
}) => {
  const gallerySummaryImages = [];
  const showMinimalGallerySummary = images.length <= 3;

  if (showMinimalGallerySummary) {
    for (let index = 0; index < images.length; index++) {
      gallerySummaryImages.push(
        <GallerySummaryImageButton
          key={index}
          testID={`gallery_summary_image_button_${index}_id`}
          accessibilityRole="button"
          accessibilityLabel={`Visualizar foto ${index + 1}`}
          onPress={() => press(images[index], false)}
        >
          <GallerySummaryImageShadow
            testID={`gallery_summary_image_shadow_${index}_id`}
          >
            <GallerySummaryImage
              testID={`gallery_summary_image_${index}_id`}
              source={{ uri: images[index] }}
            />
          </GallerySummaryImageShadow>
        </GallerySummaryImageButton>,
      );
    }
  }

  if (!showMinimalGallerySummary) {
    const mostAvailableNumberOfImages = images.length - 4;
    const showMostAvailableNumberOfImages = (index: number) =>
      index === 3 && mostAvailableNumberOfImages > 0;

    for (let index = 0; index < 4; index++) {
      const isOverflowTile = showMostAvailableNumberOfImages(index);
      gallerySummaryImages.push(
        <GallerySummaryImageButton
          key={index}
          testID={`gallery_summary_image_button_${index}_id`}
          accessibilityRole="button"
          accessibilityLabel={
            isOverflowTile
              ? `Abrir galeria com mais ${
                  mostAvailableNumberOfImages + 1
                } fotos`
              : `Visualizar foto ${index + 1}`
          }
          onPress={() => press(images[index], isOverflowTile)}
        >
          <GallerySummaryImageShadow
            testID={`gallery_summary_image_shadow_${index}_id`}
          >
            {isOverflowTile && (
              <>
                <WrapperMostAvailableNumberOfImages>
                  <MostAvailableNumberOfImages testID="most_available_number_of_images_id">
                    {`+${mostAvailableNumberOfImages + 1}`}
                  </MostAvailableNumberOfImages>
                </WrapperMostAvailableNumberOfImages>
                <GallerySummaryImageBackground
                  testID={`gallery_summary_image_background_${index}_id`}
                />
              </>
            )}

            <GallerySummaryImage
              testID={`gallery_summary_image_${index}_id`}
              source={{ uri: images[index] }}
            />
          </GallerySummaryImageShadow>
        </GallerySummaryImageButton>,
      );
    }
  }

  return <>{gallerySummaryImages}</>;
};

export default GallerySummaryImages;
