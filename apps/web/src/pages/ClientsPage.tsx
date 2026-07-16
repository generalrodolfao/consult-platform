import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { api } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { Plus, X, Building2, Mail, Phone } from 'lucide-react'
import { createClientSchema } from '@consult/shared-schemas'

export function ClientsPage() {
  const queryClient = useQueryClient()
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['clients'],
    queryFn: api.getClients,
  })
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ nome: '', contato: '', segmento: '', email: '', telefone: '' })

  const createMutation = useMutation({
    mutationFn: (input: unknown) => api.createClient(input),
    onSuccess: () => {
      toast.success('Cliente criado')
      setCreating(false)
      setForm({ nome: '', contato: '', segmento: '', email: '', telefone: '' })
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: (e) => toast.error('Erro: ' + e.message),
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = createClientSchema.safeParse({
      nome: form.nome,
      contato: form.contato || undefined,
      segmento: form.segmento || undefined,
      email: form.email || undefined,
      telefone: form.telefone || undefined,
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
        <p className="text-sm text-red-600">Erro ao carregar clientes.</p>
        <Button onClick={() => refetch()}>Tentar novamente</Button>
      </div>
    )

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Clientes</h1>
        <Button onClick={() => setCreating(true)}><Plus className="size-4" /> Novo Cliente</Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data?.map((c) => (
          <Card key={c.id}>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-md bg-black/10">
                  <Building2 className="size-5 text-black/60" />
                </div>
                <CardTitle className="truncate">{c.nome}</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-1 text-sm text-black/70">
              {c.segmento && <p>{c.segmento}</p>}
              {c.contato && <p>Contato: {c.contato}</p>}
              {c.email && <p className="flex items-center gap-1"><Mail className="size-3" /> {c.email}</p>}
              {c.telefone && <p className="flex items-center gap-1"><Phone className="size-3" /> {c.telefone}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <Card className="w-full max-w-md">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Novo Cliente</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setCreating(false)}><X className="size-4" /></Button>
              </div>
            </CardHeader>
            <form onSubmit={handleSubmit}>
              <CardContent className="space-y-3">
                <label className="block text-sm">Nome*
                  <Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
                </label>
                <label className="block text-sm">Segmento
                  <Input value={form.segmento} onChange={(e) => setForm({ ...form, segmento: e.target.value })} />
                </label>
                <label className="block text-sm">Contato
                  <Input value={form.contato} onChange={(e) => setForm({ ...form, contato: e.target.value })} />
                </label>
                <label className="block text-sm">Email
                  <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </label>
                <label className="block text-sm">Telefone
                  <Input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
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