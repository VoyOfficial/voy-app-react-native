import React from 'react';
import { ActivityIndicator } from 'react-native';
import { useTheme } from 'styled-components/native';
import { Container } from './styles';

const Loading = () => {
  const theme = useTheme();

  return (
    <Container testID="loading_container_id" accessibilityRole="progressbar">
      <ActivityIndicator
        testID="loading_animation_id"
        accessibilityLabel="Carregando"
        size={'large'}
        color={theme.colors.themeColors.primary.dark}
      />
    </Container>
  );
};

export default Loading;
