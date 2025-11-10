import axios from "axios";
import * as cheerio from "cheerio";
import * as fs from "fs";
import * as path from "path";
import puppeteer, { Browser, Page } from "puppeteer";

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

const acoes = [
  "AXIA3",
  "AZZA3",
  "BBSE3",
  "BPAC11",
  "PRIO3",
  "SBSP3",
  "VALE3",
  "WEGE3",
  "CPFE3",
  "DIRR3",
  "FLRY3",
  "FRAS3",
  "GMAT3",
  "ITUB4",
  "MILS3",
  "MULT3",
  "PSSA3",
  "RADL3",
  "SLCE3",
  "TTEN3",
  "VIVA3",
  "VULC3",
];

interface ResultadoFundo {
  fundo: string;
  pvp: string;
  status: string;
}

interface ResultadoAcao {
  acao: string;
  dividaBruta: string;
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

async function scrapeAcao(
  acao: string,
  browser: Browser
): Promise<ResultadoAcao> {
  let page: Page | null = null;
  try {
    const url = `https://investidor10.com.br/acoes/${acao.toLowerCase()}/`;

    console.log(`Consultando ${acao}...`);

    // Usar puppeteer para carregar a página com JavaScript
    page = await browser.newPage();
    await page.setUserAgent(
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
    );
    await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 });

    // Esperar a tabela carregar
    await page.waitForSelector("#table-balance-results", { timeout: 10000 });

    // Extrair o HTML da página
    const html = await page.content();
    const $ = cheerio.load(html);

    // CSS Selector: #table-balance-results > tbody > tr:nth-child(9) > td:nth-child(2) > div.detail-value
    const dividaBruta = $(
      "#table-balance-results > tbody > tr:nth-child(9) > td:nth-child(2) > div.detail-value"
    )
      .text()
      .trim();

    return {
      acao,
      dividaBruta: dividaBruta || "N/A",
      status: "Sucesso",
    };
  } catch (error) {
    console.error(
      `Erro ao consultar ${acao}:`,
      error instanceof Error ? error.message : error
    );
    return {
      acao,
      dividaBruta: "N/A",
      status: "Erro",
    };
  } finally {
    if (page) {
      await page.close();
    }
  }
}

async function scrapeAllAcoes() {
  console.log("Iniciando scraping de ações...\n");

  const browser = await puppeteer.launch({ headless: true });
  const resultados: ResultadoAcao[] = [];

  try {
    // Processar ações com delay para evitar sobrecarga
    for (const acao of acoes) {
      const resultado = await scrapeAcao(acao, browser);
      resultados.push(resultado);

      // Delay de 1 segundo entre requisições
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  } finally {
    await browser.close();
  }

  // Criar CSV
  const csvHeader = "Acao,Divida_Bruta,Status\n";
  const csvRows = resultados
    .map((r) => `${r.acao},${r.dividaBruta},${r.status}`)
    .join("\n");
  const csvContent = csvHeader + csvRows;

  // Salvar arquivo
  const outputPath = path.join(process.cwd(), "resultados_acoes.csv");
  fs.writeFileSync(outputPath, csvContent, "utf-8");

  console.log(`\n✓ Scraping concluído!`);
  console.log(`✓ Arquivo salvo em: ${outputPath}`);
  console.log(`\nResumo:`);
  console.log(`- Total de ações: ${resultados.length}`);
  console.log(
    `- Sucessos: ${resultados.filter((r) => r.status === "Sucesso").length}`
  );
  console.log(
    `- Erros: ${resultados.filter((r) => r.status === "Erro").length}`
  );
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

async function main() {
  await scrapeAllFundos();
  console.log("\n" + "=".repeat(50) + "\n");
  await scrapeAllAcoes();
}

main();
