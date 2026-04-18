import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export interface CartItem {
  eventId: string
  eventTitle: string
  eventSlug: string
  eventDate: string
  ticketTypeId: string
  ticketTypeName: string
  priceXof: number
  quantity: number
}

interface CartState {
  items: CartItem[]
  addItem: (item: CartItem) => void
  removeItem: (ticketTypeId: string) => void
  updateQuantity: (ticketTypeId: string, quantity: number) => void
  clearCart: () => void
  clearEventItems: (eventId: string) => void
  getTotal: () => number
  getItemCount: () => number
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        set((state) => {
          const existing = state.items.find((i) => i.ticketTypeId === item.ticketTypeId)
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.ticketTypeId === item.ticketTypeId
                  ? { ...i, quantity: i.quantity + item.quantity }
                  : i
              ),
            }
          }
          return { items: [...state.items, item] }
        })
      },

      removeItem: (ticketTypeId) => {
        set((state) => ({
          items: state.items.filter((i) => i.ticketTypeId !== ticketTypeId),
        }))
      },

      updateQuantity: (ticketTypeId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(ticketTypeId)
          return
        }
        set((state) => ({
          items: state.items.map((i) =>
            i.ticketTypeId === ticketTypeId ? { ...i, quantity } : i
          ),
        }))
      },

      clearCart: () => set({ items: [] }),

      clearEventItems: (eventId) => {
        set((state) => ({
          items: state.items.filter((i) => i.eventId !== eventId),
        }))
      },

      getTotal: () => {
        return get().items.reduce((sum, item) => sum + item.priceXof * item.quantity, 0)
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
    }),
    {
      name: "eventflow-cart",
      storage: createJSONStorage(() => localStorage),
    }
  )
)
