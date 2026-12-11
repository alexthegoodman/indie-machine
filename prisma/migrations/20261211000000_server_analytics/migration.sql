-- CreateTable
CREATE TABLE "server_user_agents" (
    "id" SERIAL NOT NULL,
    "ua" TEXT NOT NULL,
    "browser" TEXT,
    "os" TEXT,
    "device" TEXT NOT NULL,
    "verdict" TEXT NOT NULL,

    CONSTRAINT "server_user_agents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "server_page_hits" (
    "id" BIGSERIAL NOT NULL,
    "day" DATE NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "uaId" INTEGER NOT NULL,
    "verdict" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 1,

    CONSTRAINT "server_page_hits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "server_user_agents_ua_key" ON "server_user_agents"("ua");

-- CreateIndex
CREATE INDEX "server_user_agents_verdict_idx" ON "server_user_agents"("verdict");

-- CreateIndex
CREATE INDEX "server_page_hits_day_verdict_idx" ON "server_page_hits"("day", "verdict");

-- CreateIndex
CREATE INDEX "server_page_hits_path_day_idx" ON "server_page_hits"("path", "day");

-- CreateIndex
CREATE INDEX "server_page_hits_uaId_day_idx" ON "server_page_hits"("uaId", "day");

-- CreateIndex
CREATE UNIQUE INDEX "server_page_hits_day_visitorHash_path_uaId_key" ON "server_page_hits"("day", "visitorHash", "path", "uaId");

-- AddForeignKey
ALTER TABLE "server_page_hits" ADD CONSTRAINT "server_page_hits_uaId_fkey" FOREIGN KEY ("uaId") REFERENCES "server_user_agents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
