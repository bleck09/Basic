import { useState } from 'react'
import { productName, type Product } from './types'

// Se busca sin importar mayúsculas ni tildes.
const plain = (text: string) => text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')

/** Buscador y categoría para elegir un producto (vender y comprar). */
export function useProductFilter(products: Product[]) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const categories = [...new Set(products.map((p) => p.category))].sort((a, b) => a.localeCompare(b, 'es'))
  const shown = products.filter((p) => (!category || p.category === category) && plain(productName(p)).includes(plain(search.trim())))
  return { search, setSearch, category, setCategory, categories, shown }
}
