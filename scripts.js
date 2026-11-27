


let nome = document.querySelector(".nome")
let personagem = document.querySelector(".personagem")

function trocarPersonagem(nomePersonagem, imagemPersonagem,cor ) {
    
    nome.innerHTML = nomePersonagem
    personagem.src = imagemPersonagem
    nome.style.color = cor 
}


let streamWebcam = null;

// 1. Função para abrir a câmera do notebook
async function abrirCamera() {
    const video = document.getElementById('videoArea');
    const container = document.getElementById('container-webcam');

    try {
        // Solicita acesso à webcam
        streamWebcam = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        video.srcObject = streamWebcam;
        container.style.display = 'block'; // Mostra a interface da câmera
    } catch (erro) {
        console.error("Erro ao abrir a câmera: ", erro);
        alert("Não foi possível acessar a câmera. Verifique as permissões do seu navegador!");
    }
}

// 2. Função que tira a foto, envia para a IA e substitui o personagem na tela
function tirarFotoEGerarAnime() {
    const video = document.getElementById('videoArea');
    const canvas = document.getElementById('canvasArea');
    const container = document.getElementById('container-webcam');
    
    // Mapeia os elementos originais da sua tela que vão mudar
    const imagemPersonagem = document.querySelector('.personagem');
    const nomePersonagem = document.querySelector('.nome');

    // Configura o canvas para o mesmo tamanho do vídeo da webcam
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // "Tira o print" desenhando o frame do vídeo dentro do canvas
    const contexto = canvas.getContext('2d');
    contexto.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Desliga a câmera para poupar recursos do notebook
    if (streamWebcam) {
        streamWebcam.getTracks().forEach(track => track.stop());
    }
    container.style.display = 'none'; // Esconde a caixinha da webcam

    // Muda os textos na tela avisando que a IA está trabalhando
    nomePersonagem.innerText = "Criando sua lenda...";
    imagemPersonagem.style.opacity = "0.4"; // Efeito visual de carregamento

    // Transforma a foto tirada em um arquivo Blob (binário) para enviar à API
    canvas.toBlob(async (blob) => {
        try {
            // Enviando para uma IA de estilo Anime gratuita da Hugging Face
            const resposta = await fetch(
                "https://huggingface.co",
                {
                    headers: { "Content-Type": "application/octet-stream" },
                    method: "POST",
                    body: blob,
                }
            );

            if (!resposta.ok) throw new Error("A IA falhou ou está sobrecarregada.");

            // Recebe o arquivo da imagem transformada de volta
            const blobImagemAnime = await resposta.blob();
            
            // Transforma o arquivo em um link utilizável pelo navegador
            const urlResultado = URL.createObjectURL(blobImagemAnime);

            // Altera a imagem principal '.personagem' e o nome na tela!
            imagemPersonagem.src = urlResultado;
            imagemPersonagem.style.opacity = "1";
            nomePersonagem.innerText = "Sua Selfie Anime ⚔️";

        } catch (erro) {
            console.error("Erro na conversão da IA:", erro);
            alert("A IA falhou ao processar a imagem. Tente novamente!");
            imagemPersonagem.style.opacity = "1";
            nomePersonagem.innerText = "Lucia"; // Retorna ao nome padrão caso dê erro
        }
    }, 'image/jpeg');
}



