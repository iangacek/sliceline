import { useState } from "react";

export function useQuantity(defaultQuantity) {
  const [value, setValue] = useState(defaultQuantity || 1);

  function onChange(e) {
    const next = Math.floor(+e.target.value);
    setValue(next >= 1 ? next : 1);
  }

  return {
    value,
    setValue,
    onChange,
  };
}
