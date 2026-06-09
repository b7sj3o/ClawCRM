import { useEffect, useState } from 'react'
import { useAuth } from '@clerk/react'
import { Check, AlertCircle, Minus, Plus } from 'lucide-react'

import { createSale } from '@/entities/sale/api/sale-api'
import type { ProductReadTreeDto } from '@/shared/api/openapi'
import { extractApiError } from '@/shared/lib/extract-api-error'

const inputClass =
  'w-full rounded-lg border border-white/8 bg-white/4 px-3 py-2.5 text-sm text-zinc-100 outline-none transition placeholder:text-zinc-600 focus:border-violet-500/60 focus:ring-1 focus:ring-violet-500/30'

const labelClass = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.12em] text-zinc-500'

export function CreateSaleForm({
  product,
  onSuccess,
}: {
  product: ProductReadTreeDto
  onSuccess?: () => void
}) {
  const { isSignedIn } = useAuth()
  const [buyPrice, setBuyPrice] = useState(product.buy_price)
  const [sellPrice, setSellPrice] = useState(product.sell_price)
  const [quantity, setQuantity] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    setBuyPrice(product.buy_price)
    setSellPrice(product.sell_price)
    setQuantity(1)
    setError(null)
    setSuccess(null)
  }, [product])

  const incrementQuantity = () => setQuantity((prev) => prev + 1)
  const decrementQuantity = () => setQuantity((prev) => Math.max(1, prev - 1))

  const handleQuantityInput = (value: string) => {
    if (!value) {
      setQuantity(1)
      return
    }
    const parsed = Number.parseInt(value, 10)
    setQuantity(Number.isFinite(parsed) && parsed > 0 ? parsed : 1)
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault()
        setError(null)
        setSuccess(null)

        if (!isSignedIn) {
          setError('Спочатку увійди в акаунт.')
          return
        }

        const parsedBuyPrice = Number.parseFloat(buyPrice)
        const parsedSellPrice = Number.parseFloat(sellPrice)

        if (!Number.isFinite(parsedBuyPrice) || !Number.isFinite(parsedSellPrice)) {
          setError('Вкажи коректні ціни.')
          return
        }

        if (quantity < 1) {
          setError('Кількість має бути більше 0.')
          return
        }

        try {
          setIsSubmitting(true)
          await createSale({
            product_id: product.id,
            buy_price: parsedBuyPrice,
            sell_price: parsedSellPrice,
            quantity,
          })
          setSuccess('Продаж успішно додано.')
          onSuccess?.()
        } catch (err) {
          setError(extractApiError(err, 'Не вдалося створити продаж.'))
        } finally {
          setIsSubmitting(false)
        }
      }}
      className="flex flex-col gap-5"
    >
      {/* Prices row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>Закупочна ціна</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={buyPrice}
            onChange={(e) => setBuyPrice(e.target.value)}
            className={inputClass}
          />
        </label>

        <label className="block">
          <span className={labelClass}>Продажна ціна</span>
          <input
            type="number"
            step="0.01"
            min="0"
            value={sellPrice}
            onChange={(e) => setSellPrice(e.target.value)}
            className={inputClass}
          />
        </label>
      </div>

      {/* Quantity */}
      <div>
        <span className={labelClass}>Кількість</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={decrementQuantity}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/8 bg-white/4 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-200"
          >
            <Minus size={16} />
          </button>
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => handleQuantityInput(e.target.value)}
            className={`${inputClass} w-20 text-center`}
          />
          <button
            type="button"
            onClick={incrementQuantity}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/8 bg-white/4 text-zinc-400 transition hover:bg-white/10 hover:text-zinc-200"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>

      {/* Messages */}
      {error ? (
        <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-sm text-red-400">
          <AlertCircle size={15} className="shrink-0" />
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2.5 text-sm text-emerald-400">
          <Check size={15} className="shrink-0" />
          {success}
        </div>
      ) : null}

      {/* Submit */}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-violet-600/25 transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isSubmitting ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            Зберігаю…
          </>
        ) : (
          'Створити продаж'
        )}
      </button>
    </form>
  )
}
