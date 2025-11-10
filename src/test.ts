import axios from "axios";
import * as cheerio from "cheerio";

async function testSelector() {
  const url = "https://investidor10.com.br/acoes/vale3/";

  const response = await axios.get(url, {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  });

  const $ = cheerio.load(response.data);

  // Testar diferentes seletores
  console.log("Testando seletores para VALE3:\n");

  console.log(
    "1. #table-balance-results tbody tr:nth-child(9) td:nth-child(2) div:nth-child(1)"
  );
  console.log(
    "Resultado:",
    $(
      "#table-balance-results tbody tr:nth-child(9) td:nth-child(2) div:nth-child(1)"
    )
      .text()
      .trim()
  );

  console.log(
    "\n2. #table-balance-results tbody tr:nth-child(9) td:nth-child(2)"
  );
  console.log(
    "Resultado:",
    $("#table-balance-results tbody tr:nth-child(9) td:nth-child(2)")
      .text()
      .trim()
  );

  console.log("\n3. Toda a linha 9:");
  console.log(
    "Resultado:",
    $("#table-balance-results tbody tr:nth-child(9)").text().trim()
  );

  console.log("\n4. Verificando se a tabela existe:");
  console.log("Tabela encontrada:", $("#table-balance-results").length > 0);
}

testSelector();
