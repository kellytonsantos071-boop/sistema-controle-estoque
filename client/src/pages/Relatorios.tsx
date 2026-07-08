import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Download, FileText } from "lucide-react";
import { toast } from "sonner";

export default function Relatorios() {
  const [filtroData, setFiltroData] = useState({
    dataInicio: new Date(new Date().getFullYear(), 0, 1)
      .toISOString()
      .split("T")[0],
    dataFim: new Date().toISOString().split("T")[0],
  });

  const { data: produtos } = trpc.produtos.list.useQuery({
    limit: 1000,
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

  const { data: entradas } = trpc.entradas.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const { data: saidas } = trpc.saidas.list.useQuery({
    limit: 1000,
    offset: 0,
  });

  const filtrarPorData = (data: any[], campo: string) => {
    if (!data) return [];
    return data.filter((item: any) => {
      const itemDate = new Date(item[campo]).toISOString().split("T")[0];
      return (
        itemDate >= filtroData.dataInicio && itemDate <= filtroData.dataFim
      );
    });
  };

  const entradasFiltradas = filtrarPorData(entradas?.data || [], "dataEntrada");
  const saidasFiltradas = filtrarPorData(saidas?.data || [], "dataSaida");

  const gerarRelatorioPDF = (tipo: string) => {
    try {
      let conteudo = "";

      if (tipo === "estoque") {
        conteudo = "RELATÓRIO DE ESTOQUE\n";
        conteudo += `Data: ${new Date().toLocaleDateString("pt-BR")}\n\n`;
        conteudo += "Código\tNome\tCategoria\tFornecedor\tQtd\tEstoque Mín\tPreço Compra\tPreço Venda\tValor Total\n";

        produtos?.data?.forEach((p: any) => {
          const categoria = categorias?.data?.find((c: any) => c.id === p.categoriaId);
          const fornecedor = fornecedores?.data?.find(
            (f: any) => f.id === p.fornecedorId
          );
          const valorTotal =
            parseFloat(p.precoCompra) * p.quantidade;
          conteudo += `${p.codigo}\t${p.nome}\t${categoria?.nome || "-"}\t${
            fornecedor?.nome || "-"
          }\t${p.quantidade}\t${p.estoqueMinimo}\tR$ ${parseFloat(
            p.precoCompra
          ).toFixed(2)}\tR$ ${parseFloat(p.precoVenda).toFixed(2)}\tR$ ${valorTotal.toFixed(
            2
          )}\n`;
        });
      } else if (tipo === "entradas") {
        conteudo = "RELATÓRIO DE ENTRADAS\n";
        conteudo += `Período: ${filtroData.dataInicio} a ${filtroData.dataFim}\n`;
        conteudo += `Data: ${new Date().toLocaleDateString("pt-BR")}\n\n`;
        conteudo += "Produto\tQuantidade\tValor Unitário\tValor Total\tFornecedor\tData\n";

        entradasFiltradas.forEach((e: any) => {
          const produto = produtos?.data?.find((p: any) => p.id === e.produtoId);
          const fornecedor = fornecedores?.data?.find(
            (f: any) => f.id === e.fornecedorId
          );
          const valorTotal = parseFloat(e.valor) * e.quantidade;
          conteudo += `${produto?.nome || "-"}\t${e.quantidade}\tR$ ${parseFloat(
            e.valor
          ).toFixed(2)}\tR$ ${valorTotal.toFixed(2)}\t${
            fornecedor?.nome || "-"
          }\t${new Date(e.dataEntrada).toLocaleDateString("pt-BR")}\n`;
        });
      } else if (tipo === "saidas") {
        conteudo = "RELATÓRIO DE SAÍDAS\n";
        conteudo += `Período: ${filtroData.dataInicio} a ${filtroData.dataFim}\n`;
        conteudo += `Data: ${new Date().toLocaleDateString("pt-BR")}\n\n`;
        conteudo += "Produto\tQuantidade\tDestino\tData\tObservação\n";

        saidasFiltradas.forEach((s: any) => {
          const produto = produtos?.data?.find((p: any) => p.id === s.produtoId);
          conteudo += `${produto?.nome || "-"}\t${s.quantidade}\t${s.destino}\t${new Date(
            s.dataSaida
          ).toLocaleDateString("pt-BR")}\t${s.observacao || "-"}\n`;
        });
      }

      // Criar blob e download
      const blob = new Blob([conteudo], { type: "text/plain" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio_${tipo}_${new Date().toISOString().split("T")[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success("Relatório exportado com sucesso!");
    } catch (error) {
      toast.error("Erro ao exportar relatório");
    }
  };

  const calcularTotalEntradas = () => {
    return entradasFiltradas.reduce(
      (total: number, e: any) =>
        total + parseFloat(e.valor) * e.quantidade,
      0
    );
  };

  const calcularTotalSaidas = () => {
    return saidasFiltradas.reduce(
      (total: number, s: any) =>
        total + parseFloat(s.quantidade),
      0
    );
  };

  const calcularValorEstoque = () => {
    return produtos?.data?.reduce(
      (total: number, p: any) =>
        total + parseFloat(p.precoCompra) * p.quantidade,
      0
    ) || 0;
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Relatórios</h1>
          <p className="text-gray-600 mt-2">
            Gere relatórios de estoque, entradas e saídas
          </p>
        </div>

        <Tabs defaultValue="estoque" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="estoque">Estoque</TabsTrigger>
            <TabsTrigger value="entradas">Entradas</TabsTrigger>
            <TabsTrigger value="saidas">Saídas</TabsTrigger>
          </TabsList>

          <TabsContent value="estoque" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Relatório de Estoque Geral</CardTitle>
                  <Button
                    onClick={() => gerarRelatorioPDF("estoque")}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  <Card className="bg-blue-50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-gray-600">Total de Produtos</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {produtos?.data?.length || 0}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-green-50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-gray-600">Itens em Estoque</p>
                      <p className="text-2xl font-bold text-green-600">
                        {produtos?.data?.reduce(
                          (total: number, p: any) => total + p.quantidade,
                          0
                        ) || 0}
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-purple-50">
                    <CardContent className="pt-6">
                      <p className="text-sm text-gray-600">Valor Total</p>
                      <p className="text-2xl font-bold text-purple-600">
                        R$ {calcularValorEstoque().toFixed(2)}
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Código</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Fornecedor</TableHead>
                        <TableHead>Quantidade</TableHead>
                        <TableHead>Est. Mín</TableHead>
                        <TableHead>Preço Compra</TableHead>
                        <TableHead>Preço Venda</TableHead>
                        <TableHead>Valor Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {produtos?.data && produtos.data.length > 0 ? (
                        produtos.data.map((p: any) => {
                          const categoria = categorias?.data?.find(
                            (c: any) => c.id === p.categoriaId
                          );
                          const fornecedor = fornecedores?.data?.find(
                            (f: any) => f.id === p.fornecedorId
                          );
                          const valorTotal =
                            parseFloat(p.precoCompra) * p.quantidade;
                          return (
                            <TableRow key={p.id}>
                              <TableCell className="font-medium">
                                {p.codigo}
                              </TableCell>
                              <TableCell>{p.nome}</TableCell>
                              <TableCell className="text-gray-600">
                                {categoria?.nome || "-"}
                              </TableCell>
                              <TableCell className="text-gray-600">
                                {fornecedor?.nome || "-"}
                              </TableCell>
                              <TableCell>
                                <span
                                  className={`px-2 py-1 rounded text-xs font-medium ${
                                    p.quantidade <= p.estoqueMinimo
                                      ? "bg-red-100 text-red-800"
                                      : "bg-green-100 text-green-800"
                                  }`}
                                >
                                  {p.quantidade}
                                </span>
                              </TableCell>
                              <TableCell>{p.estoqueMinimo}</TableCell>
                              <TableCell className="text-gray-600">
                                R$ {parseFloat(p.precoCompra).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-gray-600">
                                R$ {parseFloat(p.precoVenda).toFixed(2)}
                              </TableCell>
                              <TableCell className="font-medium">
                                R$ {valorTotal.toFixed(2)}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ) : (
                        <TableRow>
                          <TableCell colSpan={9} className="text-center py-8">
                            <p className="text-gray-500">
                              Nenhum produto cadastrado
                            </p>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="entradas" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Relatório de Entradas</CardTitle>
                  <Button
                    onClick={() => gerarRelatorioPDF("entradas")}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <Label htmlFor="dataInicio">Data Início</Label>
                    <Input
                      id="dataInicio"
                      type="date"
                      value={filtroData.dataInicio}
                      onChange={(e) =>
                        setFiltroData({
                          ...filtroData,
                          dataInicio: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="dataFim">Data Fim</Label>
                    <Input
                      id="dataFim"
                      type="date"
                      value={filtroData.dataFim}
                      onChange={(e) =>
                        setFiltroData({
                          ...filtroData,
                          dataFim: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <Card className="bg-green-50 mb-6">
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">Valor Total de Entradas</p>
                    <p className="text-3xl font-bold text-green-600">
                      R$ {calcularTotalEntradas().toFixed(2)}
                    </p>
                  </CardContent>
                </Card>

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
                      {entradasFiltradas && entradasFiltradas.length > 0 ? (
                        entradasFiltradas.map((e: any) => {
                          const produto = produtos?.data?.find(
                            (p: any) => p.id === e.produtoId
                          );
                          const fornecedor = fornecedores?.data?.find(
                            (f: any) => f.id === e.fornecedorId
                          );
                          const valorTotal =
                            parseFloat(e.valor) * e.quantidade;
                          return (
                            <TableRow key={e.id}>
                              <TableCell className="font-medium">
                                {produto?.nome || "-"}
                              </TableCell>
                              <TableCell>{e.quantidade}</TableCell>
                              <TableCell className="text-gray-600">
                                R$ {parseFloat(e.valor).toFixed(2)}
                              </TableCell>
                              <TableCell className="font-medium">
                                R$ {valorTotal.toFixed(2)}
                              </TableCell>
                              <TableCell className="text-gray-600">
                                {fornecedor?.nome || "-"}
                              </TableCell>
                              <TableCell className="text-gray-600 text-sm">
                                {new Date(e.dataEntrada).toLocaleDateString(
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
                              Nenhuma entrada no período
                            </p>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="saidas" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>Relatório de Saídas</CardTitle>
                  <Button
                    onClick={() => gerarRelatorioPDF("saidas")}
                    className="bg-red-600 hover:bg-red-700"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Exportar
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <Label htmlFor="dataInicio2">Data Início</Label>
                    <Input
                      id="dataInicio2"
                      type="date"
                      value={filtroData.dataInicio}
                      onChange={(e) =>
                        setFiltroData({
                          ...filtroData,
                          dataInicio: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="dataFim2">Data Fim</Label>
                    <Input
                      id="dataFim2"
                      type="date"
                      value={filtroData.dataFim}
                      onChange={(e) =>
                        setFiltroData({
                          ...filtroData,
                          dataFim: e.target.value,
                        })
                      }
                    />
                  </div>
                </div>

                <Card className="bg-red-50 mb-6">
                  <CardContent className="pt-6">
                    <p className="text-sm text-gray-600">Total de Saídas</p>
                    <p className="text-3xl font-bold text-red-600">
                      {calcularTotalSaidas()} unidades
                    </p>
                  </CardContent>
                </Card>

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
                      {saidasFiltradas && saidasFiltradas.length > 0 ? (
                        saidasFiltradas.map((s: any) => {
                          const produto = produtos?.data?.find(
                            (p: any) => p.id === s.produtoId
                          );
                          return (
                            <TableRow key={s.id}>
                              <TableCell className="font-medium">
                                {produto?.nome || "-"}
                              </TableCell>
                              <TableCell>{s.quantidade}</TableCell>
                              <TableCell className="text-gray-600">
                                {s.destino}
                              </TableCell>
                              <TableCell className="text-gray-600 text-sm">
                                {new Date(s.dataSaida).toLocaleDateString(
                                  "pt-BR"
                                )}
                              </TableCell>
                              <TableCell className="text-gray-600 text-sm">
                                {s.observacao || "-"}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      ) : (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-8">
                            <p className="text-gray-500">
                              Nenhuma saída no período
                            </p>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
