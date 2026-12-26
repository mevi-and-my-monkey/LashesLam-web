/** $1,500.00 */
export const money = (n: number) =>
  "$" + n.toLocaleString("es-MX", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** $1,500 */
export const moneyShort = (n: number) => "$" + n.toLocaleString("es-MX");
