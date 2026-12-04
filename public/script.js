
let selectedSubject = "";

function selectSubject(subject) {
  selectedSubject = subject;
  document.getElementById("subject").textContent = subject;
}

async function solveProblem() {
  const problem = document.getElementById("problem").value;
  const imageFile = document.getElementById("imageInput").files[0];
  const result = document.getElementById("result");
  const button = document.querySelector(".solve");

  if (!selectedSubject) {
    result.textContent = "Escolhe uma disciplina.";
    return;
  }

  if (!problem.trim() && !imageFile) {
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
  result.textContent = "Scientia AI está a analisar o exercício...";

  try {
    let image = null;

    if (imageFile) {
      image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }

    const response = await fetch("/api/solve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        subject: selectedSubject,
        problem,
        image
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Erro ao resolver.");
    }

    result.textContent = data.answer;

  } catch (error) {
    result.textContent = error.message ||
      "Não foi possível contactar o servidor.";
  } finally {
    button.disabled = false;
  }
}
