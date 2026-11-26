export const inr = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
export const day = iso => new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
