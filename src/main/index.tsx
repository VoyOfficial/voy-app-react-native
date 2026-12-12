import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'mobx-react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import styled, { ThemeProvider } from 'styled-components/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainerRef } from '@react-navigation/native';
import { createAppQueryClient } from '../presentation/cache';
import { themes } from '../presentation/theme/theme';
import Navigation, { StackParams } from './navigation/navigation';
import { Routes, getScreensStack, setTopLevelNavigator } from './navigation';
import stores from './stores';
import '../infra/debug/reactotronConfig';

const queryClient = createAppQueryClient();

type Props = {
  initialRouteName?: keyof StackParams;
  screensStack?: any;
};

const Main: React.FC<Props> = ({
  initialRouteName = Routes.HOME,
  screensStack = getScreensStack(),
}) => {
  return (
    <SafeAreaProvider>
      <WrapperScreen>
        <StatusBar
          barStyle="dark-content"
          backgroundColor="transparent"
          translucent
        />
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={themes.light}>
            <Provider {...stores}>
              <Navigation
                setNavigationTop={(
                  navigationRef: NavigationContainerRef<any>,
                ) => setTopLevelNavigator(navigationRef)}
                initialRouteName={initialRouteName}
                screensStack={screensStack}
              />
            </Provider>
          </ThemeProvider>
        </QueryClientProvider>
      </WrapperScreen>
    </SafeAreaProvider>
  );
};

const WrapperScreen = styled.View`
  flex: 1;
`;

export default Main;
