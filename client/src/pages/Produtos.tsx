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
import { Plus, Pencil, Trash2, Search, Upload } from "lucide-react";
import { toast } from "sonner";

export default function Produtos() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    codigo: "",
    nome: "",
    categoriaId: "",
    fornecedorId: "",
    precoCompra: "",
    precoVenda: "",
    quantidade: "0",
    estoqueMinimo: "0",
    descricao: "",
    imagemUrl: "",
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  const { data: produtos, refetch } = trpc.produtos.list.useQuery({
    search,
    limit: 100,
    offset: 0,
  });

  const { data: categorias } = trpc.categorias.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const { data: fornecedores } = trpc.fornecedores.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const createMutation = trpc.produtos.create.useMutation({
    onSuccess: () => {
      toast.success("Produto criado com sucesso!");
      setFormData({
        codigo: "",
        nome: "",
        categoriaId: "",
        fornecedorId: "",
        precoCompra: "",
        precoVenda: "",
        quantidade: "0",
        estoqueMinimo: "0",
        descricao: "",
        imagemUrl: "",
      });
      setImageFile(null);
      setOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao criar produto");
    },
  });

  const updateMutation = trpc.produtos.update.useMutation({
    onSuccess: () => {
      toast.success("Produto atualizado com sucesso!");
      setFormData({
        codigo: "",
        nome: "",
        categoriaId: "",
        fornecedorId: "",
        precoCompra: "",
        precoVenda: "",
        quantidade: "0",
        estoqueMinimo: "0",
        descricao: "",
        imagemUrl: "",
      });
      setImageFile(null);
      setEditingId(null);
      setOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao atualizar produto");
    },
  });

  const deleteMutation = trpc.produtos.delete.useMutation({
    onSuccess: () => {
      toast.success("Produto deletado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Erro ao deletar produto");
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Imagem deve ter no máximo 5MB");
        return;
      }
      setImageFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.codigo.trim()) {
      toast.error("Código do produto é obrigatório");
      return;
    }

    if (!formData.nome.trim()) {
      toast.error("Nome do produto é obrigatório");
      return;
    }

    if (!formData.categoriaId) {
      toast.error("Categoria é obrigatória");
      return;
    }

    if (!formData.fornecedorId) {
      toast.error("Fornecedor é obrigatório");
      return;
    }

    if (!formData.precoCompra) {
      toast.error("Preço de compra é obrigatório");
      return;
    }

    if (!formData.precoVenda) {
      toast.error("Preço de venda é obrigatório");
      return;
    }

    const submitData = {
      codigo: formData.codigo,
      nome: formData.nome,
      categoriaId: parseInt(formData.categoriaId),
      fornecedorId: parseInt(formData.fornecedorId),
      precoCompra: formData.precoCompra,
      precoVenda: formData.precoVenda,
      quantidade: parseInt(formData.quantidade) || 0,
      estoqueMinimo: parseInt(formData.estoqueMinimo) || 0,
      descricao: formData.descricao,
      imagemUrl: formData.imagemUrl,
    };

    if (editingId) {
      await updateMutation.mutateAsync({
        id: editingId,
        ...submitData,
      });
    } else {
      await createMutation.mutateAsync(submitData);
    }
  };

  const handleEdit = (produto: any) => {
    setEditingId(produto.id);
    setFormData({
      codigo: produto.codigo,
      nome: produto.nome,
      categoriaId: String(produto.categoriaId),
      fornecedorId: String(produto.fornecedorId),
      precoCompra: produto.precoCompra,
      precoVenda: produto.precoVenda,
      quantidade: String(produto.quantidade),
      estoqueMinimo: String(produto.estoqueMinimo),
      descricao: produto.descricao || "",
      imagemUrl: produto.imagemUrl || "",
    });
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Tem certeza que deseja deletar este produto?")) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) {
      setEditingId(null);
      setFormData({
        codigo: "",
        nome: "",
        categoriaId: "",
        fornecedorId: "",
        precoCompra: "",
        precoVenda: "",
        quantidade: "0",
        estoqueMinimo: "0",
        descricao: "",
        imagemUrl: "",
      });
      setImageFile(null);
    }
    setOpen(newOpen);
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Produtos</h1>
          <p className="text-gray-600 mt-2">Gerencie seu catálogo de produtos</p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Lista de Produtos</CardTitle>
              <Dialog open={open} onOpenChange={handleOpenChange}>
                <DialogTrigger asChild>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Produto
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>
                      {editingId ? "Editar Produto" : "Novo Produto"}
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="codigo">Código *</Label>
                        <Input
                          id="codigo"
                          value={formData.codigo}
                          onChange={(e) =>
                            setFormData({ ...formData, codigo: e.target.value })
                          }
                          placeholder="Ex: PROD001"
                          disabled={!!editingId}
                        />
                      </div>
                      <div>
                        <Label htmlFor="nome">Nome *</Label>
                        <Input
                          id="nome"
                          value={formData.nome}
                          onChange={(e) =>
                            setFormData({ ...formData, nome: e.target.value })
                          }
                          placeholder="Nome do produto"
                        />
                      </div>
                      <div>
                        <Label htmlFor="categoriaId">Categoria *</Label>
                        <Select
                          value={formData.categoriaId}
                          onValueChange={(value) =>
                            setFormData({ ...formData, categoriaId: value })
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione uma categoria" />
                          </SelectTrigger>
                          <SelectContent>
                            {categorias?.data?.map((cat: any) => (
                              <SelectItem key={cat.id} value={String(cat.id)}>
                                {cat.nome}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                      <div>
                        <Label htmlFor="precoCompra">Preço de Compra *</Label>
                        <Input
                          id="precoCompra"
                          type="number"
                          step="0.01"
                          value={formData.precoCompra}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              precoCompra: e.target.value,
                            })
                          }
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="precoVenda">Preço de Venda *</Label>
                        <Input
                          id="precoVenda"
                          type="number"
                          step="0.01"
                          value={formData.precoVenda}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              precoVenda: e.target.value,
                            })
                          }
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <Label htmlFor="quantidade">Quantidade</Label>
                        <Input
                          id="quantidade"
                          type="number"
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
                        <Label htmlFor="estoqueMinimo">Estoque Mínimo</Label>
                        <Input
                          id="estoqueMinimo"
                          type="number"
                          value={formData.estoqueMinimo}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              estoqueMinimo: e.target.value,
                            })
                          }
                          placeholder="0"
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="descricao">Descrição</Label>
                      <Textarea
                        id="descricao"
                        value={formData.descricao}
                        onChange={(e) =>
                          setFormData({ ...formData, descricao: e.target.value })
                        }
                        placeholder="Descrição do produto"
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="imagem">Imagem do Produto</Label>
                      <div className="flex gap-2">
                        <Input
                          id="imagem"
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          className="flex-1"
                        />
                        {imageFile && (
                          <span className="text-sm text-green-600 flex items-center">
                            ✓ {imageFile.name}
                          </span>
                        )}
                      </div>
                      {formData.imagemUrl && !imageFile && (
                        <p className="text-sm text-gray-500 mt-1">
                          Imagem atual: {formData.imagemUrl}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2 pt-4">
                      <Button
                        type="submit"
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                        disabled={
                          createMutation.isPending || updateMutation.isPending
                        }
                      >
                        {editingId ? "Atualizar" : "Criar"}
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
            <div className="mb-4 flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="Pesquisar produtos..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Código</TableHead>
                    <TableHead>Nome</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead>Fornecedor</TableHead>
                    <TableHead>Preço Compra</TableHead>
                    <TableHead>Preço Venda</TableHead>
                    <TableHead>Quantidade</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {produtos?.data && produtos.data.length > 0 ? (
                    produtos.data.map((produto: any) => {
                      const categoria = categorias?.data?.find(
                        (c: any) => c.id === produto.categoriaId
                      );
                      const fornecedor = fornecedores?.data?.find(
                        (f: any) => f.id === produto.fornecedorId
                      );
                      return (
                        <TableRow key={produto.id}>
                          <TableCell className="font-medium">
                            {produto.codigo}
                          </TableCell>
                          <TableCell>{produto.nome}</TableCell>
                          <TableCell className="text-gray-600">
                            {categoria?.nome || "-"}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            {fornecedor?.nome || "-"}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            R$ {parseFloat(produto.precoCompra).toFixed(2)}
                          </TableCell>
                          <TableCell className="text-gray-600">
                            R$ {parseFloat(produto.precoVenda).toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${
                                produto.quantidade <= produto.estoqueMinimo
                                  ? "bg-red-100 text-red-800"
                                  : "bg-green-100 text-green-800"
                              }`}
                            >
                              {produto.quantidade}
                            </span>
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(produto)}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 hover:text-red-700"
                                onClick={() => handleDelete(produto.id)}
                                disabled={deleteMutation.isPending}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8">
                        <p className="text-gray-500">
                          Nenhum produto encontrado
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
