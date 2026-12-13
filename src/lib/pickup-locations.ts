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
    id: "pune-test-01",
    name: "Pune Test Pickup Centre",
    address: "Shop No. 1, Main Road, Near City Centre",
    city: "Pune",
    state: "Maharashtra",
    postalCode: "411001",
    country: "India",
  },
  {
    id: "kuwait-test-01",
    name: "Kuwait Test Pickup Centre",
    address: "Shop No. 1, Salmiya Main Road",
    city: "Salmiya",
    state: "Hawalli",
    postalCode: "20001",
    country: "Kuwait",
  },
];