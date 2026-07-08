import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Package, TrendingDown, FolderOpen, Building2 } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.dashboard.stats.useQuery();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="p-8">Carregando...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600 mt-2">Bem-vindo ao KS Tech - Controle de Estoque</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total de Produtos */}
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-500" />
                Total de Produtos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {stats?.totalProdutos || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Produtos cadastrados</p>
            </CardContent>
          </Card>

          {/* Produtos com Estoque Baixo */}
          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-amber-500" />
                Estoque Baixo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {stats?.produtosEstoqueBaixo || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Atenção necessária</p>
            </CardContent>
          </Card>

          {/* Total de Categorias */}
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-green-500" />
                Categorias
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {stats?.totalCategorias || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Categorias ativas</p>
            </CardContent>
          </Card>

          {/* Total de Fornecedores */}
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
                <Building2 className="w-4 h-4 text-purple-500" />
                Fornecedores
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {stats?.totalFornecedores || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">Fornecedores cadastrados</p>
            </CardContent>
          </Card>
        </div>

        {/* Seção de Boas-vindas */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-green-50 rounded-lg p-8 border border-blue-100">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Bem-vindo ao KS Tech
          </h2>
          <p className="text-gray-600">
            Sistema profissional de controle de estoque com funcionalidades completas de gestão de produtos, categorias, fornecedores e movimentações.
          </p>
          <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-sm">
              <p className="font-medium text-gray-900">📦 Gestão de Produtos</p>
              <p className="text-gray-600">Cadastre e gerencie seus produtos com facilidade</p>
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-900">📊 Relatórios Detalhados</p>
              <p className="text-gray-600">Acompanhe entradas, saídas e estoque em tempo real</p>
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-900">🔒 Segurança Garantida</p>
              <p className="text-gray-600">Seus dados protegidos com autenticação segura</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
