import { useQuery } from '@tanstack/react-query'
import { listHiddenCategories } from './productsApi'

const none: string[] = []

/** Categorías deshabilitadas: sus productos no se venden ni se compran hasta habilitarlas. */
export const useHiddenCategories = () => useQuery({ queryKey: ['categories', 'hidden'], queryFn: listHiddenCategories }).data ?? none
