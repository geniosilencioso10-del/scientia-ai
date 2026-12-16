
const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");

// Importar os três motores
const { solveMath } = require("./engines/math-engine");
const { solvePhysics } = require("./engines/physics-engine");
const ScientiaChemistryEngine = require("./engines/chemistry-engine");

const app = express();

app.use(express.json({ limit: "7mb" }));

// Servir o website
app.use(express.static(path.join(__dirname, "public")));

// Limitar pedidos
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Muitas tentativas. Aguarda alguns minutos."
  }
});

// Formatar os resultados dos motores
function formatResult(result) {
  if (typeof result === "string") {
    return result;
  }

  if (!result || typeof result !== "object") {
    return "Não foi possível obter uma resolução.";
  }

  const lines = [];

  if (result.subject) {
    lines.push(`DISCIPLINA: ${result.subject}`);
  }

  if (result.topic || result.type) {
    lines.push(`TEMA: ${result.topic || result.type}`);
  }

  if (result.formula) {
    lines.push(`FÓRMULA: ${result.formula}`);
  }

  if (result.data) {
    lines.push("\nDADOS:");
    lines.push(
      typeof result.data === "string"
        ? result.data
        : JSON.stringify(result.data, null, 2)
    );
  }

  if (result.steps) {
    lines.push("\nRESOLUÇÃO PASSO A PASSO:");

    if (Array.isArray(result.steps)) {
      result.steps.forEach((step, index) => {
        lines.push(`${index + 1}. ${
          typeof step === "string"
            ? step
            : JSON.stringify(step)
        }`);
      });
    } else {
      lines.push(String(result.steps));
    }
  }

  if (result.answer !== undefined) {
    lines.push(`\nRESPOSTA FINAL:\n${result.answer}`);
  }

  if (result.message) {
    lines.push(`\n${result.message}`);
  }

  if (result.input) {
    lines.push(`\nExercício recebido: ${result.input}`);
  }

  return lines.length
    ? lines.join("\n")
    : JSON.stringify(result, null, 2);
}

// Verificar se o servidor está online
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    name: "Scientia AI",
    version: "2.0.0",
    engines: {
      mathematics: "connected",
      physics: "connected",
      chemistry: "connected"
    }
  });
});

// Motor principal de resolução
app.post("/api/solve", limiter, async (req, res) => {
  try {
    const { subject, problem } = req.body || {};

    if (!["Matemática", "Física", "Química"].includes(subject)) {
      return res.status(400).json({
        error: "Disciplina inválida."
      });
    }

    if (
      typeof problem !== "string" ||
      !problem.trim()
    ) {
      return res.status(400).json({
        error: "Escreve o exercício que pretendes resolver."
      });
    }

    if (problem.length > 10000) {
      return res.status(400).json({
        error: "O exercício é demasiado longo."
      });
    }

    let result;

    // MATEMÁTICA
    if (subject === "Matemática") {
      result = await solveMath(problem.trim());
    }

    // FÍSICA
    else if (subject === "Física") {
      result = await solvePhysics(problem.trim());
    }

    // QUÍMICA
    else if (subject === "Química") {
      result = await ScientiaChemistryEngine.solve(problem.trim());
    }

    if (!result) {
      return res.status(422).json({
        error: "Os motores não conseguiram resolver este exercício."
      });
    }

    return res.json({
      success: true,
      subject,
      answer: formatResult(result),
      result
    });

  } catch (error) {
    console.error("Erro na resolução:", error);

    return res.status(500).json({
      success: false,
      error: "Ocorreu um erro durante a resolução."
    });
  }
});

// Página não encontrada
app.use((req, res) => {
  res.status(404).json({
    error: "Rota não encontrada."
  });
});

// Iniciar servidor
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Scientia AI ativo na porta ${PORT}`);
  console.log("Motor de Matemática ligado.");
  console.log("Motor de Física ligado.");
  console.log("Motor de Química ligado.");
});
