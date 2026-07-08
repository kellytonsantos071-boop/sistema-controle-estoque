CREATE TABLE `categorias` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`descricao` text,
	`status` enum('ativo','inativo') NOT NULL DEFAULT 'ativo',
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `categorias_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `entradas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`produtoId` int NOT NULL,
	`quantidade` int NOT NULL,
	`valor` decimal(10,2) NOT NULL,
	`fornecedorId` int NOT NULL,
	`dataEntrada` timestamp NOT NULL DEFAULT (now()),
	`observacao` text,
	`usuarioId` int NOT NULL,
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `entradas_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `fornecedores` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nome` varchar(255) NOT NULL,
	`cnpj` varchar(20) NOT NULL,
	`telefone` varchar(20),
	`email` varchar(320),
	`cidade` varchar(255),
	`estado` varchar(2),
	`endereco` text,
	`observacao` text,
	`status` enum('ativo','inativo') NOT NULL DEFAULT 'ativo',
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `fornecedores_id` PRIMARY KEY(`id`),
	CONSTRAINT `fornecedores_cnpj_unique` UNIQUE(`cnpj`)
);
--> statement-breakpoint
CREATE TABLE `logs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`usuarioId` int,
	`acao` varchar(255) NOT NULL,
	`tabela` varchar(100) NOT NULL,
	`registroId` int,
	`descricao` text,
	`ipAddress` varchar(45),
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `logs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `produtos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`codigo` varchar(100) NOT NULL,
	`nome` varchar(255) NOT NULL,
	`categoriaId` int NOT NULL,
	`fornecedorId` int NOT NULL,
	`precoCompra` decimal(10,2) NOT NULL,
	`precoVenda` decimal(10,2) NOT NULL,
	`quantidade` int NOT NULL DEFAULT 0,
	`estoqueMinimo` int NOT NULL DEFAULT 0,
	`descricao` text,
	`imagemUrl` varchar(500),
	`status` enum('ativo','inativo') NOT NULL DEFAULT 'ativo',
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `produtos_id` PRIMARY KEY(`id`),
	CONSTRAINT `produtos_codigo_unique` UNIQUE(`codigo`)
);
--> statement-breakpoint
CREATE TABLE `saidas` (
	`id` int AUTO_INCREMENT NOT NULL,
	`produtoId` int NOT NULL,
	`quantidade` int NOT NULL,
	`destino` varchar(255) NOT NULL,
	`dataSaida` timestamp NOT NULL DEFAULT (now()),
	`observacao` text,
	`usuarioId` int NOT NULL,
	`dataCadastro` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `saidas_id` PRIMARY KEY(`id`)
);
