import { useQuery } from '@tanstack/react-query'
import { getBusinesses } from '@/api'

export function useBusinesses() {
  return useQuery({
    queryKey: ['businesses'],
    queryFn: getBusinesses,
  })
}
