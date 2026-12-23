export type PickupLocation = {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

// Add verified store/branch locations here when they are ready.
// Example fields: id, name, address, city, state, postalCode, country.
export const PICKUP_LOCATIONS: PickupLocation[] = [
  {
    id: "pune",
    name: "B-801, 38 Park Majestic, Undri, Pune, Maharashtra, India, 411060",
    address: "B-801, 38 Park Majestic, Undri, Pune",
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411060",
    country: "India",
  },
];