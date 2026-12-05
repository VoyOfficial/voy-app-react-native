import React from 'react';
import { useTheme } from 'styled-components/native';
import { ImageGallery } from '@georstat/react-native-image-gallery';

type Props = {
  images: Array<{ id: number; url: string }>;
  isOpen: boolean;
  close: () => void;
};

const ImagesGallery = ({ images, isOpen, close }: Props) => {
  const theme = useTheme();

  return (
    <ImageGallery
      close={close}
      isOpen={isOpen}
      images={images}
      thumbColor={theme.colors.themeColors.icon.star}
    />
  );
};

export default ImagesGallery;
