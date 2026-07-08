import { eq, and, like, desc, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  users,
  categorias,
  fornecedores,
  produtos,
  entradas,
  saidas,
  logs,
  type Categoria,
  type Fornecedor,
  type Produto,
  type Entrada,
  type Saida,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ============ CATEGORIAS ============

export async function getCategorias(
  search?: string,
  limit: number = 10,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const data = await db
    .select()
    .from(categorias)
    .where(search ? like(categorias.nome, `%${search}%`) : undefined)
    .orderBy(desc(categorias.dataCadastro))
    .limit(limit)
    .offset(offset);

  return { data };
}

export async function getCategoriaById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(categorias)
    .where(eq(categorias.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createCategoria(data: {
  nome: string;
  descricao?: string;
  status?: "ativo" | "inativo";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(categorias).values({
    nome: data.nome,
    descricao: data.descricao,
    status: data.status || "ativo",
  });

  return result;
}

export async function updateCategoria(
  id: number,
  data: Partial<Categoria>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(categorias).set(data).where(eq(categorias.id, id));
}

export async function deleteCategoria(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(categorias).where(eq(categorias.id, id));
}

// ============ FORNECEDORES ============

export async function getFornecedores(
  search?: string,
  limit: number = 10,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const data = await db
    .select()
    .from(fornecedores)
    .where(search ? like(fornecedores.nome, `%${search}%`) : undefined)
    .orderBy(desc(fornecedores.dataCadastro))
    .limit(limit)
    .offset(offset);

  return { data };
}

export async function getFornecedorById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(fornecedores)
    .where(eq(fornecedores.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createFornecedor(data: {
  nome: string;
  cnpj: string;
  telefone?: string;
  email?: string;
  cidade?: string;
  estado?: string;
  endereco?: string;
  observacao?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(fornecedores).values(data);
  return result;
}

export async function updateFornecedor(
  id: number,
  data: Partial<Fornecedor>
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(fornecedores).set(data).where(eq(fornecedores.id, id));
}

export async function deleteFornecedor(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(fornecedores).where(eq(fornecedores.id, id));
}

// ============ PRODUTOS ============

export async function getProdutos(
  search?: string,
  limit: number = 10,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const data = await db
    .select()
    .from(produtos)
    .where(search ? like(produtos.nome, `%${search}%`) : undefined)
    .orderBy(desc(produtos.dataCadastro))
    .limit(limit)
    .offset(offset);

  return { data };
}

export async function getProdutoById(id: number) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(produtos)
    .where(eq(produtos.id, id))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function getProdutoByCodigo(codigo: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select()
    .from(produtos)
    .where(eq(produtos.codigo, codigo))
    .limit(1);

  return result.length > 0 ? result[0] : null;
}

export async function createProduto(data: {
  codigo: string;
  nome: string;
  categoriaId: number;
  fornecedorId: number;
  precoCompra: string | number;
  precoVenda: string | number;
  quantidade?: number;
  estoqueMinimo?: number;
  descricao?: string;
  imagemUrl?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(produtos).values({
    codigo: data.codigo,
    nome: data.nome,
    categoriaId: data.categoriaId,
    fornecedorId: data.fornecedorId,
    precoCompra: String(data.precoCompra),
    precoVenda: String(data.precoVenda),
    quantidade: data.quantidade || 0,
    estoqueMinimo: data.estoqueMinimo || 0,
    descricao: data.descricao,
    imagemUrl: data.imagemUrl,
  });

  return result;
}

export async function updateProduto(id: number, data: Partial<Produto>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(produtos).set(data).where(eq(produtos.id, id));
}

export async function deleteProduto(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(produtos).where(eq(produtos.id, id));
}

// ============ ENTRADAS ============

export async function getEntradas(
  limit: number = 10,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const data = await db
    .select()
    .from(entradas)
    .orderBy(desc(entradas.dataCadastro))
    .limit(limit)
    .offset(offset);

  return { data };
}

export async function createEntrada(data: {
  produtoId: number;
  quantidade: number;
  valor: string | number;
  fornecedorId: number;
  dataEntrada?: Date;
  observacao?: string;
  usuarioId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(entradas).values({
    produtoId: data.produtoId,
    quantidade: data.quantidade,
    valor: String(data.valor),
    fornecedorId: data.fornecedorId,
    dataEntrada: data.dataEntrada || new Date(),
    observacao: data.observacao,
    usuarioId: data.usuarioId,
  });

  return result;
}

// ============ SAÍDAS ============

export async function getSaidas(
  limit: number = 10,
  offset: number = 0
) {
  const db = await getDb();
  if (!db) return { data: [], total: 0 };

  const data = await db
    .select()
    .from(saidas)
    .orderBy(desc(saidas.dataCadastro))
    .limit(limit)
    .offset(offset);

  return { data };
}

export async function createSaida(data: {
  produtoId: number;
  quantidade: number;
  destino: string;
  dataSaida?: Date;
  observacao?: string;
  usuarioId: number;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(saidas).values({
    produtoId: data.produtoId,
    quantidade: data.quantidade,
    destino: data.destino,
    dataSaida: data.dataSaida || new Date(),
    observacao: data.observacao,
    usuarioId: data.usuarioId,
  });

  return result;
}

// ============ LOGS ============

export async function createLog(data: {
  usuarioId?: number;
  acao: string;
  tabela: string;
  registroId?: number;
  descricao?: string;
  ipAddress?: string;
}) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(logs).values(data);
}

// ============ DASHBOARD STATS ============

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  const totalProdutos = await db
    .select({ count: produtos.id })
    .from(produtos)
    .where(eq(produtos.status, "ativo"));

  const produtosEstoqueBaixo = await db
    .select({ count: produtos.id })
    .from(produtos)
    .where(
      and(
        eq(produtos.status, "ativo"),
      )
    );

  const totalCategorias = await db
    .select({ count: categorias.id })
    .from(categorias)
    .where(eq(categorias.status, "ativo"));

  const totalFornecedores = await db
    .select({ count: fornecedores.id })
    .from(fornecedores)
    .where(eq(fornecedores.status, "ativo"));

  return {
    totalProdutos: totalProdutos[0]?.count || 0,
    produtosEstoqueBaixo: produtosEstoqueBaixo[0]?.count || 0,
    totalCategorias: totalCategorias[0]?.count || 0,
    totalFornecedores: totalFornecedores[0]?.count || 0,
  };
}
