
"use strict";

/* ============================================
   SCIENTIA AI
   CHEMISTRY ENGINE
   Version 1.0.0

   Motor independente de Química.
   Não está ligado ao servidor.
============================================ */

const ScientiaChemistryEngine = (() => {

  // ==========================================
  // 1. MASSAS ATÓMICAS (g/mol)
  // ==========================================

  const ATOMIC_MASSES = {
    H: 1.008,
    He: 4.0026,
    Li: 6.94,
    Be: 9.0122,
    B: 10.81,
    C: 12.011,
    N: 14.007,
    O: 15.999,
    F: 18.998,
    Ne: 20.180,
    Na: 22.990,
    Mg: 24.305,
    Al: 26.982,
    Si: 28.085,
    P: 30.974,
    S: 32.06,
    Cl: 35.45,
    Ar: 39.948,
    K: 39.098,
    Ca: 40.078,
    Sc: 44.956,
    Ti: 47.867,
    V: 50.942,
    Cr: 51.996,
    Mn: 54.938,
    Fe: 55.845,
    Co: 58.933,
    Ni: 58.693,
    Cu: 63.546,
    Zn: 65.38,
    Ga: 69.723,
    Ge: 72.630,
    As: 74.922,
    Se: 78.971,
    Br: 79.904,
    Kr: 83.798,
    Rb: 85.468,
    Sr: 87.62,
    Ag: 107.868,
    Cd: 112.414,
    Sn: 118.710,
    I: 126.904,
    Ba: 137.327,
    Pt: 195.084,
    Au: 196.967,
    Hg: 200.592,
    Pb: 207.2
  };

  // ==========================================
  // 2. FUNÇÕES AUXILIARES
  // ==========================================

  function validateNumber(value, name) {
    const number = Number(value);

    if (!Number.isFinite(number) || number <= 0) {
      throw new Error(name + " deve ser um número positivo.");
    }

    return number;
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);

    while (b) {
      [a, b] = [b, a % b];
    }

    return a;
  }

  function lcm(a, b) {
    if (!a || !b) return 0;
    return Math.abs(a * b) / gcd(a, b);
  }

  function approximateFraction(value) {
    for (let denominator = 1; denominator <= 10000; denominator++) {
      const numerator = Math.round(value * denominator);

      if (Math.abs(value - numerator / denominator) < 1e-9) {
        return {
          numerator,
          denominator
        };
      }
    }

    throw new Error("Não foi possível determinar os coeficientes.");
  }

  // ==========================================
  // 3. INTERPRETAÇÃO DE FÓRMULAS
  // ==========================================

  function parseFormula(formula) {
    if (typeof formula !== "string" || !formula.trim()) {
      throw new Error("Indica uma fórmula química.");
    }

    formula = formula.trim();

    if (!/^[A-Za-z0-9()]+$/.test(formula)) {
      throw new Error(
        "Fórmula não suportada. Verifica os símbolos químicos."
      );
    }

    let position = 0;

    function parseGroup() {
      const atoms = {};

      while (position < formula.length) {

        // Grupo entre parênteses

        if (formula[position] === "(") {
          position++;

          const group = parseGroup();

          if (formula[position] !== ")") {
            throw new Error("Parênteses inválidos em " + formula);
          }

          position++;

          let digits = "";

          while (/[0-9]/.test(formula[position] || "")) {
            digits += formula[position++];
          }

          const multiplier = Number(digits || 1);

          for (const element in group) {
            atoms[element] =
              (atoms[element] || 0) +
              group[element] * multiplier;
          }

        } else if (formula[position] === ")") {
          break;

        } else {

          const match = formula
            .slice(position)
            .match(/^([A-Z][a-z]?)(\d*)/);

          if (!match) {
            throw new Error("Elemento inválido em " + formula);
          }

          const element = match[1];

          if (!ATOMIC_MASSES[element]) {
            throw new Error("Elemento não reconhecido: " + element);
          }

          const quantity = Number(match[2] || 1);

          atoms[element] =
            (atoms[element] || 0) + quantity;

          position += match[0].length;
        }
      }

      return atoms;
    }

    const atoms = parseGroup();

    if (position !== formula.length || Object.keys(atoms).length === 0) {
      throw new Error("Não foi possível interpretar " + formula);
    }

    return atoms;
  }

  // ==========================================
  // 4. CÁLCULO DA MASSA MOLAR
  // ==========================================

  function calculateMolarMass(formula) {
    const atoms = parseFormula(formula);

    let total = 0;

    for (const element in atoms) {
      total += ATOMIC_MASSES[element] * atoms[element];
    }

    return {
      formula,
      atoms,
      molarMass: Number(total.toFixed(4)),
      unit: "g/mol"
    };
  }

  // ==========================================
  // 5. CÁLCULO DE MOLS
  // ==========================================

  function calculateMoles(mass, formula) {
    mass = validateNumber(mass, "A massa");

    const molarMass = calculateMolarMass(formula).molarMass;

    const moles = mass / molarMass;

    return {
      mass,
      formula,
      molarMass,
      moles: Number(moles.toFixed(8)),
      unit: "mol",
      formulaUsed: "n = m / M"
    };
  }

  // ==========================================
  // 6. CÁLCULO DE MASSA
  // ==========================================

  function calculateMass(moles, formula) {
    moles = validateNumber(moles, "A quantidade de mols");

    const molarMass = calculateMolarMass(formula).molarMass;

    const mass = moles * molarMass;

    return {
      moles,
      formula,
      molarMass,
      mass: Number(mass.toFixed(8)),
      unit: "g",
      formulaUsed: "m = n × M"
    };
  }

  // ==========================================
  // 7. CÁLCULO DE CONCENTRAÇÃO MOLAR
  // ==========================================

  function calculateConcentration(moles, volumeLiters) {
    moles = validateNumber(moles, "A quantidade de mols");
    volumeLiters = validateNumber(volumeLiters, "O volume");

    const concentration = moles / volumeLiters;

    return {
      moles,
      volumeLiters,
      concentration: Number(concentration.toFixed(8)),
      unit: "mol/L",
      formulaUsed: "C = n / V"
    };
  }

  // ==========================================
  // 8. DILUIÇÃO DE SOLUÇÕES
  // ==========================================

  function calculateDilution(
    initialConcentration,
    initialVolume,
    finalVolume
  ) {
    initialConcentration = validateNumber(
      initialConcentration,
      "A concentração inicial"
    );

    initialVolume = validateNumber(
      initialVolume,
      "O volume inicial"
    );

    finalVolume = validateNumber(
      finalVolume,
      "O volume final"
    );

    if (finalVolume < initialVolume) {
      throw new Error(
        "O volume final não pode ser inferior ao volume inicial numa diluição."
      );
    }

    const finalConcentration =
      (initialConcentration * initialVolume) / finalVolume;

    return {
      initialConcentration,
      initialVolume,
      finalVolume,
      finalConcentration: Number(finalConcentration.toFixed(8)),
      formulaUsed: "C1 × V1 = C2 × V2"
    };
  }

  // ==========================================
  // 9. LEITURA DE EQUAÇÕES
  // ==========================================

  function prepareEquation(input) {
    if (typeof input !== "string" || !input.trim()) {
      throw new Error("Escreve uma equação química.");
    }

    const equation = input
      .replace(/→|=>/g, "->")
      .replace(/\s+/g, "");

    const sides = equation.split("->");

    if (sides.length !== 2) {
      throw new Error(
        "Separa os reagentes dos produtos com ->."
      );
    }

    function cleanSide(side) {
      const compounds = side.split("+");

      if (compounds.some(item => !item)) {
        throw new Error("A equação contém compostos vazios.");
      }

      return compounds.map(item => {
        const match = item.match(/^(\d*)([A-Z].*)$/);

        if (!match) {
          throw new Error("Composto químico inválido: " + item);
        }

        return match[2];
      });
    }

    const reactants = cleanSide(sides[0]);
    const products = cleanSide(sides[1]);

    return {
      reactants,
      products
    };
  }

  // ==========================================
  // 10. BALANCEAMENTO QUÍMICO
  // ==========================================

  function balanceEquation(input) {
    const equation = prepareEquation(input);

    const reactants = equation.reactants;
    const products = equation.products;

    const compounds = [...reactants, ...products];

    if (compounds.length > 8) {
      throw new Error("Máximo de 8 compostos nesta versão.");
    }

    const parsed = compounds.map(parseFormula);

    const elements = [
      ...new Set(
        parsed.flatMap(item => Object.keys(item))
      )
    ];

    const matrix = elements.map(element =>
      parsed.map((compound, index) => {
        const quantity = compound[element] || 0;

        return index < reactants.length
          ? quantity
          : -quantity;
      })
    );

    const rows = matrix.length;
    const cols = compounds.length;

    let pivotColumns = [];
    let pivotRow = 0;

    // Eliminação de Gauss-Jordan

    for (let col = 0; col < cols && pivotRow < rows; col++) {
      let best = pivotRow;

      for (let r = pivotRow + 1; r < rows; r++) {
        if (
          Math.abs(matrix[r][col]) >
          Math.abs(matrix[best][col])
        ) {
          best = r;
        }
      }

      if (Math.abs(matrix[best][col]) < 1e-10) {
        continue;
      }

      [matrix[pivotRow], matrix[best]] =
        [matrix[best], matrix[pivotRow]];

      const divisor = matrix[pivotRow][col];

      for (let c = 0; c < cols; c++) {
        matrix[pivotRow][c] /= divisor;
      }

      for (let r = 0; r < rows; r++) {
        if (r === pivotRow) continue;

        const factor = matrix[r][col];

        for (let c = 0; c < cols; c++) {
          matrix[r][c] -= factor * matrix[pivotRow][c];
        }
      }

      pivotColumns.push(col);
      pivotRow++;
    }

    const freeColumns = [];

    for (let c = 0; c < cols; c++) {
      if (!pivotColumns.includes(c)) {
        freeColumns.push(c);
      }
    }

    if (freeColumns.length !== 1) {
      throw new Error(
        "Esta equação exige um método de balanceamento mais avançado."
      );
    }

    const coefficients = Array(cols).fill(0);

    coefficients[freeColumns[0]] = 1;

    for (let r = pivotColumns.length - 1; r >= 0; r--) {
      const col = pivotColumns[r];

      let sum = 0;

      for (let c = col + 1; c < cols; c++) {
        sum += matrix[r][c] * coefficients[c];
      }

      coefficients[col] = -sum;
    }

    const fractions = coefficients.map(approximateFraction);

    let commonDenominator = 1;

    fractions.forEach(item => {
      commonDenominator = lcm(
        commonDenominator,
        item.denominator
      );
    });

    let integers = fractions.map(item =>
      item.numerator *
      (commonDenominator / item.denominator)
    );

    if (integers.every(value => value < 0)) {
      integers = integers.map(value => -value);
    }

    if (integers.some(value => value <= 0)) {
      throw new Error("Não foi encontrada uma solução positiva.");
    }

    const divisor = integers.reduce(gcd);

    integers = integers.map(value => value / divisor);

    const left = reactants.map((formula, index) =>
      (integers[index] === 1 ? "" : integers[index]) + formula
    );

    const right = products.map((formula, index) => {
      const coefficient = integers[reactants.length + index];

      return (coefficient === 1 ? "" : coefficient) + formula;
    });

    return {
      original: input,
      balanced: left.join(" + ") + " -> " + right.join(" + "),
      reactants,
      products,
      coefficients: integers,
      elements
    };
  }

  // ==========================================
  // 11. ESTEQUIOMETRIA BÁSICA
  // ==========================================

  function calculateStoichiometry(options) {
    const {
      equation,
      givenFormula,
      targetFormula,
      givenMoles,
      givenMass
    } = options || {};

    if (!equation || !givenFormula || !targetFormula) {
      throw new Error(
        "Indica a equação, o reagente conhecido e o produto pretendido."
      );
    }

    const balanced = balanceEquation(equation);

    const allCompounds = [
      ...balanced.reactants,
      ...balanced.products
    ];

    const givenIndex = allCompounds.indexOf(givenFormula);
    const targetIndex = allCompounds.indexOf(targetFormula);

    if (givenIndex === -1 || targetIndex === -1) {
      throw new Error(
        "Os compostos indicados devem aparecer na equação."
      );
    }

    let initialMoles;

    if (givenMoles !== undefined) {
      initialMoles = validateNumber(givenMoles, "Os mols");

    } else if (givenMass !== undefined) {
      initialMoles = calculateMoles(
        givenMass,
        givenFormula
      ).moles;

    } else {
      throw new Error("Indica a quantidade de mols ou a massa conhecida.");
    }

    const givenCoefficient = balanced.coefficients[givenIndex];
    const targetCoefficient = balanced.coefficients[targetIndex];

    const targetMoles =
      initialMoles * targetCoefficient / givenCoefficient;

    const targetMass = calculateMass(
      targetMoles,
      targetFormula
    ).mass;

    return {
      balancedEquation: balanced.balanced,
      givenFormula,
      targetFormula,
      givenMoles: Number(initialMoles.toFixed(8)),
      targetMoles: Number(targetMoles.toFixed(8)),
      targetMass,
      formulaUsed:
        "n alvo = n conhecido × coeficiente alvo / coeficiente conhecido"
    };
  }

  // ==========================================
  // 12. MOTOR PRINCIPAL
  // ==========================================

  function solve(problem) {
    if (!problem || !problem.trim()) {
      throw new Error("Escreve um exercício de Química.");
    }

    return {
      subject: "Química",
      engine: "Scientia Chemistry Engine",
      version: "1.0.0",
      message: "O motor recebeu o exercício.",
      input: problem
    };
  }

  // ==========================================
  // 13. FUNÇÕES DISPONÍVEIS
  // ==========================================

  return {
    parseFormula,
    calculateMolarMass,
    calculateMoles,
    calculateMass,
    calculateConcentration,
    calculateDilution,
    balanceEquation,
    calculateStoichiometry,
    solve
  };

})();

// Disponibilizar o motor para o Node.js

if (typeof module !== "undefined" && module.exports) {
  module.exports = ScientiaChemistryEngine;
}
