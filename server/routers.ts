import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  getCategorias,
  getCategoriaById,
  createCategoria,
  updateCategoria,
  deleteCategoria,
  getFornecedores,
  getFornecedorById,
  createFornecedor,
  updateFornecedor,
  deleteFornecedor,
  getProdutos,
  getProdutoById,
  getProdutoByCodigo,
  createProduto,
  updateProduto,
  deleteProduto,
  getEntradas,
  createEntrada,
  getSaidas,
  createSaida,
  getDashboardStats,
  createLog,
} from "./db";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ============ DASHBOARD ============
  dashboard: router({
    stats: protectedProcedure.query(async () => {
      const stats = await getDashboardStats();
      return stats || {
        totalProdutos: 0,
        produtosEstoqueBaixo: 0,
        totalCategorias: 0,
        totalFornecedores: 0,
      };
    }),
  }),

  // ============ CATEGORIAS ============
  categorias: router({
    list: protectedProcedure
      .input(
        z.object({
          search: z.string().optional(),
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const result = await getCategorias(input.search, input.limit, input.offset);
        return result;
      }),

    byId: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const categoria = await getCategoriaById(input.id);
        if (!categoria) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Categoria não encontrada",
          });
        }
        return categoria;
      }),

    create: protectedProcedure
      .input(
        z.object({
          nome: z.string().min(1, "Nome é obrigatório"),
          descricao: z.string().optional(),
          status: z.enum(["ativo", "inativo"]).default("ativo"),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createCategoria(input);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "CREATE",
          tabela: "categorias",
          descricao: `Categoria criada: ${input.nome}`,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          nome: z.string().optional(),
          descricao: z.string().optional(),
          status: z.enum(["ativo", "inativo"]).optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await updateCategoria(id, data);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "UPDATE",
          tabela: "categorias",
          registroId: id,
          descricao: `Categoria atualizada: ${id}`,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await deleteCategoria(input.id);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "DELETE",
          tabela: "categorias",
          registroId: input.id,
          descricao: `Categoria deletada: ${input.id}`,
        });
      }),
  }),

  // ============ FORNECEDORES ============
  fornecedores: router({
    list: protectedProcedure
      .input(
        z.object({
          search: z.string().optional(),
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const result = await getFornecedores(input.search, input.limit, input.offset);
        return result;
      }),

    byId: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const fornecedor = await getFornecedorById(input.id);
        if (!fornecedor) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Fornecedor não encontrado",
          });
        }
        return fornecedor;
      }),

    create: protectedProcedure
      .input(
        z.object({
          nome: z.string().min(1, "Nome é obrigatório"),
          cnpj: z.string().min(1, "CNPJ é obrigatório"),
          telefone: z.string().optional(),
          email: z.string().email().optional(),
          cidade: z.string().optional(),
          estado: z.string().optional(),
          endereco: z.string().optional(),
          observacao: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const result = await createFornecedor(input);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "CREATE",
          tabela: "fornecedores",
          descricao: `Fornecedor criado: ${input.nome}`,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          nome: z.string().optional(),
          cnpj: z.string().optional(),
          telefone: z.string().optional(),
          email: z.string().optional(),
          cidade: z.string().optional(),
          estado: z.string().optional(),
          endereco: z.string().optional(),
          observacao: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        await updateFornecedor(id, data);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "UPDATE",
          tabela: "fornecedores",
          registroId: id,
          descricao: `Fornecedor atualizado: ${id}`,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await deleteFornecedor(input.id);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "DELETE",
          tabela: "fornecedores",
          registroId: input.id,
          descricao: `Fornecedor deletado: ${input.id}`,
        });
      }),
  }),

  // ============ PRODUTOS ============
  produtos: router({
    list: protectedProcedure
      .input(
        z.object({
          search: z.string().optional(),
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const result = await getProdutos(input.search, input.limit, input.offset);
        return result;
      }),

    byId: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const produto = await getProdutoById(input.id);
        if (!produto) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Produto não encontrado",
          });
        }
        return produto;
      }),

    create: protectedProcedure
      .input(
        z.object({
          codigo: z.string().min(1, "Código é obrigatório"),
          nome: z.string().min(1, "Nome é obrigatório"),
          categoriaId: z.number(),
          fornecedorId: z.number(),
          precoCompra: z.string().or(z.number()),
          precoVenda: z.string().or(z.number()),
          quantidade: z.number().default(0),
          estoqueMinimo: z.number().default(0),
          descricao: z.string().optional(),
          imagemUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Validar se código já existe
        const existing = await getProdutoByCodigo(input.codigo);
        if (existing) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Código de produto já existe",
          });
        }

        const result = await createProduto(input);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "CREATE",
          tabela: "produtos",
          descricao: `Produto criado: ${input.nome}`,
        });
        return result;
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          nome: z.string().optional(),
          categoriaId: z.number().optional(),
          fornecedorId: z.number().optional(),
          precoCompra: z.string().or(z.number()).optional(),
          precoVenda: z.string().or(z.number()).optional(),
          quantidade: z.number().optional(),
          estoqueMinimo: z.number().optional(),
          descricao: z.string().optional(),
          imagemUrl: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        const { id, ...data } = input;
        const updateData: any = {};
        Object.entries(data).forEach(([key, value]) => {
          if (value !== undefined) {
            if (key === 'precoCompra' || key === 'precoVenda') {
              updateData[key] = String(value);
            } else {
              updateData[key] = value;
            }
          }
        });
        await updateProduto(id, updateData);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "UPDATE",
          tabela: "produtos",
          registroId: id,
          descricao: `Produto atualizado: ${id}`,
        });
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input, ctx }) => {
        await deleteProduto(input.id);
        await createLog({
          usuarioId: ctx.user?.id,
          acao: "DELETE",
          tabela: "produtos",
          registroId: input.id,
          descricao: `Produto deletado: ${input.id}`,
        });
      }),
  }),

  // ============ ENTRADAS ============
  entradas: router({
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const result = await getEntradas(input.limit, input.offset);
        return result;
      }),

    create: protectedProcedure
      .input(
        z.object({
          produtoId: z.number(),
          quantidade: z.number().min(1, "Quantidade deve ser maior que 0"),
          valor: z.string().or(z.number()),
          fornecedorId: z.number(),
          dataEntrada: z.date().optional(),
          observacao: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Validar se produto existe
        const produto = await getProdutoById(input.produtoId);
        if (!produto) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Produto não encontrado",
          });
        }

        // Criar entrada
        const result = await createEntrada({
          ...input,
          usuarioId: ctx.user?.id || 0,
        });

        // Atualizar estoque do produto
        const novaQuantidade = (produto.quantidade || 0) + input.quantidade;
        await updateProduto(input.produtoId, { quantidade: novaQuantidade });

        await createLog({
          usuarioId: ctx.user?.id,
          acao: "CREATE",
          tabela: "entradas",
          descricao: `Entrada criada: ${input.quantidade} unidades do produto ${input.produtoId}`,
        });

        return result;
      }),
  }),

  // ============ SAÍDAS ============
  saidas: router({
    list: protectedProcedure
      .input(
        z.object({
          limit: z.number().default(10),
          offset: z.number().default(0),
        })
      )
      .query(async ({ input }) => {
        const result = await getSaidas(input.limit, input.offset);
        return result;
      }),

    create: protectedProcedure
      .input(
        z.object({
          produtoId: z.number(),
          quantidade: z.number().min(1, "Quantidade deve ser maior que 0"),
          destino: z.string().min(1, "Destino é obrigatório"),
          dataSaida: z.date().optional(),
          observacao: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Validar se produto existe
        const produto = await getProdutoById(input.produtoId);
        if (!produto) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Produto não encontrado",
          });
        }

        // Validar estoque
        if ((produto.quantidade || 0) < input.quantidade) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Estoque insuficiente para esta saída",
          });
        }

        // Criar saída
        const result = await createSaida({
          ...input,
          usuarioId: ctx.user?.id || 0,
        });

        // Atualizar estoque do produto
        const novaQuantidade = (produto.quantidade || 0) - input.quantidade;
        await updateProduto(input.produtoId, { quantidade: novaQuantidade });

        await createLog({
          usuarioId: ctx.user?.id,
          acao: "CREATE",
          tabela: "saidas",
          descricao: `Saída criada: ${input.quantidade} unidades do produto ${input.produtoId}`,
        });

        return result;
      }),
  }),
});

export type AppRouter = typeof appRouter;
