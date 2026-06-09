import { Package, Calendar, TrendingUp, TrendingDown, Warehouse } from 'lucide-react'

import { CreateSaleForm } from '@/features/create-sale/ui/create-sale-form'
import type { ProductReadTreeDto } from '@/shared/api/openapi'

function formatDate(raw: string): string {
  const d = new Date(raw)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}.${month}.${year}`
}

function PriceBadge({
  label,
  value,
  icon: Icon,
  accent,
}: {
  label: string
  value: string
  icon: React.ComponentType<React.SVGProps<SVGSVGElement> & { size?: number | string }>
  accent: string
}) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-white/6 bg-white/3 px-4 py-3">
      <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
        <Icon size={13} className={accent} />
        {label}
      </span>
      <span className="text-lg font-semibold tabular-nums text-zinc-100">
        {Number.parseFloat(value).toFixed(2)}&nbsp;
        <span className="text-xs font-normal text-zinc-500">грн</span>
      </span>
    </div>
  )
}

function Stat({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-white/6 bg-white/3 px-4 py-3">
      <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-zinc-500">
        {label}
      </span>
      <span className="text-lg font-semibold tabular-nums text-zinc-100">{children}</span>
    </div>
  )
}

export function ProductDetailsPanel({
  product,
  onSaleCreated,
}: {
  product: ProductReadTreeDto
  onSaleCreated?: () => void
}) {
  const margin =
    Number.parseFloat(product.sell_price) - Number.parseFloat(product.buy_price)
  const marginPositive = margin >= 0

  return (
    <div className="flex flex-col gap-6">
      {/* ── Header card ── */}
      <div className="rounded-2xl border border-white/8 bg-[#14141a]/80 shadow-xl shadow-black/50 backdrop-blur-xl">
        {/* Top row: name + date */}
        <div className="flex items-start justify-between gap-4 px-6 pt-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
              <Package size={20} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-zinc-50">
                {product.name}
              </h2>
              {product.description ? (
                <p className="mt-0.5 max-w-md text-sm leading-relaxed text-zinc-400">
                  {product.description}
                </p>
              ) : null}
            </div>
          </div>

          <span className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/6 bg-white/3 px-2.5 py-1.5 text-xs text-zinc-400">
            <Calendar size={13} className="text-zinc-500" />
            {formatDate(product.created_at)}
          </span>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3 p-6 sm:grid-cols-4">
          <PriceBadge
            label="Закупівля"
            value={product.buy_price}
            icon={TrendingDown}
            accent="text-amber-400"
          />
          <PriceBadge
            label="Продаж"
            value={product.sell_price}
            icon={TrendingUp}
            accent="text-emerald-400"
          />
          <Stat label="На складі">
            <span className="flex items-center gap-1.5">
              <Warehouse size={16} className="text-zinc-500" />
              {product.quantity}
              <span className="text-xs font-normal text-zinc-500">шт</span>
            </span>
          </Stat>
          <Stat label="Маржа">
            <span className={marginPositive ? 'text-emerald-400' : 'text-red-400'}>
              {marginPositive ? '+' : ''}
              {margin.toFixed(2)}
              <span className="ml-1 text-xs font-normal text-zinc-500">грн</span>
            </span>
          </Stat>
        </div>
      </div>

      {/* ── Sale form card ── */}
      <div className="rounded-2xl border border-white/8 bg-[#14141a]/80 shadow-xl shadow-black/50 backdrop-blur-xl">
        <div className="border-b border-white/6 px-6 py-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Новий продаж
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-zinc-100">
            Додати продаж для &laquo;{product.name}&raquo;
          </h3>
        </div>
        <div className="p-6">
          <CreateSaleForm product={product} onSuccess={onSaleCreated} />
        </div>
      </div>
    </div>
  )
}
