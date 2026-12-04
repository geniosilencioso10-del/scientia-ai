
let selectedSubject = "";

function selectSubject(subject) {
  selectedSubject = subject;

  document.getElementById("subject").textContent = subject;

  // Limpar resultados anteriores
  document.getElementById("result").textContent = "";
}

async function solveProblem() {
  const problem = document.getElementById("problem").value.trim();
  const imageFile = document.getElementById("imageInput").files[0];

  const result = document.getElementById("result");
  const button = document.querySelector(".solve");

  // Verificar disciplina
  if (!selectedSubject) {
    result.textContent = "⚠️ Escolhe primeiro uma disciplina.";
    return;
  }

  // Verificar exercício
  if (!problem && !imageFile) {
    result.textContent = "⚠️ Escreve ou carrega uma fotografia do exercício.";
    return;
  }

  // Verificar tamanho da imagem
  if (imageFile && imageFile.size > 5 * 1024 * 1024) {
    result.textContent = "⚠️ A imagem deve ter no máximo 5 MB.";
    return;
  }

  // Verificar formato da imagem
  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
  ];

  if (imageFile && !allowedTypes.includes(imageFile.type)) {
    result.textContent = "⚠️ Formato não suportado. Utiliza JPG, PNG ou WEBP.";
    return;
  }

  button.disabled = true;
  button.textContent = "A resolver...";
  result.textContent = "🧠 Scientia AI está a analisar o teu exercício...";

  try {
    let image = null;

    // Converter imagem para Base64
    if (imageFile) {
      image = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(
          new Error("Não foi possível ler a imagem.")
        );

        reader.readAsDataURL(imageFile);
      });
    }

    // Enviar exercício para o servidor Render
    const response = await fetch("/api/solve", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        subject: selectedSubject,
        problem: problem,
        image: image
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error || "Não foi possível resolver o exercício."
      );
    }

    // Apresentar resposta
    result.textContent = data.answer;

  } catch (error) {
    console.error("Scientia AI:", error);

    result.textContent =
      "❌ " + (
        error.message ||
        "Erro de ligação. Verifica a tua internet e tenta novamente."
      );

  } finally {
    button.disabled = false;
    button.textContent = "Resolver exercício →";
  }
}

// Mostrar o nome da fotografia selecionada
document.getElementById("imageInput").addEventListener("change", function () {
  const result = document.getElementById("result");
  const file = this.files[0];

  if (file) {
    result.textContent = "📷 Fotografia selecionada: " + file.name;
  }
});
