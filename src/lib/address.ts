import type { DeliveryAddress } from "@/lib/types";

export const emptyAddress: DeliveryAddress = {
  street: "",
  number: "",
  unit: "",
  district: "",
  city: "Lima",
  region: "Lima",
};

export function isLimaAddress(address: DeliveryAddress): boolean {
  return address.city.trim().toLowerCase() === "lima";
}

export function isAddressComplete(address: DeliveryAddress): boolean {
  return Boolean(
    address.street.trim() &&
      address.number.trim() &&
      address.district.trim() &&
      address.city.trim() &&
      address.region.trim()
  );
}

export function formatAddress(address: DeliveryAddress): string {
  const line1 = [address.street.trim(), address.number.trim()].filter(Boolean).join(" ");
  const parts = [
    line1,
    address.unit.trim() ? `Interior/Depto. ${address.unit.trim()}` : null,
    address.district.trim(),
    address.city.trim(),
    address.region.trim(),
  ].filter(Boolean);
  return parts.join(", ");
}
