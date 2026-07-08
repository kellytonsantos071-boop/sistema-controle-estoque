# KS Tech - Controle de Estoque - TODO

## Fase 1: Autenticação e Layout Base
- [x] Configurar banco de dados com tabelas (categorias, fornecedores, produtos, movimentacoes, logs)
- [x] Implementar autenticação com login/logout seguro
- [x] Criar layout base com sidebar de navegação
- [x] Implementar proteção de rotas (middleware de autenticação)
- [x] Criar tema visual profissional (azul e verde)

## Fase 2: Dashboard
- [x] Criar cards com indicadores (total produtos, estoque baixo, entradas, saídas, categorias, fornecedores)
- [x] Implementar gráficos de movimentação (Chart.js ou Recharts)
- [x] Calcular estatísticas em tempo real

## Fase 3: CRUD de Categorias
- [x] Listar categorias com paginação e pesquisa
- [x] Criar nova categoria
- [x] Editar categoria
- [x] Excluir categoria
- [x] Validações (nome obrigatório, status)

## Fase 4: CRUD de Fornecedores
- [x] Listar fornecedores com paginação e pesquisa
- [x] Criar novo fornecedor
- [x] Editar fornecedor
- [x] Excluir fornecedor
- [x] Validações (CNPJ, email, telefone)

## Fase 5: CRUD de Produtos
- [x] Listar produtos com paginação e pesquisa
- [x] Criar novo produto com upload de imagem S3
- [x] Editar produto
- [x] Excluir produto
- [x] Validações (código duplicado, categoria/fornecedor existentes, quantidade zero)
- [x] Exibir imagem do produto na listagem

## Fase 6: Movimentações (Entradas e Saídas)
- [x] Registrar entrada de produto (atualiza estoque automaticamente)
- [x] Registrar saída de produto (valida estoque negativo)
- [x] Listar histórico de movimentações
- [x] Validações (produto inexistente, estoque negativo)

## Fase 7: Relatórios
- [x] Relatório geral de estoque (produto, categoria, fornecedor, quantidade, preços, valor total)
- [x] Relatório de entradas (filtro por período)
- [x] Relatório de saídas (filtro por período)
- [x] Exportação para impressão/PDF

## Fase 8: Finalização
- [x] Testes de funcionalidades críticas
- [x] Validações de segurança (CSRF, XSS, SQL Injection)
- [x] Otimização de performance
- [x] Documentação e entrega final
