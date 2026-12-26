/** Pay amounts line up and read as money: 3,000.00. Any smaller part the server sent is still shown. */
export const money = (value: number): string => value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 20 });
