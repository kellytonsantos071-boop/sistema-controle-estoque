import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * Tabela de usuários - gerenciada pelo Manus OAuth
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de categorias de produtos
 */
export const categorias = mysqlTable("categorias", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  descricao: text("descricao"),
  status: mysqlEnum("status", ["ativo", "inativo"]).default("ativo").notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Categoria = typeof categorias.$inferSelect;
export type InsertCategoria = typeof categorias.$inferInsert;

/**
 * Tabela de fornecedores
 */
export const fornecedores = mysqlTable("fornecedores", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 255 }).notNull(),
  cnpj: varchar("cnpj", { length: 20 }).notNull().unique(),
  telefone: varchar("telefone", { length: 20 }),
  email: varchar("email", { length: 320 }),
  cidade: varchar("cidade", { length: 255 }),
  estado: varchar("estado", { length: 2 }),
  endereco: text("endereco"),
  observacao: text("observacao"),
  status: mysqlEnum("status", ["ativo", "inativo"]).default("ativo").notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Fornecedor = typeof fornecedores.$inferSelect;
export type InsertFornecedor = typeof fornecedores.$inferInsert;

/**
 * Tabela de produtos
 */
export const produtos = mysqlTable("produtos", {
  id: int("id").autoincrement().primaryKey(),
  codigo: varchar("codigo", { length: 100 }).notNull().unique(),
  nome: varchar("nome", { length: 255 }).notNull(),
  categoriaId: int("categoriaId").notNull(),
  fornecedorId: int("fornecedorId").notNull(),
  precoCompra: decimal("precoCompra", { precision: 10, scale: 2 }).notNull(),
  precoVenda: decimal("precoVenda", { precision: 10, scale: 2 }).notNull(),
  quantidade: int("quantidade").default(0).notNull(),
  estoqueMinimo: int("estoqueMinimo").default(0).notNull(),
  descricao: text("descricao"),
  imagemUrl: varchar("imagemUrl", { length: 500 }),
  status: mysqlEnum("status", ["ativo", "inativo"]).default("ativo").notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Produto = typeof produtos.$inferSelect;
export type InsertProduto = typeof produtos.$inferInsert;

/**
 * Tabela de movimentações (entradas de produtos)
 */
export const entradas = mysqlTable("entradas", {
  id: int("id").autoincrement().primaryKey(),
  produtoId: int("produtoId").notNull(),
  quantidade: int("quantidade").notNull(),
  valor: decimal("valor", { precision: 10, scale: 2 }).notNull(),
  fornecedorId: int("fornecedorId").notNull(),
  dataEntrada: timestamp("dataEntrada").defaultNow().notNull(),
  observacao: text("observacao"),
  usuarioId: int("usuarioId").notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
});

export type Entrada = typeof entradas.$inferSelect;
export type InsertEntrada = typeof entradas.$inferInsert;

/**
 * Tabela de saídas de produtos
 */
export const saidas = mysqlTable("saidas", {
  id: int("id").autoincrement().primaryKey(),
  produtoId: int("produtoId").notNull(),
  quantidade: int("quantidade").notNull(),
  destino: varchar("destino", { length: 255 }).notNull(),
  dataSaida: timestamp("dataSaida").defaultNow().notNull(),
  observacao: text("observacao"),
  usuarioId: int("usuarioId").notNull(),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
});

export type Saida = typeof saidas.$inferSelect;
export type InsertSaida = typeof saidas.$inferInsert;

/**
 * Tabela de logs de auditoria
 */
export const logs = mysqlTable("logs", {
  id: int("id").autoincrement().primaryKey(),
  usuarioId: int("usuarioId"),
  acao: varchar("acao", { length: 255 }).notNull(),
  tabela: varchar("tabela", { length: 100 }).notNull(),
  registroId: int("registroId"),
  descricao: text("descricao"),
  ipAddress: varchar("ipAddress", { length: 45 }),
  dataCadastro: timestamp("dataCadastro").defaultNow().notNull(),
});

export type Log = typeof logs.$inferSelect;
export type InsertLog = typeof logs.$inferInsert;
