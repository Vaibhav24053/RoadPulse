import { useState, useEffect } from 'react';
import { GeolocationCoordinates, LocationError } from './frontend_types';

export function useGeolocation() {
  const [location, setLocation] = useState<GeolocationCoordinates | null>(null);
  const [error, setError] = useState<LocationError | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError({
        code: 0,
        message: 'Geolocation is not supported by your browser',
      });
      setLoading(false);
      return;
    }

    const successCallback = (position: GeolocationPosition) => {
      setLocation({
        latitude: parseFloat(position.coords.latitude.toFixed(6)),
        longitude: parseFloat(position.coords.longitude.toFixed(6)),
      });
      setLoading(false);
    };

    const errorCallback = (error: GeolocationPositionError) => {
      setError({
        code: error.code,
        message: error.message,
      });
      setLoading(false);
    };

    navigator.geolocation.getCurrentPosition(successCallback, errorCallback, {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 0,
    });
  }, []);

  return { location, error, loading };
}
