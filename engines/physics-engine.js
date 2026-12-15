
const physics = {
  g: 9.8,
  k: 9e9
};

function parseData(problem) {
  const data = {};

  const pattern = /([a-zA-ZÀ-ÿ_]+)\s*=\s*(-?\d+(?:[.,]\d+)?)/g;
  let match;

  while ((match = pattern.exec(problem)) !== null) {
    data[match[1].toLowerCase()] = Number(match[2].replace(",", "."));
  }

  return data;
}

function get(data, names) {
  for (const name of names) {
    if (data[name] !== undefined) {
      return data[name];
    }
  }
  return undefined;
}

function requireValues(data, names) {
  for (const name of names) {
    if (data[name] === undefined) {
      throw new Error("Falta indicar o valor: " + name);
    }
  }
}

function response(topic, formula, data, steps, answer) {
  return {
    subject: "Física",
    topic,
    formula,
    data,
    steps,
    answer
  };
}

function solveVelocity(data) {
  const d = get(data, ["distancia", "distância", "d"]);
  const t = get(data, ["tempo", "t"]);

  requireValues({ distancia: d, tempo: t }, ["distancia", "tempo"]);

  if (t <= 0) {
    throw new Error("O tempo deve ser superior a zero.");
  }

  const v = d / t;

  return response(
    "Velocidade média",
    "v = d / t",
    { distancia: d, tempo: t },
    [
      "Dados: d = " + d + " m; t = " + t + " s.",
      "Fórmula: v = d / t.",
      "Substituição: v = " + d + " / " + t,
      "Efetuamos a divisão."
    ],
    v + " m/s"
  );
}

function solveAcceleration(data) {
  const vi = get(data, ["vi", "velocidadeinicial"]);
  const vf = get(data, ["vf", "velocidadefinal"]);
  const t = get(data, ["tempo", "t"]);

  requireValues({ vi, vf, t }, ["vi", "vf", "t"]);

  if (t <= 0) throw new Error("O tempo deve ser positivo.");

  const a = (vf - vi) / t;

  return response(
    "Aceleração média",
    "a = (vf - vi) / t",
    { vi, vf, t },
    [
      "Velocidade inicial: " + vi + " m/s.",
      "Velocidade final: " + vf + " m/s.",
      "Tempo: " + t + " s.",
      "a = (" + vf + " - " + vi + ") / " + t
    ],
    a + " m/s²"
  );
}

function solveForce(data) {
  const m = get(data, ["massa", "m"]);
  const a = get(data, ["aceleracao", "aceleração", "a"]);

  requireValues({ massa: m, aceleracao: a }, ["massa", "aceleracao"]);

  const force = m * a;

  return response(
    "Segunda lei de Newton",
    "F = m × a",
    { massa: m, aceleracao: a },
    [
      "Massa: " + m + " kg.",
      "Aceleração: " + a + " m/s².",
      "F = " + m + " × " + a
    ],
    force + " N"
  );
}

function solveWeight(data) {
  const m = get(data, ["massa", "m"]);
  const g = get(data, ["gravidade", "g"]) ?? physics.g;

  requireValues({ massa: m }, ["massa"]);

  const weight = m * g;

  return response(
    "Peso de um corpo",
    "P = m × g",
    { massa: m, gravidade: g },
    [
      "Massa: " + m + " kg.",
      "Gravidade: " + g + " m/s².",
      "P = " + m + " × " + g
    ],
    weight + " N"
  );
}

function solveOhm(data) {
  const v = get(data, ["tensao", "voltagem", "v"]);
  const r = get(data, ["resistencia", "resistência", "r"]);
  const i = get(data, ["corrente", "intensidade", "i"]);

  let answer;
  let formula;
  let steps;

  if (v !== undefined && r !== undefined && i === undefined) {
    if (r === 0) throw new Error("A resistência não pode ser zero.");
    answer = v / r;
    formula = "I = V / R";
    steps = ["I = " + v + " / " + r];
    answer += " A";
  } else if (i !== undefined && r !== undefined && v === undefined) {
    answer = i * r;
    formula = "V = R × I";
    steps = ["V = " + r + " × " + i];
    answer += " V";
  } else if (v !== undefined && i !== undefined && r === undefined) {
    if (i === 0) throw new Error("A corrente não pode ser zero.");
    answer = v / i;
    formula = "R = V / I";
    steps = ["R = " + v + " / " + i];
    answer += " Ω";
  } else {
    throw new Error(
      "Indica exatamente dois valores: tensao, resistencia ou corrente."
    );
  }

  return response(
    "Lei de Ohm",
    formula,
    { tensao: v, resistencia: r, corrente: i },
    steps,
    answer
  );
}

function solvePower(data) {
  const v = get(data, ["tensao", "voltagem", "v"]);
  const i = get(data, ["corrente", "intensidade", "i"]);

  requireValues({ tensao: v, corrente: i }, ["tensao", "corrente"]);

  const p = v * i;

  return response(
    "Potência elétrica",
    "P = V × I",
    { tensao: v, corrente: i },
    [
      "Tensão: " + v + " V.",
      "Corrente: " + i + " A.",
      "P = " + v + " × " + i
    ],
    p + " W"
  );
}

function solveDensity(data) {
  const m = get(data, ["massa", "m"]);
  const volume = get(data, ["volume", "v"]);

  requireValues({ massa: m, volume }, ["massa", "volume"]);

  if (volume <= 0) throw new Error("O volume deve ser positivo.");

  const density = m / volume;

  return response(
    "Densidade",
    "ρ = m / V",
    { massa: m, volume },
    [
      "Massa: " + m + " kg.",
      "Volume: " + volume + " m³.",
      "ρ = " + m + " / " + volume
    ],
    density + " kg/m³"
  );
}

function solvePressure(data) {
  const force = get(data, ["forca", "força", "f"]);
  const area = get(data, ["area", "área", "a"]);

  requireValues({ forca: force, area }, ["forca", "area"]);

  if (area <= 0) throw new Error("A área deve ser positiva.");

  const p = force / area;

  return response(
    "Pressão",
    "p = F / A",
    { forca: force, area },
    [
      "Força: " + force + " N.",
      "Área: " + area + " m².",
      "p = " + force + " / " + area
    ],
    p + " Pa"
  );
}

function solveHeat(data) {
  const m = get(data, ["massa", "m"]);
  const c = get(data, ["calorespecifico", "calor_especifico", "c"]);
  const dt = get(data, ["variacaotemperatura", "deltat", "delta"]);

  requireValues(
    { massa: m, calor_especifico: c, variacao: dt },
    ["massa", "calor_especifico", "variacao"]
  );

  const q = m * c * dt;

  return response(
    "Quantidade de calor",
    "Q = m × c × ΔT",
    { massa: m, calor_especifico: c, variacao_temperatura: dt },
    [
      "Massa: " + m + " kg.",
      "Calor específico: " + c + " J/(kg·°C).",
      "Variação de temperatura: " + dt + " °C.",
      "Q = " + m + " × " + c + " × " + dt
    ],
    q + " J"
  );
}

function solveWave(data) {
  const f = get(data, ["frequencia", "f"]);
  const lambda = get(data, ["comprimentodeonda", "comprimento", "lambda"]);

  requireValues(
    { frequencia: f, comprimento: lambda },
    ["frequencia", "comprimento"]
  );

  const v = f * lambda;

  return response(
    "Velocidade de propagação de uma onda",
    "v = f × λ",
    { frequencia: f, comprimento_de_onda: lambda },
    [
      "Frequência: " + f + " Hz.",
      "Comprimento de onda: " + lambda + " m.",
      "v = " + f + " × " + lambda
    ],
    v + " m/s"
  );
}

function solveWork(data) {
  const f = get(data, ["forca", "força", "f"]);
  const d = get(data, ["distancia", "distância", "d"]);

  requireValues({ forca: f, distancia: d }, ["forca", "distancia"]);

  const angle = get(data, ["angulo", "ângulo"]) ?? 0;
  const work = f * d * Math.cos(angle * Math.PI / 180);

  return response(
    "Trabalho mecânico",
    "W = F × d × cos(θ)",
    { forca: f, distancia: d, angulo: angle },
    [
      "Força: " + f + " N.",
      "Deslocamento: " + d + " m.",
      "Ângulo: " + angle + "°.",
      "W = " + f + " × " + d + " × cos(" + angle + "°)"
    ],
    work + " J"
  );
}

function solvePhysics(problem) {
  const text = String(problem).toLowerCase();

  if (text.includes("velocidade")) {
    return solveVelocity(parseData(problem));
  }

  if (text.includes("aceleração") || text.includes("aceleracao")) {
    return solveAcceleration(parseData(problem));
  }

  if (text.includes("força") || text.includes("forca")) {
    return solveForce(parseData(problem));
  }

  if (text.includes("peso")) {
    return solveWeight(parseData(problem));
  }

  if (text.includes("ohm") || text.includes("resistência") || text.includes("resistencia")) {
    return solveOhm(parseData(problem));
  }

  if (text.includes("potência elétrica") || text.includes("potencia eletrica")) {
    return solvePower(parseData(problem));
  }

  if (text.includes("densidade")) {
    return solveDensity(parseData(problem));
  }

  if (text.includes("pressão") || text.includes("pressao")) {
    return solvePressure(parseData(problem));
  }

  if (text.includes("calor")) {
    return solveHeat(parseData(problem));
  }

  if (text.includes("onda") || text.includes("comprimento de onda")) {
    return solveWave(parseData(problem));
  }

  if (text.includes("trabalho")) {
    return solveWork(parseData(problem));
  }

  throw new Error(
    "Este tipo de exercício ainda não está implementado no motor de Física."
  );
}

module.exports = {
  solvePhysics
};
