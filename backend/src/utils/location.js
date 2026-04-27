const CITY_COORDINATES = {
  kathmandu: { latitude: 27.7172, longitude: 85.324, label: "Kathmandu" },
  lalitpur: { latitude: 27.6644, longitude: 85.3188, label: "Lalitpur" },
  bhaktapur: { latitude: 27.671, longitude: 85.4298, label: "Bhaktapur" },
  pokhara: { latitude: 28.2096, longitude: 83.9856, label: "Pokhara" },
  bharatpur: { latitude: 27.6766, longitude: 84.433, label: "Bharatpur" },
  butwal: { latitude: 27.7006, longitude: 83.4484, label: "Butwal" },
  biratnagar: { latitude: 26.4525, longitude: 87.2718, label: "Biratnagar" },
  hetauda: { latitude: 27.4284, longitude: 85.0322, label: "Hetauda" },
  janakpur: { latitude: 26.7288, longitude: 85.925, label: "Janakpur" },
  dharan: { latitude: 26.812, longitude: 87.2832, label: "Dharan" },
  nepalgunj: { latitude: 28.05, longitude: 81.6167, label: "Nepalgunj" },
};

const normalizeLocation = (value = "") => value.trim().toLowerCase();

const parseCoordinate = (value) => {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  const parsedValue = Number(value);
  return Number.isFinite(parsedValue) ? parsedValue : undefined;
};

const hasValidCoordinates = (latitude, longitude) =>
  Number.isFinite(latitude) &&
  Number.isFinite(longitude) &&
  latitude >= -90 &&
  latitude <= 90 &&
  longitude >= -180 &&
  longitude <= 180;

const inferCoordinatesFromText = (value = "") => {
  const normalizedValue = normalizeLocation(value);

  if (!normalizedValue) {
    return null;
  }

  if (CITY_COORDINATES[normalizedValue]) {
    return CITY_COORDINATES[normalizedValue];
  }

  return (
    Object.entries(CITY_COORDINATES).find(([city]) => normalizedValue.includes(city))?.[1] || null
  );
};

const resolvePetCoordinates = (pet) => {
  const storedLatitude = pet?.vendor?.locationCoordinates?.latitude;
  const storedLongitude = pet?.vendor?.locationCoordinates?.longitude;

  if (hasValidCoordinates(storedLatitude, storedLongitude)) {
    return {
      latitude: storedLatitude,
      longitude: storedLongitude,
      source: "vendor",
    };
  }

  const inferredCoordinates =
    inferCoordinatesFromText(pet?.vendor?.address || "") || inferCoordinatesFromText(pet?.location || "");

  if (!inferredCoordinates) {
    return null;
  }

  return {
    latitude: inferredCoordinates.latitude,
    longitude: inferredCoordinates.longitude,
    source: "inferred",
  };
};

const toRadians = (degrees) => (degrees * Math.PI) / 180;

const calculateDistanceKm = (from, to) => {
  if (!hasValidCoordinates(from?.latitude, from?.longitude)) {
    return null;
  }

  if (!hasValidCoordinates(to?.latitude, to?.longitude)) {
    return null;
  }

  const earthRadiusKm = 6371;
  const latitudeDelta = toRadians(to.latitude - from.latitude);
  const longitudeDelta = toRadians(to.longitude - from.longitude);
  const fromLatitude = toRadians(from.latitude);
  const toLatitude = toRadians(to.latitude);

  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;

  return 2 * earthRadiusKm * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
};

module.exports = {
  calculateDistanceKm,
  hasValidCoordinates,
  inferCoordinatesFromText,
  parseCoordinate,
  resolvePetCoordinates,
};
