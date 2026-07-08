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
import { Plus, ArrowUp } from "lucide-react";
import { toast } from "sonner";

export default function Saidas() {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    produtoId: "",
    quantidade: "",
    destino: "",
    dataSaida: new Date().toISOString().split("T")[0],
    observacao: "",
  });

  const { data: saidas, refetch } = trpc.saidas.list.useQuery({
    limit: 100,
    offset: 0,
  });

  const { data: produtos } = trpc.produtos.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const createMutation = trpc.saidas.create.useMutation({
    onSuccess: () => {
      toast.success("Saída registrada com sucesso!");
      setFormData({
        produtoId: "",
        quantidade: "",
        destino: "",
        dataSaida: new Date().toISOString().split("T")[0],
        observacao: "",
      });
      setOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao registrar saída");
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

    if (!formData.destino.trim()) {
      toast.error("Destino é obrigatório");
      return;
    }

    await createMutation.mutateAsync({
      produtoId: parseInt(formData.produtoId),
      quantidade: parseInt(formData.quantidade),
      destino: formData.destino,
      dataSaida: new Date(formData.dataSaida),
      observacao: formData.observacao,
    });
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setFormData({
        produtoId: "",
        quantidade: "",
        destino: "",
        dataSaida: new Date().toISOString().split("T")[0],
        observacao: "",
      });
    }
    setOpen(newOpen);
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Saídas de Produtos</h1>
          <p className="text-gray-600 mt-2">Registre saídas de produtos do estoque</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Histórico de Saídas</CardTitle>
              <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Nova Saída
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Registrar Saída de Produto</DialogTitle>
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
                                {prod.codigo} - {prod.nome} (Est: {prod.quantidade})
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
                      <div className="col-span-2">
                        <Label htmlFor="destino">Destino *</Label>
                        <Input
                          id="destino"
                          value={formData.destino}
                          onChange={(e) =>
                            setFormData({ ...formData, destino: e.target.value })
                          }
                          placeholder="Ex: Venda, Devolução, Descarte"
                        />
                      </div>
                      <div className="col-span-2">
                        <Label htmlFor="dataSaida">Data da Saída *</Label>
                        <Input
                          id="dataSaida"
                          type="date"
                          value={formData.dataSaida}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              dataSaida: e.target.value,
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
                        placeholder="Observações sobre a saída"
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button
                        type="submit"
                        className="flex-1 bg-red-600 hover:bg-red-700"
                        disabled={createMutation.isPending}
                      >
                        Registrar Saída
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
                    <TableHead>Destino</TableHead>
                    <TableHead>Data</TableHead>
                    <TableHead>Observação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {saidas?.data && saidas.data.length > 0 ? (
                    saidas.data.map((saida: any) => {
                      const produto = produtos?.data?.find(
                        (p: any) => p.id === saida.produtoId
                      );
                      return (
                        <TableRow key={saida.id}>
                          <TableCell className="font-medium">
                            {produto?.nome || "-"}
                          </TableCell>
                          <TableCell>{saida.quantidade}</TableCell>
                          <TableCell className="text-gray-600">
                            {saida.destino}
                          </TableCell>
                          <TableCell className="text-gray-600 text-sm">
                            {new Date(saida.dataSaida).toLocaleDateString(
                              "pt-BR"
                            )}
                          </TableCell>
                          <TableCell className="text-gray-600 text-sm">
                            {saida.observacao || "-"}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8">
                        <p className="text-gray-500">
                          Nenhuma saída registrada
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
