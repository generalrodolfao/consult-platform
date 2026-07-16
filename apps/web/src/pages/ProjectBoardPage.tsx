import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Spinner } from '@/components/ui/spinner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const COLUMNS: { status: string; title: string }[] = [
  { status: 'backlog', title: 'Backlog' },
  { status: 'a_fazer', title: 'A Fazer' },
  { status: 'em_andamento', title: 'Em Andamento' },
  { status: 'em_revisao', title: 'Em Revisão' },
  { status: 'concluido', title: 'Concluído' },
]

const priorityColor: Record<string, 'gray' | 'blue' | 'yellow' | 'red'> = {
  baixa: 'gray',
  media: 'blue',
  alta: 'yellow',
  critica: 'red',
}

export function ProjectBoardPage() {
  const { id: projectId = '' } = useParams()
  const queryClient = useQueryClient()
  const [draggedId, setDraggedId] = useState<string | null>(null)

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['tasks', projectId],
    queryFn: () => api.getTasks(projectId),
    enabled: !!projectId,
  })

  const updateMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: string }) =>
      api.updateTask(projectId, taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', projectId] })
      toast.success('Tarefa movida')
    },
    onError: (e) => toast.error('Erro ao mover tarefa: ' + e.message),
  })

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar tarefas.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  const tasks = data ?? []

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Quadro Kanban</h1>
      <div className="grid grid-cols-5 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.status)
          return (
            <div
              key={col.status}
              className="flex flex-col rounded-lg bg-white p-3"
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedId) {
                  updateMutation.mutate({ taskId: draggedId, status: col.status })
                  setDraggedId(null)
                }
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-semibold">{col.title}</span>
                <Badge color="gray">{colTasks.length}</Badge>
              </div>
              <div className="flex flex-col gap-2">
                {colTasks.map((t) => (
                  <div
                    key={t.id}
                    draggable
                    onDragStart={() => setDraggedId(t.id)}
                    className={cn(
                      'cursor-grab rounded-md border border-black/10 bg-white p-3 shadow-sm active:cursor-grabbing',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-medium">{t.titulo}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <Badge color={priorityColor[t.prioridade] ?? 'gray'}>
                        {t.prioridade}
                      </Badge>
                      {t.storyPoints != null && (
                        <span className="text-xs text-black/50">{t.storyPoints} SP</span>
                      )}
                      {t.responsavelNome && (
                        <div className="flex size-6 items-center justify-center rounded-full bg-black text-xs text-white">
                          {t.responsavelNome.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}