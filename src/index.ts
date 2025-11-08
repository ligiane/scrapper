import axios from "axios";
import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";

const fundos = [
  "AFHI11",
  "ALZR11",
  "BRCO11",
  "BTLG11",
  "GARE11",
  "HGBS11",
  "HGCR11",
  "HGLG11",
  "HGRE11",
  "HGRU11",
  "HSML11",
  "KNCR11",
  "KNHF11",
  "KNIP11",
  "KNRI11",
  "KNSC11",
  "LVBI11",
  "PCIP11",
  "PMLL11",
  "PVBI11",
  "RBRR11",
  "RBVA11",
  "TEPP11",
  "TRXF11",
  "XPML11",
];

interface ResultadoFundo {
  fundo: string;
  pvp: string;
  status: string;
}

async function scrapeFundo(fundo: string): Promise<ResultadoFundo> {
  try {
    const url = `https://investidor10.com.br/fiis/${fundo.toLowerCase()}/`;

    console.log(`Consultando ${fundo}...`);

    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);
    const pvp = $("#cards-ticker > div:nth-child(3) > div:nth-child(2) > span")
      .text()
      .trim();

    return {
      fundo,
      pvp: pvp || "N/A",
      status: "Sucesso",
    };
  } catch (error) {
    console.error(
      `Erro ao consultar ${fundo}:`,
      error instanceof Error ? error.message : error
    );
    return {
      fundo,
      pvp: "N/A",
      status: "Erro",
    };
  }
}

async function scrapeAllFundos() {
  console.log("Iniciando scraping de fundos imobiliários...\n");

  const resultados: ResultadoFundo[] = [];

  // Processar fundos com delay para evitar sobrecarga
  for (const fundo of fundos) {
    const resultado = await scrapeFundo(fundo);
    resultados.push(resultado);

    // Delay de 1 segundo entre requisições
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  // Criar CSV
  const csvHeader = "Fundo,P/VP,Status\n";
  const csvRows = resultados
    .map((r) => `${r.fundo},${r.pvp},${r.status}`)
    .join("\n");
  const csvContent = csvHeader + csvRows;

  // Salvar arquivo
  const outputPath = path.join(process.cwd(), "resultados_fiis.csv");
  fs.writeFileSync(outputPath, csvContent, "utf-8");

  console.log(`\n✓ Scraping concluído!`);
  console.log(`✓ Arquivo salvo em: ${outputPath}`);
  console.log(`\nResumo:`);
  console.log(`- Total de fundos: ${resultados.length}`);
  console.log(
    `- Sucessos: ${resultados.filter((r) => r.status === "Sucesso").length}`
  );
  console.log(
    `- Erros: ${resultados.filter((r) => r.status === "Erro").length}`
  );
}

scrapeAllFundos();
