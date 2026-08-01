/**
 * UZS (O'zbekiston so'mi) valyutasini chiroyli formatlash
 * Masalan: 290000 -> "290 000 so'm"
 */
export function formatUZS(amount: number): string {
  if (amount === 0) return 'BEPUL'
  return new Intl.NumberFormat('uz-UZ', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(amount) + " so'm"
}

/**
 * Qisqa formatlash: 1 500 000 -> "1.5M so'm" yoki "490K so'm"
 */
export function formatUZSShort(amount: number): string {
  if (amount === 0) return 'BEPUL'
  if (amount >= 1000000) {
    return (amount / 1000000).toFixed(1).replace('.0', '') + "M so'm"
  }
  if (amount >= 1000) {
    return (amount / 1000).toFixed(0) + "K so'm"
  }
  return amount + " so'm"
}
