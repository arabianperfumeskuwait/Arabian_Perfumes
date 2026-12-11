
import {
  getCountryByCode,
  getCitiesByCountryCode,
} from "countries-cities-ar";

const gulfCountries = ["AE", "SA", "KW", "QA", "BH", "OM"];

for (const code of gulfCountries) {
  const country = getCountryByCode(code);
  const locations = getCitiesByCountryCode(code);

  console.log("\n------------------------------");
  console.log(`${country?.name} — ${country?.nameAr}`);
  console.log("------------------------------");

  for (const location of locations) {
    console.log(`${location.name} — ${location.nameAr}`);
  }
}
