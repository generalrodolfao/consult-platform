import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { createTimeEntrySchema } from '@consult/shared-schemas'

const days = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
// ISO weekday offsets
const dayOffsets = [1, 2, 3, 4, 5, 6, 0]

export function TimesheetPage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['time-entries'],
    queryFn: api.getTimeEntries,
  })
  const { data: projects } = useQuery({ queryKey: ['projects'], queryFn: api.getProjects })

  const [weekStart, setWeekStart] = useState(getMondayISO(new Date()))
  const [grid, setGrid] = useState<Record<string, Record<number, string>>>({})
  const { data: people } = useQuery({ queryKey: ['people'], queryFn: api.getPeople })

  const [newEntry, setNewEntry] = useState({
    pessoaId: '',
    projetoId: '',
    tarefaId: '',
    descricao: '',
  })

  const saveMutation = useMutation({
    mutationFn: (entries: unknown[]) => Promise.all(entries.map((e) => api.createTimeEntry(e))),
    onSuccess: () => {
      toast.success('Horas salvas')
      setGrid({})
      queryClient.invalidateQueries({ queryKey: ['time-entries'] })
    },
    onError: (e) => toast.error('Erro ao salvar: ' + e.message),
  })

  function getMondayISO(date: Date): string {
    const d = new Date(date)
    const day = d.getDay()
    const diff = (day === 0 ? -6 : 1) - day
    d.setDate(d.getDate() + diff)
    return d.toISOString().slice(0, 10)
  }

  function dateForDay(offset: number): string {
    const base = new Date(weekStart)
    base.setDate(base.getDate() + offset - 1)
    return base.toISOString().slice(0, 10)
  }

  function setHour(rowKey: string, dayIndex: number, value: string) {
    setGrid((g) => ({ ...g, [rowKey]: { ...g[rowKey], [dayIndex]: value } }))
  }

  function handleSave() {
    const entries: unknown[] = []
    for (const [rowKey, daysMap] of Object.entries(grid)) {
      const [projectId, tarefaId] = rowKey.split('::')
      if (!projectId) continue
      for (const [dayIndex, horas] of Object.entries(daysMap)) {
        const h = parseFloat(horas as string)
        if (!h || isNaN(h)) continue
        const offset = dayOffsets[Number(dayIndex)] ?? 1
        const parsed = createTimeEntrySchema.safeParse({
          pessoaId: newEntry.pessoaId,
          projetoId: projectId,
          tarefaId: tarefaId || undefined,
          data: new Date(dateForDay(offset)),
          horas: h,
          tipo: 'faturavel',
          descricao: newEntry.descricao || undefined,
        })
        if (!parsed.success) {
          toast.error('Dados inválidos: ' + parsed.error.issues[0]?.message)
          return
        }
        entries.push(parsed.data)
      }
    }
    if (entries.length === 0) {
      toast.error('Nenhuma hora para salvar')
      return
    }
    saveMutation.mutate(entries)
  }

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar timesheet.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  const rowKey = `${newEntry.projetoId}::${newEntry.tarefaId}`

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Timesheet</h1>
        <div className="flex items-center gap-2">
          <Input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)} className="w-40" />
          <Button onClick={handleSave} disabled={saveMutation.isPending}>
            {saveMutation.isPending ? 'Salvando...' : 'Salvar'}
          </Button>
        </div>
      </div>

      <Card className="mb-6 overflow-x-auto">
        <div className="min-w-[640px]">
          <div className="grid grid-cols-8 border-b border-black/10 bg-black/5 text-xs font-semibold">
            <div className="p-3">Projeto / Dia</div>
            {days.map((d) => (<div key={d} className="p-3 text-center">{d}</div>))}
            <div className="p-3 text-right">Total</div>
          </div>

          <div className="grid grid-cols-8 border-b border-black/10">
            <div className="border-r border-black/10 p-2">
              <div className="flex gap-1">
                <select
                  className="rounded border border-black/15 px-2 py-1 text-xs"
                  value={newEntry.pessoaId}
                  onChange={(e) => setNewEntry({ ...newEntry, pessoaId: e.target.value })}
                >
                  <option value="">Pessoa</option>
                  {people?.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
                </select>
                <select
                  className="rounded border border-black/15 px-2 py-1 text-xs"
                  value={newEntry.projetoId}
                  onChange={(e) => setNewEntry({ ...newEntry, projetoId: e.target.value })}
                >
                  <option value="">Projeto</option>
                  {projects?.map((p) => (<option key={p.id} value={p.id}>{p.nome}</option>))}
                </select>
              </div>
            </div>
            {days.map((_, i) => (
              <div key={i} className="border-r border-black/10 p-2 text-center">
                <Input
                  type="number"
                  step="0.25"
                  min="0"
                  className="h-8 text-center text-xs"
                  value={grid[rowKey]?.[i] ?? ''}
                  onChange={(e) => setHour(rowKey, i, e.target.value)}
                  disabled={!newEntry.projetoId || !newEntry.pessoaId}
                />
              </div>
            ))}
            <div className="p-2 text-right text-xs font-semibold">
              {Object.values(grid[rowKey] ?? {}).reduce((s, v) => s + (parseFloat(v) || 0), 0).toFixed(1)}
            </div>
          </div>
        </div>
      </Card>

      <h2 className="mb-3 text-lg font-semibold">Aprovações Pendentes</h2>
      <div className="space-y-2">
        {data?.filter((e) => e.status === 'pendente').map((e) => (
          <Card key={e.id}>
            <CardContent className="flex items-center justify-between p-3 text-sm">
              <div>
                <span className="font-medium">{e.projetoNome ?? e.projetoId}</span>
                <span className="ml-2 text-black/60">{e.data}</span>
                <span className="ml-2">{e.horas}h</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={() =>
                  api.approveTimeEntry(e.id).then(() => {
                    toast.success('Aprovado')
                    queryClient.invalidateQueries({ queryKey: ['time-entries'] })
                  }).catch(() => toast.error('Erro'))
                }>Aprovar</Button>
                <Button size="sm" variant="destructive" onClick={() =>
                  api.rejectTimeEntry(e.id, 'Reprovado').then(() => {
                    toast.success('Rejeitado')
                    queryClient.invalidateQueries({ queryKey: ['time-entries'] })
                  }).catch(() => toast.error('Erro'))
                }>Rejeitar</Button>
              </div>
            </CardContent>
          </Card>
        ))}
        {data && data.filter((e) => e.status === 'pendente').length === 0 && (
          <p className="text-sm text-black/50">Nenhuma aprovação pendente.</p>
        )}
      </div>
    </div>
  )
}