
const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");

const app = express();

app.use(express.json({ limit: "7mb" }));

app.use(express.static(path.join(__dirname, "public")));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  message: {
    error: "Muitas tentativas. Aguarda alguns minutos."
  }
});

app.get("/api/health", (req, res) => {
  res.json({ status: "Scientia AI online" });
});

app.post("/api/solve", limiter, async (req, res) => {
  try {
    const { subject, problem, image } = req.body || {};

    if (!["Matemática", "Física", "Química"].includes(subject)) {
      return res.status(400).json({
        error: "Disciplina inválida."
      });
    }

    if (
      (typeof problem !== "string" || !problem.trim()) &&
      !image
    ) {
      return res.status(400).json({
        error: "Envia um exercício."
      });
    }

    if (typeof problem === "string" && problem.length > 10000) {
      return res.status(400).json({
        error: "O exercício é demasiado longo."
      });
    }

    if (image && (
      typeof image !== "string" ||
      !/^data:image\/(jpeg|png|webp);base64,/i.test(image) ||
      image.length > 7_000_000
    )) {
      return res.status(400).json({
        error: "Imagem inválida ou demasiado grande."
      });
    }

    const content = [{
      type: "input_text",
      text: `És o Scientia AI, um professor virtual especializado em Matemática, Física e Química.

Disciplina: ${subject}

Exercício:
${problem || "Resolve o exercício da imagem."}

Explica em português:
1. Dados do problema.
2. Fórmulas necessárias.
3. Resolução passo a passo.
4. Explicação dos cálculos.
5. Resposta final.

Não inventes dados. Se não conseguires ler a imagem, pede outra fotografia.`
    }];

    if (image) {
      content.push({
        type: "input_image",
        image_url: image,
        detail: "high"
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
          input: [{
            role: "user",
            content
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Erro na IA:", data);
      return res.status(502).json({
        error: "Não foi possível resolver o exercício."
      });
    }

    res.json({
      answer: data.output_text ||
        "Não foi possível obter uma resposta."
    });

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Erro interno do servidor."
    });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Scientia AI ativo na porta ${PORT}`);
});
