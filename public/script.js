
let selectedSubject = "";

function selectSubject(subject) {
  selectedSubject = subject;
  document.getElementById("subject").textContent = subject;
}

async function solveProblem() {
  const problem = document.getElementById("problem").value;
  const image = document.getElementById("imageInput").files[0];
  const result = document.getElementById("result");

  if (!selectedSubject) {
    result.textContent = "Escolhe primeiro uma disciplina.";
    return;
  }

  if (!problem.trim() && !image) {
    result.textContent = "Escreve ou carrega um exercício.";
    return;
  }

  result.textContent = "Aguarda... A inteligência artificial será ligada na próxima etapa.";

}
