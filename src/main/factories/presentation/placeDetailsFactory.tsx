import React from 'react';
import { RouteProp } from '@react-navigation/native';
import { apiEndpoints } from '~/core';
import { PlaceModel } from '~/domain/models';
import { AxiosAdapter } from '~/infra/http';
import { Routes } from '~/main/navigation';
import { formatShortLocation } from '~/data/helpers';
import { RemoteGetPlaceDetails } from '~/data/useCases';
import { FirebaseAnalyticsAdapter } from '~/infra/analytics';
import {
  PlaceDetails,
  usePlaceDetails,
} from '../../../../src/presentation/placeDetails';
import { StackParams } from '../../../../src/main/navigation/navigation';

type Props = {
  route: RouteProp<StackParams, Routes>;
  navigation: any;
};

const hasPlace = (
  params: { place?: PlaceModel } | { by: string },
): params is { place: PlaceModel } => {
  return (params as { place: PlaceModel }).place !== undefined;
};

const getPlace = (
  route: RouteProp<StackParams, Routes>,
): PlaceModel | undefined => {
  if (route.params && hasPlace(route.params)) {
    return route.params.place;
  }

  return undefined;
};

const PlaceDetailsFactory = ({ route }: Props) => {
  const place = getPlace(route);
  const placeId = place ? String(place.id) : '';

  const getPlaceDetails = new RemoteGetPlaceDetails(
    apiEndpoints.places(),
    new AxiosAdapter(),
    new FirebaseAnalyticsAdapter(),
  );

  const viewModel = usePlaceDetails({
    id: placeId,
    getPlaceDetails,
    initialPlace: place
      ? {
          location: formatShortLocation(place.location),
          myDistanceOfLocal: place.myDistanceOfLocal,
        }
      : undefined,
  });

  return <PlaceDetails {...viewModel} />;
};

export default PlaceDetailsFactory;
