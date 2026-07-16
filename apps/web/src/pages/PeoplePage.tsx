import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Spinner } from '@/components/ui/spinner'
import { formatCurrency } from '@/lib/utils'
import { Plus, X } from 'lucide-react'
import { createPersonSchema } from '@consult/shared-schemas'

const senioridadeLabel: Record<string, string> = {
  junior: 'Júnior',
  pleno: 'Pleno',
  senior: 'Sênior',
  lead: 'Lead',
  principal: 'Principal',
}

export function PeoplePage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['people'],
    queryFn: api.getPeople,
  })
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    nome: '',
    email: '',
    senioridade: 'pleno',
    custoHora: '',
    horasDisponiveisSemana: '40',
  })

  const createMutation = useMutation({
    mutationFn: (input: unknown) => api.createPerson(input),
    onSuccess: () => {
      toast.success('Pessoa criada')
      setCreating(false)
      queryClient.invalidateQueries({ queryKey: ['people'] })
    },
    onError: (e) => toast.error('Erro: ' + e.message),
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = createPersonSchema.safeParse({
      nome: form.nome,
      email: form.email,
      senioridade: form.senioridade,
      custoHora: Number(form.custoHora),
      horasDisponiveisSemana: Number(form.horasDisponiveisSemana),
      skills: [],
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
        <p className="text-sm text-red-600">Erro ao carregar pessoas.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Pessoas</h1>
        <Button onClick={() => setCreating(true)}><Plus className="size-4" /> Nova Pessoa</Button>
      </div>

      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="min-w-full text-sm">
            <thead className="border-b border-black/10 bg-black/5 text-left">
              <tr>
                <th className="p-3">Nome</th>
                <th className="p-3">Email</th>
                <th className="p-3">Senioridade</th>
                <th className="p-3">Custo/hora</th>
                <th className="p-3">Skills</th>
                <th className="p-3">Disponibilidade</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((p) => (
                <tr key={p.id} className="border-b border-black/5">
                  <td className="p-3 font-medium">{p.nome}</td>
                  <td className="p-3 text-black/70">{p.email}</td>
                  <td className="p-3"><Badge color="gray">{senioridadeLabel[p.senioridade] ?? p.senioridade}</Badge></td>
                  <td className="p-3">{formatCurrency(p.custoHora ?? 0)}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {(p.skills ?? []).slice(0, 3).map((s: any, i: number) => (
                        <Badge key={i} color="blue">{s.nome}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="p-3">{(p.horasDisponiveisSemana ?? 0)}h/sem</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Nova Pessoa</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setCreating(false)}><X className="size-4" /></Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-3">
                <label className="block text-sm">Nome
                  <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
                </label>
                <label className="block text-sm">Email
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </label>
                <label className="block text-sm">Senioridade
                  <select className="mt-1 flex h-10 w-full rounded-md border border-black/15 px-3 text-sm"
                    value={form.senioridade} onChange={(e) => setForm({ ...form, senioridade: e.target.value })}>
                    <option value="junior">Júnior</option>
                    <option value="pleno">Pleno</option>
                    <option value="senior">Sênior</option>
                    <option value="lead">Lead</option>
                    <option value="principal">Principal</option>
                  </select>
                </label>
                <label className="block text-sm">Custo/hora (R$)
                  <Input type="number" step="0.01" value={form.custoHora} onChange={(e) => setForm({ ...form, custoHora: e.target.value })} />
                </label>
                <label className="block text-sm">Horas disponíveis/semana
                  <Input type="number" value={form.horasDisponiveisSemana} onChange={(e) => setForm({ ...form, horasDisponiveisSemana: e.target.value })} />
                </label>
              </CardContent>
              <div className="flex justify-end gap-2 p-6 pt-0">
                <Button type="button" variant="outline" onClick={() => setCreating(false)}>Cancelar</Button>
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