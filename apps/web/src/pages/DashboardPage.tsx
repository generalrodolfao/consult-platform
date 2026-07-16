import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { TrendingUp, FolderKanban, AlertTriangle, Gauge } from 'lucide-react'

export function DashboardPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['executive-dashboard'],
    queryFn: api.getExecutiveDashboard,
  })

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar dashboard.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  const cards = [
    { label: 'Margem Consolidada', value: formatPercent(data?.margemConsolidada ?? 0), icon: TrendingUp },
    { label: 'Projetos Ativos', value: String(data?.projetosAtivos ?? 0), icon: FolderKanban },
    { label: 'Projetos em Risco', value: String(data?.projetosRisco ?? 0), icon: AlertTriangle },
    { label: 'Utilization', value: formatPercent(data?.utilization ?? 0), icon: Gauge },
  ]

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Dashboard Executivo</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <Card key={label}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm text-black/60">{label}</CardTitle>
                <Icon className="size-4 text-black/40" />
              </div>
            </CardHeader>
            <CardContent>
              <span className="text-2xl font-bold">{value}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-6">
        <Card>
          <CardHeader><CardTitle>Receita Consolidada</CardTitle></CardHeader>
          <CardContent>
            <span className="text-2xl font-bold">{formatCurrency(data?.receitaConsolidada ?? 0)}</span>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}