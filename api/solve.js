
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Método não permitido."
    });
  }

  try {
    const { subject, problem, image } = req.body || {};

    if (!subject || (!problem?.trim() && !image)) {
      return res.status(400).json({
        error: "Envia uma disciplina e um exercício."
      });
    }

    if (typeof problem !== "string" ||
        problem.length > 10000) {
      return res.status(400).json({
        error: "O texto do exercício é inválido ou demasiado longo."
      });
    }

    if (image) {
      const validImage =
        /^data:image\/(jpeg|png|webp);base64,/i.test(image);

      if (!validImage || image.length > 7_000_000) {
        return res.status(400).json({
          error: "Imagem inválida ou demasiado grande."
        });
      }
    }

    const content = [{
      type: "input_text",
      text: `És o Scientia AI, um assistente educativo especializado em Matemática, Física e Química.

Disciplina: ${subject}

Exercício:
${problem || "Resolve o exercício apresentado na fotografia."}

INSTRUÇÕES:
1. Interpreta corretamente o exercício.
2. Identifica os dados fornecidos.
3. Apresenta as fórmulas necessárias.
4. Resolve passo a passo.
5. Explica os cálculos de forma simples.
6. Apresenta a resposta final com unidades, quando aplicável.
7. Se a fotografia estiver ilegível, pede outra imagem.
8. Não inventes dados que não aparecem no exercício.

Responde em português.`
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
      console.error("Erro da API:", data);
      return res.status(502).json({
        error: "Não foi possível resolver o exercício."
      });
    }

    return res.status(200).json({
      answer: data.output_text || "Não foi possível obter uma resposta."
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      error: "Ocorreu um erro no servidor."
    });
  }
}
