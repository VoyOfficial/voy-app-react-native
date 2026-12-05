import React from 'react';
import { useTheme } from 'styled-components/native';
import Icon from '../../assets/fonts/Voy';
import {
  Container,
  ErrorMessage,
  ErrorTitle,
  MessageWrapper,
  RetryButton,
  RetryButtonLabel,
} from './styles';

export type ErrorContent = {
  title: string;
  message: string;
};

type Props = {
  content: ErrorContent;
  tryAgain: () => void;
};

const DEFAULT_ERROR_TITLE = 'Aaaah não';
const DEFAULT_ERROR_MESSAGE = 'Parece que tivemos um imprevito.';

const Error = ({ content, tryAgain }: Props) => {
  const theme = useTheme();
  const hasCustomContent = Boolean(content.title && content.message);
  const title = hasCustomContent ? content.title : DEFAULT_ERROR_TITLE;
  const message = hasCustomContent ? content.message : DEFAULT_ERROR_MESSAGE;

  return (
    <Container testID="error_container_id" accessibilityRole="alert">
      <Icon
        testID="sad_icon_id"
        name="sad"
        size={46}
        color={theme.colors.themeColors.icon.positive}
      />
      <MessageWrapper>
        <ErrorTitle>{title}</ErrorTitle>
        <ErrorMessage>{message}</ErrorMessage>
      </MessageWrapper>
      <RetryButton
        testID="button_try_again_id"
        accessibilityRole="button"
        accessibilityLabel="Tente novamente"
        onPress={tryAgain}
      >
        <RetryButtonLabel>{'Tente novamente'}</RetryButtonLabel>
      </RetryButton>
    </Container>
  );
};

export default Error;
