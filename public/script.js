
let selectedSubject = "";

function selectSubject(subject) {
  selectedSubject = subject;
  document.getElementById("subject").textContent = subject;
  document.getElementById("result").textContent = "";
}

function showResult(title, content) {
  const result = document.getElementById("result");
  result.textContent = title + "\n\n" + content;
}

function normalizeMath(expression) {
  return expression
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/,/g, ".")
    .replace(/\s+/g, "")
    .replace(/(\d)([a-zA-Z])/g, "$1*$2")
    .replace(/([a-zA-Z])(\d)/g, "$1*$2");
}

function solveMath(problem) {
  const expression = normalizeMath(problem);

  if (!expression) {
    throw new Error("Escreve uma expressão matemática.");
  }

  if (!/^[0-9a-zA-Z+\-*/^().=]+$/.test(expression)) {
    throw new Error("A expressão contém caracteres não suportados.");
  }

  if (expression.includes("=")) {
    const variables = expression.match(/[a-zA-Z]/g) || [];
    const variable = [...new Set(variables)][0] || "x";

    if (variables.some(v => v !== variable)) {
      throw new Error("Por enquanto, resolve equações com uma variável.");
    }

    const solution = nerdamer.solve(expression, variable).toString();

    return [
      "Tipo: Equação",
      "Equação: " + expression,
      "Variável: " + variable,
      "Resultado: " + (solution || "Não foi encontrada uma solução.")
    ].join("\n");
  }

  const answer = math.evaluate(expression);

  return [
    "Tipo: Expressão matemática",
    "Expressão: " + expression,
    "Cálculo: " + expression + " = " + answer,
    "Resposta final: " + answer
  ].join("\n");
}

function solvePhysics(problem) {
  const text = problem.toLowerCase();

  const numbers = text.match(/-?\d+(?:[.,]\d+)?/g);

  if (!numbers || numbers.length < 2) {
    throw new Error("Indica pelo menos dois valores numéricos e os respetivos dados.");
  }

  const values = numbers.map(Number);

  if (text.includes("velocidade") || text.includes("distância") || text.includes("distancia")) {
    const distance = values[0];
    const time = values[1];

    if (time === 0) {
      throw new Error("O tempo não pode ser zero.");
    }

    const velocity = distance / time;

    return [
      "Tema: Velocidade média",
      "Fórmula: v = d / t",
      "Distância: " + distance,
      "Tempo: " + time,
      "Cálculo: " + distance + " / " + time,
      "Resposta: " + velocity
    ].join("\n");
  }

  throw new Error("Ainda estamos a desenvolver este módulo. Experimenta um exercício sobre velocidade média.");
}

function solveChemistry(problem) {
  const text = problem.replace(/\s+/g, "");

  if (!/^[A-Za-z0-9()+\-=>]+$/.test(text)) {
    throw new Error("Verifica a escrita da equação química.");
  }

  if (!text.includes("->") && !text.includes("=>")) {
    throw new Error("Escreve uma equação química com os reagentes e produtos separados por ->.");
  }

  const equation = text.replace("=>", "->");

  // O balanceamento completo será implementado no próximo módulo.
  throw new Error(
    "A equação foi recebida: " + equation +
    "\nO motor de balanceamento químico será adicionado na próxima atualização."
  );
}

async function recognizeImage(file) {
  if (!window.Tesseract) {
    throw new Error("O reconhecimento de imagens não foi carregado.");
  }

  const result = await Tesseract.recognize(
    file,
    "por+eng",
    {
      logger: message => {
        if (message.status === "recognizing text") {
          document.getElementById("result").textContent =
            "A ler fotografia: " +
            Math.round(message.progress * 100) + "%";
        }
      }
    }
  );

  return result.data.text.trim();
}

async function solveProblem() {
  const problem = document.getElementById("problem").value.trim();
  const imageFile = document.getElementById("imageInput").files[0];
  const result = document.getElementById("result");
  const button = document.querySelector(".solve");

  if (!selectedSubject) {
    result.textContent = "Escolhe uma disciplina.";
    return;
  }

  if (!problem && !imageFile) {
    result.textContent = "Escreve ou carrega um exercício.";
    return;
  }

  if (imageFile && imageFile.size > 5 * 1024 * 1024) {
    result.textContent = "A imagem deve ter no máximo 5 MB.";
    return;
  }

  if (imageFile && !["image/jpeg", "image/png", "image/webp"].includes(imageFile.type)) {
    result.textContent = "Formato não suportado. Usa JPG, PNG ou WEBP.";
    return;
  }

  button.disabled = true;
  button.textContent = "A analisar...";

  try {
    let exercise = problem;

    if (imageFile) {
      const recognizedText = await recognizeImage(imageFile);

      if (!recognizedText) {
        throw new Error("Não consegui reconhecer o texto da fotografia.");
      }

      exercise = problem
        ? problem + "\n\nTexto reconhecido na fotografia:\n" + recognizedText
        : recognizedText;
    }

    let answer;

    if (selectedSubject === "Matemática") {
      answer = solveMath(exercise);
    } else if (selectedSubject === "Física") {
      answer = solvePhysics(exercise);
    } else if (selectedSubject === "Química") {
      answer = solveChemistry(exercise);
    } else {
      throw new Error("Disciplina não reconhecida.");
    }

    showResult("SCIENTIA AI — RESOLUÇÃO", answer);

  } catch (error) {
    showResult("Não foi possível resolver", error.message);
  } finally {
    button.disabled = false;
    button.textContent = "Resolver exercício →";
  }
}

document.getElementById("imageInput").addEventListener("change", function () {
  const file = this.files[0];

  if (file) {
    document.getElementById("result").textContent =
      "Fotografia selecionada: " + file.name;
  }
});
