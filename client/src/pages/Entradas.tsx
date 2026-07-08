import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Plus, ArrowDown } from "lucide-react";
import { toast } from "sonner";

export default function Entradas() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    produtoId: "",
    quantidade: "",
    valor: "",
    fornecedorId: "",
    dataEntrada: new Date().toISOString().split("T")[0],
    observacao: "",
  });

  const { data: entradas, refetch } = trpc.entradas.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: produtos } = trpc.produtos.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const { data: fornecedores } = trpc.fornecedores.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const createMutation = trpc.entradas.create.useMutation({
    onSuccess: () => {
      toast.success("Entrada registrada com sucesso!");
      setFormData({
        produtoId: "",
        quantidade: "",
        valor: "",
        fornecedorId: "",
        dataEntrada: new Date().toISOString().split("T")[0],
        observacao: "",
      });
      setOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao registrar entrada");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.produtoId) {
      toast.error("Produto é obrigatório");
      return;
    }

    if (!formData.quantidade || parseInt(formData.quantidade) <= 0) {
      toast.error("Quantidade deve ser maior que 0");
      return;
    }

    if (!formData.valor) {
      toast.error("Valor é obrigatório");
      return;
    }

    if (!formData.fornecedorId) {
      toast.error("Fornecedor é obrigatório");
      return;
    }

    await createMutation.mutateAsync({
      produtoId: parseInt(formData.produtoId),
      quantidade: parseInt(formData.quantidade),
      valor: formData.valor,
      fornecedorId: parseInt(formData.fornecedorId),
      dataEntrada: new Date(formData.dataEntrada),
      observacao: formData.observacao,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setFormData({
        produtoId: "",
        quantidade: "",
        valor: "",
        fornecedorId: "",
        dataEntrada: new Date().toISOString().split("T")[0],
        observacao: "",
      });
    }
    setOpen(newOpen);
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Entradas de Produtos</h1>
          <p className="text-gray-600 mt-2">Registre entradas de produtos no estoque</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Histórico de Entradas</CardTitle>
              <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                  <Button className="bg-green-600 hover:bg-green-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Entrada
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Registrar Entrada de Produto</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="produtoId">Produto *</Label>
                        <Select
                          value={formData.produtoId}
                          onValueChange={(value) =>
                            setFormData({ ...formData, produtoId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um produto" />
                          </SelectTrigger>
                          <SelectContent>
                            {produtos?.data?.map((prod: any) => (
                              <SelectItem key={prod.id} value={String(prod.id)}>
                                {prod.codigo} - {prod.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label htmlFor="quantidade">Quantidade *</Label>
                        <Input
                          id="quantidade"
                          type="number"
                          min="1"
                          value={formData.quantidade}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              quantidade: e.target.value,
                            })
                          }
                          placeholder="0"
                        />
                      </div>
                      <div>
                        <Label htmlFor="valor">Valor Unitário *</Label>
                        <Input
                          id="valor"
                          type="number"
                          step="0.01"
                          value={formData.valor}
                          onChange={(e) =>
                            setFormData({ ...formData, valor: e.target.value })
                          }
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="fornecedorId">Fornecedor *</Label>
                        <Select
                          value={formData.fornecedorId}
                          onValueChange={(value) =>
                            setFormData({ ...formData, fornecedorId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione um fornecedor" />
                          </SelectTrigger>
                          <SelectContent>
                            {fornecedores?.data?.map((forn: any) => (
                              <SelectItem key={forn.id} value={String(forn.id)}>
                                {forn.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="dataEntrada">Data da Entrada *</Label>
                        <Input
                          id="dataEntrada"
                          type="date"
                          value={formData.dataEntrada}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              dataEntrada: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="observacao">Observação</Label>
                      <Textarea
                        id="observacao"
                        value={formData.observacao}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            observacao: e.target.value,
                          })
                        }
                        placeholder="Observações sobre a entrada"
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button
                        type="submit"
                        className="flex-1 bg-green-600 hover:bg-green-700"
                        disabled={createMutation.isPending}
                      >
                        Registrar Entrada
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className="flex-1"
                        onClick={() => handleOpenChange(false)}
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Produto</TableHead>
                    <TableHead>Quantidade</TableHead>
                    <TableHead>Valor Unitário</TableHead>
                    <TableHead>Valor Total</TableHead>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {entradas?.data && entradas.data.length > 0 ? (
                    entradas.data.map((entrada: any) => {
                      const produto = produtos?.data?.find(
                        (p: any) => p.id === entrada.produtoId
                      );
                      const fornecedor = fornecedores?.data?.find(
                        (f: any) => f.id === entrada.fornecedorId
                      );
                      const valorTotal =
                        parseFloat(entrada.valor) * entrada.quantidade;
                      return (
                        <TableRow key={entrada.id}>
                          <TableCell className="font-medium">
                            {produto?.nome || "-"}
                          </TableCell>
                          <TableCell>{entrada.quantidade}</TableCell>
                          <TableCell className="text-gray-600">
                            R$ {parseFloat(entrada.valor).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-gray-600 font-medium">
                            R$ {valorTotal.toFixed(2)}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {fornecedor?.nome || "-"}
                          </TableCell>
                          <TableCell className="text-gray-600 text-sm">
                            {new Date(entrada.dataEntrada).toLocaleDateString(
                              "pt-BR"
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8">
                        <p className="text-gray-500">
                          Nenhuma entrada registrada
                        </p>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
