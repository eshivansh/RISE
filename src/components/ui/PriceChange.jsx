import { percent } from "../../utils/format.js";

export default function PriceChange({ value, chip }) {
  const tone = value < 0 ? "dn" : "up";
  return <span className={chip ? "chip is-" + tone : tone}>{percent(value)}</span>;
}
