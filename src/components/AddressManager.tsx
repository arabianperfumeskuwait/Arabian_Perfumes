
"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  MapPin,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
  Home,
  BriefcaseBusiness,
  MapPinned,
} from "lucide-react";

type Address = {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  landmark: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
};

type AddressForm = Omit<Address, "id" | "isDefault">;

const emptyForm: AddressForm = {
  label: "Home",
  fullName: "",
  phone: "",
  addressLine1: "",
  addressLine2: "",
  landmark: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

type Props = {
  initialAddresses: Address[];
  customerName: string;
  customerEmail: string;
};

export default function AddressManager({
  initialAddresses,
  customerName,
  customerEmail,
}: Props) {
  const [addresses, setAddresses] = useState(initialAddresses);
  const [form, setForm] = useState<AddressForm>({
    ...emptyForm,
    fullName: customerName,
  });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const updateField = (field: keyof AddressForm, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const resetForm = () => {
    setForm({
      ...emptyForm,
      fullName: customerName,
    });
    setEditingId(null);
    setFormOpen(false);
    setError("");
  };

  const openAddForm = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (address: Address) => {
    setForm({
      label: address.label,
      fullName: address.fullName,
      phone: address.phone,
      addressLine1: address.addressLine1,
      addressLine2: address.addressLine2 ?? "",
      landmark: address.landmark ?? "",
      city: address.city,
      state: address.state,
      postalCode: address.postalCode,
      country: address.country,
    });
    setEditingId(address.id);
    setFormOpen(true);
    setError("");
  };

  const saveAddress = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      const url = editingId
        ? `/api/account/addresses/${editingId}`
        : "/api/account/addresses";

      const response = await fetch(url, {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to save address.");
      }

      if (editingId) {
        setAddresses((previous) =>
          previous.map((address) =>
            address.id === editingId ? result.address : address,
          ),
        );
      } else {
        setAddresses((previous) => [...previous, result.address].sort(
          (a, b) => Number(b.isDefault) - Number(a.isDefault),
        ));
      }

      resetForm();
      setMessage("Your address has been saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  };

  const setDefault = async (id: string) => {
    setBusyId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/account/addresses/${id}/default`,
        { method: "PATCH" },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update default address.");
      }

      setAddresses((previous) =>
        previous.map((address) => ({
          ...address,
          isDefault: address.id === id,
        })),
      );

      setMessage("Default delivery address updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteAddress = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this address?")) {
      return;
    }

    setBusyId(id);
    setError("");
    setMessage("");

    try {
      const response = await fetch(`/api/account/addresses/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to delete address.");
      }

      const deletedAddress = addresses.find((item) => item.id === id);
      const remaining = addresses.filter((item) => item.id !== id);

      if (deletedAddress?.isDefault && remaining.length > 0) {
        const nextDefault = remaining.reduce((oldest, current) =>
          new Date(current.id).getTime() < new Date(oldest.id).getTime()
            ? current
            : oldest,
        );

        setAddresses(
          remaining.map((item) => ({
            ...item,
            isDefault: item.id === nextDefault.id,
          })),
        );
      } else {
        setAddresses(remaining);
      }

      setMessage("Address deleted successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong.",
      );
    } finally {
      setBusyId(null);
    }
  };

  const labelIcon = (label: string) => {
    if (label === "Home") return <Home size={17} />;
    if (label === "Office") return <BriefcaseBusiness size={17} />;
    return <MapPinned size={17} />;
  };

  const inputClass =
    "w-full min-h-[48px] border border-[#dedbd4] bg-transparent px-4 py-3 text-base text-[#171614] outline-none transition-colors placeholder:text-[#aaa59c] focus:border-[#b59a69]";

  const labelClass =
    "mb-2 block text-[11px] tracking-[0.15em] text-[#77736c]";

  return (
    <div>
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#77736c]">
            {addresses.length} saved{" "}
            {addresses.length === 1 ? "address" : "addresses"}
          </p>
          <p className="mt-1 text-xs text-[#99948b]">
            {customerEmail}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center justify-center gap-3 bg-[#171614] px-6 py-4 text-xs tracking-[0.15em] text-white transition-colors hover:bg-[#b59a69]"
        >
          <Plus size={16} />
          ADD NEW ADDRESS
        </button>
      </div>

      <AnimatePresence>
        {message && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 border border-[#b59a69]/40 bg-[#b59a69]/10 px-5 py-4 text-sm text-[#625337]"
          >
            {message}
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      {formOpen && (
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={saveAddress}
          className="mb-12 border border-[#dedbd4] bg-white/40 p-5 sm:p-8"
        >
          <div className="mb-8 flex items-center justify-between">
            <h2 className="font-serif text-2xl">
              {editingId ? "Edit Address" : "Add New Address"}
            </h2>
            <button type="button" onClick={resetForm} aria-label="Close form">
              <X size={21} />
            </button>
          </div>

          <div className="mb-7">
            <label className={labelClass}>ADDRESS TYPE</label>
            <div className="flex flex-wrap gap-3">
              {["Home", "Office", "Other"].map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => updateField("label", label)}
                  className={`border px-5 py-3 text-xs transition-colors ${
                    form.label === label
                      ? "border-[#171614] bg-[#171614] text-white"
                      : "border-[#dedbd4] text-[#77736c] hover:border-[#b59a69]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ["fullName", "FULL NAME", "Enter recipient name"],
                ["phone", "PHONE NUMBER", "Enter contact number"],
                ["addressLine1", "HOUSE / FLAT / BUILDING", "Address line 1"],
                ["addressLine2", "APARTMENT / SUITE / FLOOR", "Apartment, suite, floor or building (optional)"],
                ["landmark", "LANDMARK", "Nearby landmark (optional)"],
                ["city", "CITY", "Enter city"],
                ["state", "STATE / PROVINCE", "Enter state"],
                ["postalCode", "POSTAL CODE", "Enter PIN / ZIP code"],
                ["country", "COUNTRY", "Enter country"],
              ] as const
            ).map(([field, label, placeholder]) => (
              <div key={field} className={field === "addressLine1" || field === "addressLine2" ? "sm:col-span-2" : ""}>
                <label className={labelClass}>{label}</label>
                <input
                  required={!["addressLine2", "landmark"].includes(field)}
                  value={form[field] ?? ""}
                  onChange={(event) => updateField(field, event.target.value)}
                  placeholder={placeholder}
                  className={inputClass}
                />
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={resetForm}
              className="border border-[#dedbd4] px-7 py-4 text-xs tracking-widest"
            >
              CANCEL
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-2 bg-[#171614] px-8 py-4 text-xs tracking-widest text-white transition-colors hover:bg-[#b59a69] disabled:opacity-50"
            >
              {loading && <Loader2 size={15} className="animate-spin" />}
              {loading ? "SAVING..." : "SAVE ADDRESS"}
            </button>
          </div>
        </motion.form>
      )}

      {addresses.length === 0 ? (
        <div className="border border-dashed border-[#cfc9bd] py-20 text-center">
          <MapPin size={30} className="mx-auto mb-5 text-[#b59a69]" />
          <h2 className="font-serif text-2xl">No saved addresses</h2>
          <p className="mt-3 text-sm text-[#77736c]">
            Add your first delivery address to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {addresses.map((address) => (
            <motion.article
              layout
              key={address.id}
              className={`border p-6 transition-colors sm:p-7 ${
                address.isDefault
                  ? "border-[#b59a69] bg-white/60"
                  : "border-[#dedbd4] bg-white/30"
              }`}
            >
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3 text-[#77736c]">
                  {labelIcon(address.label)}
                  <span className="text-xs tracking-[0.15em]">
                    {address.label.toUpperCase()}
                  </span>
                </div>

                {address.isDefault && (
                  <span className="flex items-center gap-1 text-[10px] tracking-wider text-[#9a8052]">
                    <Check size={13} />
                    DEFAULT ADDRESS
                  </span>
                )}
              </div>

              <h3 className="mb-3 font-serif text-xl">
                {address.fullName}
              </h3>

              <div className="space-y-1 text-sm leading-6 text-[#77736c]">
                <p>{address.phone}</p>
                <p>{address.addressLine1}</p>
                {address.addressLine2 && <p>{address.addressLine2}</p>}
                {address.landmark && <p>Near {address.landmark}</p>}
                <p>
                  {address.city}, {address.state} - {address.postalCode}
                </p>
                <p>{address.country}</p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#dedbd4] pt-5">
                {!address.isDefault && (
                  <button
                    type="button"
                    onClick={() => setDefault(address.id)}
                    disabled={busyId === address.id}
                    className="text-[10px] tracking-widest text-[#9a8052] hover:text-[#171614] disabled:opacity-50"
                  >
                    {busyId === address.id ? "UPDATING..." : "SET AS DEFAULT"}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => openEditForm(address)}
                  className="flex items-center gap-2 text-[10px] tracking-widest text-[#77736c] hover:text-[#171614]"
                >
                  <Pencil size={13} />
                  EDIT
                </button>

                <button
                  type="button"
                  onClick={() => deleteAddress(address.id)}
                  disabled={busyId === address.id}
                  className="flex items-center gap-2 text-[10px] tracking-widest text-[#a36c62] hover:text-red-700 disabled:opacity-50"
                >
                  <Trash2 size={13} />
                  DELETE
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      )}
    </div>
  );
}
