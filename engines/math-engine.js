
const math = require("mathjs");
const nerdamer = require("nerdamer");

require("nerdamer/Algebra");
require("nerdamer/Calculus");
require("nerdamer/Solve");

function normalize(expression) {
  return String(expression)
    .replace(/[×·]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/π/g, "pi")
    .replace(/√/g, "sqrt")
    .replace(/,/g, ".")
    .trim();
}

function result(type, steps, answer) {
  return {
    subject: "Matemática",
    type,
    steps,
    answer
  };
}

function solveExpression(problem) {
  const expression = normalize(problem);

  if (!expression) {
    throw new Error("Escreve uma expressão matemática.");
  }

  const answer = math.evaluate(expression);

  return result(
    "Expressão matemática",
    [
      "Expressão apresentada: " + expression,
      "Aplicação das operações matemáticas.",
      "Resultado do cálculo: " + answer
    ],
    answer
  );
}

function solveEquation(problem) {
  const equation = normalize(problem);
  const variables = [...new Set(
    equation.match(/[a-zA-Z]/g) || []
  )].filter(v => !["e"].includes(v));

  if (!equation.includes("=")) {
    throw new Error("Escreve uma equação utilizando o sinal =.");
  }

  if (variables.length !== 1) {
    throw new Error(
      "Este módulo de equações aceita uma variável de cada vez."
    );
  }

  const variable = variables[0];

  const solutions = nerdamer.solve(
    equation,
    variable
  ).toString();

  if (!solutions || solutions === "[]") {
    throw new Error("Não foi encontrada uma solução.");
  }

  return result(
    "Equação algébrica",
    [
      "Equação: " + equation,
      "Incógnita: " + variable,
      "O sistema procura os valores que tornam os dois membros iguais.",
      "Solução encontrada: " + solutions
    ],
    solutions
  );
}

function solveDerivative(problem) {
  const expression = normalize(problem);
  const match = expression.match(
    /^(?:derivada|derivar|diff)\s*[:(]?\s*(.+)$/i
  );

  if (!match) {
    throw new Error(
      "Utiliza: derivada: x^2 + 3*x"
    );
  }

  const functionExpression = match[1]
    .replace(/\)$/g, "")
    .trim();

  const derivative = nerdamer(
    "diff(" + functionExpression + ",x)"
  ).toString();

  return result(
    "Derivada",
    [
      "Função original: f(x) = " + functionExpression,
      "Aplicamos as regras de diferenciação.",
      "Derivada obtida: " + derivative
    ],
    derivative
  );
}

function solveIntegral(problem) {
  const expression = normalize(problem);

  const match = expression.match(
    /^(?:integral|integrar)\s*[:(]?\s*(.+)$/i
  );

  if (!match) {
    throw new Error(
      "Utiliza: integral: 2*x + 3"
    );
  }

  const functionExpression = match[1]
    .replace(/\)$/g, "")
    .trim();

  const integral = nerdamer(
    "integrate(" + functionExpression + ",x)"
  ).toString();

  return result(
    "Integral indefinida",
    [
      "Função: " + functionExpression,
      "Aplicamos as regras de integração.",
      "Constante de integração: C",
      "Integral: " + integral + " + C"
    ],
    integral + " + C"
  );
}

function solveLimit(problem) {
  const expression = normalize(problem);

  const match = expression.match(
    /^limite\s*[:(]?\s*(.+?)\s*,\s*x\s*(?:->|→)\s*(-?\d+(?:\.\d+)?)\s*\)?$/i
  );

  if (!match) {
    throw new Error(
      "Utiliza: limite: (x^2-1)/(x-1), x->1"
    );
  }

  const functionExpression = match[1].trim();
  const point = match[2];

  const answer = nerdamer(
    "limit((" + functionExpression + "),x," + point + ")"
  ).toString();

  return result(
    "Limite",
    [
      "Função: " + functionExpression,
      "Variável: x",
      "Ponto de aproximação: " + point,
      "Aplicamos o cálculo simbólico do limite.",
      "Resultado: " + answer
    ],
    answer
  );
}

function solveMatrix(problem) {
  const expression = normalize(problem);

  try {
    const matrix = math.evaluate(expression);

    if (!Array.isArray(matrix) && !math.isMatrix(matrix)) {
      throw new Error("A expressão não representa uma matriz.");
    }

    const determinant = math.det(matrix);

    return result(
      "Matriz",
      [
        "Matriz recebida: " + JSON.stringify(matrix),
        "Calculamos o determinante.",
        "Determinante: " + determinant
      ],
      determinant
    );
  } catch (error) {
    throw new Error("Não foi possível interpretar a matriz: " + error.message);
  }
}

function solveStatistics(problem) {
  const expression = normalize(problem);

  const numbers = expression.match(/-?\d+(?:\.\d+)?/g);

  if (!numbers || numbers.length === 0) {
    throw new Error(
      "Indica os valores numéricos separados por espaços."
    );
  }

  const values = numbers.map(Number);

  const mean = math.mean(values);
  const median = math.median(values);
  const mode = math.mode(values);
  const variance = math.variance(values, "unbiased");
  const deviation = math.std(values, "unbiased");

  return result(
    "Estatística descritiva",
    [
      "Valores: " + values.join(", "),
      "Quantidade: " + values.length,
      "Média aritmética: " + mean,
      "Mediana: " + median,
      "Moda: " + mode,
      "Variância amostral: " + variance,
      "Desvio padrão amostral: " + deviation
    ],
    {
      mean,
      median,
      mode,
      variance,
      standardDeviation: deviation
    }
  );
}

function solveMath(problem) {
  const text = String(problem).trim();
  const lower = text.toLowerCase();

  if (lower.startsWith("derivada:") ||
      lower.startsWith("derivar:") ||
      lower.startsWith("diff:")) {
    return solveDerivative(text);
  }

  if (lower.startsWith("integral:") ||
      lower.startsWith("integrar:")) {
    return solveIntegral(text);
  }

  if (lower.startsWith("limite:")) {
    return solveLimit(text);
  }

  if (lower.startsWith("estatistica:") ||
      lower.startsWith("estatística:")) {
    return solveStatistics(text);
  }

  if (lower.startsWith("matriz:")) {
    return solveMatrix(text.replace(/^matriz:/i, ""));
  }

  if (text.includes("=")) {
    return solveEquation(text);
  }

  return solveExpression(text);
}

module.exports = {
  solveMath
};
