import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatPercent } from '@/lib/utils'

const statusColor: Record<string, 'green' | 'yellow' | 'red'> = {
  verde: 'green',
  amarelo: 'yellow',
  vermelho: 'red',
}

export function ProjectMarginPage() {
  const { id: projectId = '' } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['project-dashboard', projectId],
    queryFn: () => api.getProjectDashboard(projectId),
    enabled: !!projectId,
  })

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar margem.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  const m = data?.margin ?? {}
  const budget = m.budgetCusto ?? 0
  const actual = m.custoReal ?? 0
  const maxBar = Math.max(budget, actual, 1)

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Margem do Projeto</h1>
      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-black/60">Status:</span>
        <Badge color={statusColor[m.status] ?? 'gray'}>{m.status ?? '—'}</Badge>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle className="text-sm text-black/60">Receita Reconhecida</CardTitle></CardHeader>
          <CardContent><span className="text-xl font-bold">{formatCurrency(m.receitaReconhecida ?? 0)}</span></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-black/60">Custo Real</CardTitle></CardHeader>
          <CardContent><span className="text-xl font-bold">{formatCurrency(m.custoReal ?? 0)}</span></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-black/60">Margem</CardTitle></CardHeader>
          <CardContent>
            <span className="text-xl font-bold">{formatPercent(m.margemPercentual ?? 0)}</span>
            <span className="ml-2 text-sm text-black/50">/ meta {formatPercent(m.margemTarget ?? 35)}</span>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-black/60">Horas Faturáveis</CardTitle></CardHeader>
          <CardContent><span className="text-xl font-bold">{(m.horasFaturavel ?? 0).toFixed(1)}h</span></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm text-black/60">Horas Não Faturáveis</CardTitle></CardHeader>
          <CardContent><span className="text-xl font-bold">{(m.horasNaoFaturavel ?? 0).toFixed(1)}h</span></CardContent>
        </Card>
      </div>

      <Card className="mt-6">
        <CardHeader><CardTitle>Budget vs Realizado</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="mb-1 flex justify-between text-sm"><span>Budget</span><span>{formatCurrency(budget)}</span></div>
            <div className="h-4 w-full rounded bg-black/10">
              <div className="h-4 rounded bg-blue-500" style={{ width: `${(budget / maxBar) * 100}%` }} />
            </div>
          </div>
          <div>
            <div className="mb-1 flex justify-between text-sm"><span>Realizado</span><span>{formatCurrency(actual)}</span></div>
            <div className="h-4 w-full rounded bg-black/10">
              <div className="h-4 rounded bg-red-500" style={{ width: `${(actual / maxBar) * 100}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}