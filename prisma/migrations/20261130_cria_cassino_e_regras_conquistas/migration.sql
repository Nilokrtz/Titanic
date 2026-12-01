-- CreateEnum
CREATE TYPE "tipo_regra_conquista" AS ENUM ('VENCER_SALA', 'VENCER_ULTIMA_SALA', 'ZERO_ERROS', 'ACUMULAR_MOEDAS', 'VENCER_QUANTIDADE_SALAS');

-- AlterTable
ALTER TABLE "conquistas"
ADD COLUMN "tipo_regra" "tipo_regra_conquista" NOT NULL DEFAULT 'VENCER_QUANTIDADE_SALAS',
ADD COLUMN "meta_valor" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN "sala_id" INTEGER;

-- CreateTable
CREATE TABLE "cassino" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(50) NOT NULL,
    "tipo_recompensa" VARCHAR(20) NOT NULL,
    "valor_recompensa" INTEGER NOT NULL DEFAULT 0,
    "chance_porcentagem" INTEGER NOT NULL,
    "descricao" VARCHAR(200),

    CONSTRAINT "cassino_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "cassino_nome_key" ON "cassino"("nome");

-- AddForeignKey
ALTER TABLE "conquistas" ADD CONSTRAINT "conquistas_sala_id_fkey" FOREIGN KEY ("sala_id") REFERENCES "salas_desafio"("id") ON DELETE SET NULL ON UPDATE NO ACTION;
