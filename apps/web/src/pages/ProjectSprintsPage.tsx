import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'

const sprintStatusColor: Record<string, 'gray' | 'green' | 'yellow' | 'red'> = {
  planejada: 'gray',
  ativa: 'green',
  concluida: 'blue' as any,
  cancelada: 'red',
}

export function ProjectSprintsPage() {
  const { id: projectId = '' } = useParams()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['sprints', projectId],
    queryFn: () => api.getSprints(projectId),
    enabled: !!projectId,
  })

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar sprints.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Sprints</h1>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((s) => (
          <Card key={s.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{s.nome}</CardTitle>
                <Badge color={sprintStatusColor[s.status] ?? 'gray'}>{s.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              {s.objetivo && <p className="mb-2 text-sm text-black/60">{s.objetivo}</p>}
              <div className="flex justify-between text-sm">
                <span>{formatDate(s.dataInicio)}</span>
                <span>{formatDate(s.dataFim)}</span>
              </div>
            </CardContent>
          </Card>
        ))}
        {data && data.length === 0 && (
          <p className="text-sm text-black/50">Nenhuma sprint encontrada.</p>
        )}
      </div>
    </div>
  )
}