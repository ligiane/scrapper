import axios from "axios";
import * as cheerio from "cheerio";

async function scrapeInvestidor10() {
  try {
    const url = "https://investidor10.com.br/fiis/alzr11/";

    console.log("Buscando dados de:", url);

    const response = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
    });

    const $ = cheerio.load(response.data);
    const value = $(
      "#cards-ticker > div:nth-child(3) > div:nth-child(2) > span"
    )
      .text()
      .trim();

    console.log("Valor extraído:", value);

    return value;
  } catch (error) {
    if (error instanceof Error) {
      console.error("Erro ao fazer scraping:", error.message);
    } else {
      console.error("Erro desconhecido:", error);
    }
  }
}

scrapeInvestidor10();
