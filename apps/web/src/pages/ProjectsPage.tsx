import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { Plus, X } from 'lucide-react'
import { createProjectSchema } from '@consult/shared-schemas'

const projectTypeLabel: Record<string, string> = {
  time_materials: 'T&M',
  fixed_price: 'Preço Fixo',
  retainer: 'Retainer',
}

const projectStatusLabel: Record<string, string> = {
  planejado: 'Planejado',
  ativo: 'Ativo',
  pausado: 'Pausado',
  concluido: 'Concluído',
  cancelado: 'Cancelado',
}

function marginColor(margem: number | undefined, target: number | undefined): 'green' | 'yellow' | 'red' {
  if (margem == null) return 'gray' as any
  const t = target ?? 35
  if (margem >= t) return 'green'
  if (margem >= t * 0.7) return 'yellow'
  return 'red'
}

export function ProjectsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['projects'],
    queryFn: api.getProjects,
  })
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ nome: '', tipo: 'time_materials', dataInicio: '' })

  const createMutation = useMutation({
    mutationFn: (input: unknown) => api.createProject(input),
    onSuccess: () => {
      toast.success('Projeto criado com sucesso')
      setCreating(false)
      setForm({ nome: '', tipo: 'time_materials', dataInicio: '' })
      queryClient.invalidateQueries({ queryKey: ['projects'] })
    },
    onError: (e) => toast.error('Erro ao criar projeto: ' + e.message),
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = createProjectSchema.safeParse({
      nome: form.nome,
      tipo: form.tipo,
      dataInicio: form.dataInicio ? new Date(form.dataInicio).toISOString() : new Date().toISOString(),
      margemTarget: 35,
    })
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? 'Dados inválidos')
      return
    }
    createMutation.mutate(parsed.data)
  }

  if (isLoading) return <div className="flex justify-center p-12"><Spinner /></div>
  if (isError)
    return (
      <div className="flex flex-col items-center gap-3 p-12">
        <p className="text-sm text-red-600">Erro ao carregar projetos.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projetos</h1>
        <Button onClick={() => setCreating(true)}>
          <Plus className="size-4" /> Novo Projeto
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((p) => (
          <Link key={p.id} to={`/projects/${p.id}`}>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="truncate">{p.nome}</CardTitle>
                  <Badge color="gray">{projectTypeLabel[p.tipo] ?? p.tipo}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-black/60">Status</span>
                  <Badge color={p.status === 'ativo' ? 'green' : 'gray'}>
                    {projectStatusLabel[p.status] ?? p.status}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-black/60">Margem</span>
                  <Badge color={marginColor(p.margemPercentual, p.margemTarget)}>
                    {p.margemPercentual != null ? formatPercent(p.margemPercentual) : '—'}
                  </Badge>
                </div>
                {p.budgetCusto != null && (
                  <div className="flex justify-between text-sm">
                    <span className="text-black/60">Budget</span>
                    <span>{formatCurrency(p.budgetCusto)}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Novo Projeto</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setCreating(false)}>
                  <X className="size-4" />
                </Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-3">
                <label className="block text-sm">
                  Nome
                  <Input
                    value={form.nome}
                    onChange={(e) => setForm({ ...form, nome: e.target.value })}
                    placeholder="Nome do projeto"
                  />
                </label>
                <label className="block text-sm">
                  Tipo
                  <select
                    className="mt-1 flex h-10 w-full rounded-md border border-black/15 px-3 text-sm"
                    value={form.tipo}
                    onChange={(e) => setForm({ ...form, tipo: e.target.value })}
                  >
                    <option value="time_materials">Time & Materials</option>
                    <option value="fixed_price">Preço Fixo</option>
                    <option value="retainer">Retainer</option>
                  </select>
                </label>
                <label className="block text-sm">
                  Data de Início
                  <Input
                    type="date"
                    value={form.dataInicio}
                    onChange={(e) => setForm({ ...form, dataInicio: e.target.value })}
                  />
                </label>
              </CardContent>
              <div className="flex justify-end gap-2 p-6 pt-0">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Salvando...' : 'Criar'}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}