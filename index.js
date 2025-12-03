const numerosSorteados = {
             B: [], I: [], N: [], G: [], O: []
       };
        const ultimosNumeros = []; // Armazena objetos {letra: 'B', numero: 1}
        const maxNumero = 75;
        const maxUltimos = 5; // Constante para o número máximo de últimos números

        const numeroDestaque = document.getElementById("numero-destaque");
        const tabelaSorteados = document.getElementById("tabela-sorteados");
        const mensagemVitoria = document.getElementById("mensagem-vitoria");
        const botaoSortear = document.getElementById("botao-sortear");
        const botaoVencedor = document.getElementById("botao-vencedor");
        const botaoReiniciar = document.getElementById("botao-reiniciar");
        const contadorSorteados = document.getElementById("contador-sorteados");
        const ultimosNumerosLinha = document.getElementById("ultimos-numeros-linha");
        const botaoRepetir = document.getElementById("botao-repetir");

        let ultimoNumeroDestacado = null;
        let ultimoNumeroSorteado = null; // Armazena o último número sorteado para uso em Repetir

        function getLetra(numero) {
            if (numero >= 1 && numero <= 15) return 'B';
            if (numero >= 16 && numero <= 30) return 'I';
            if (numero >= 31 && numero <= 45) return 'N';
            if (numero >= 46 && numero <= 60) return 'G';
            if (numero >= 61 && numero <= 75) return 'O';
            return null; // Caso de erro
        }

        function sortearNumero() {
            const totalSorteados = Object.values(numerosSorteados).flat().length;
            if (totalSorteados >= maxNumero) {
                alert("Todos os números já foram sorteados!");
                return;
            }

            let numero, letra;
            do {
                numero = Math.floor(Math.random() * maxNumero) + 1;
                letra = getLetra(numero);
            } while (numerosSorteados[letra].includes(numero));

            // Adiciona o número à lista de sorteados e o mantém ordenado
            numerosSorteados[letra].push(numero);
            numerosSorteados[letra].sort((a, b) => a - b);

            // Armazena o último número sorteado (corrigido)
            ultimoNumeroSorteado = { letra, numero };

            // Atualiza a lista de últimos números (CORREÇÃO DO BUG)
            if (ultimosNumeros.length >= maxUltimos) {
                ultimosNumeros.shift(); // Remove o mais antigo
            }
            ultimosNumeros.push(ultimoNumeroSorteado); // Adiciona o novo

            atualizarDisplay();
            falarNumero(letra, numero);
        }

        function falarNumero(letra, numero) {
            let letraParaFalar = letra;
            if (letra === 'O') {
                letraParaFalar = 'Ó'; // Para garantir a pronúncia correta em português
            }
            const audio = new SpeechSynthesisUtterance(`${letraParaFalar} ... ${numero}`);
            audio.lang = "pt-BR";
            window.speechSynthesis.speak(audio);
        }

        function atualizarDisplay() {
            const totalSorteados = Object.values(numerosSorteados).flat().length;

            // 1. Atualiza o número em destaque
            if (ultimoNumeroSorteado) {
                const { letra, numero } = ultimoNumeroSorteado;
                numeroDestaque.textContent = numero.toString().padStart(2, '0');
                numeroDestaque.classList.remove("vencedor");
                mensagemVitoria.style.display = "none";
            } else {
                numeroDestaque.textContent = "--";
            }

            // 2. Atualiza a tabela de sorteados
            // Remove todas as linhas exceto a primeira (cabeçalho)
            tabelaSorteados.querySelectorAll("tr:not(:first-child)").forEach(row => row.remove());

            const maxLength = Math.max(...Object.values(numerosSorteados).map(arr => arr.length));
            for (let i = 0; i < maxLength; i++) {
                const linha = document.createElement("tr");
                ["B", "I", "N", "G", "O"].forEach(letra => {
                    const td = document.createElement("td");
                    const num = numerosSorteados[letra][i];
                    td.textContent = num !== undefined ? num.toString().padStart(2, '0') : '';
                    
                    // Adiciona destaque ao último número sorteado
                    if (ultimoNumeroSorteado && num === ultimoNumeroSorteado.numero && letra === ultimoNumeroSorteado.letra) {
                        td.classList.add("destacado");
                        // Remove destaque anterior (melhoria)
                        if (ultimoNumeroDestacado && ultimoNumeroDestacado !== td) {
                            ultimoNumeroDestacado.classList.remove("destacado");
                        }
                        ultimoNumeroDestacado = td;
                    }
                    linha.appendChild(td);
                });
                tabelaSorteados.appendChild(linha);
            }

            // 3. Atualiza a exibição dos últimos 5 números
            ultimosNumerosLinha.innerHTML = ultimosNumeros.map(item =>
                `<td>${item.letra}${item.numero.toString().padStart(2, '0')}</td>`).join('');

            // 4. Atualiza o contador
            contadorSorteados.textContent = `Total sorteados: ${totalSorteados}`;
        }

        // --- Event Listeners ---

        botaoSortear.addEventListener("click", sortearNumero);

        botaoRepetir.addEventListener("click", () => {
            if (!ultimoNumeroSorteado) {
                alert("Nenhum número foi sorteado ainda!");
                return;
            }
            falarNumero(ultimoNumeroSorteado.letra, ultimoNumeroSorteado.numero);
        });

        botaoVencedor.addEventListener("click", () => {
            if (!ultimoNumeroSorteado) {
                alert("Nenhum número foi sorteado ainda!");
                return;
            }
            numeroDestaque.classList.add("vencedor");
            mensagemVitoria.style.display = "block";
        });

        botaoReiniciar.addEventListener("click", () => {
            // Limpa as listas de números
            ["B", "I", "N", "G", "O"].forEach(letra => numerosSorteados[letra].length = 0);
            ultimosNumeros.length = 0;
            ultimoNumeroSorteado = null;

            // Limpa o display
            tabelaSorteados.innerHTML = '<tr><th>B</th><th>I</th><th>N</th><th>G</th><th>O</th></tr>';
            ultimosNumerosLinha.innerHTML = "";
            numeroDestaque.textContent = "--";
            numeroDestaque.classList.remove("vencedor");
            mensagemVitoria.style.display = "none";
            contadorSorteados.textContent = "Total sorteados: 0";

            // Remove destaque do último número
            if (ultimoNumeroDestacado) {
                ultimoNumeroDestacado.classList.remove("destacado");
                ultimoNumeroDestacado = null;
            }
        });

        // Inicializa o display ao carregar a página
        document.addEventListener("DOMContentLoaded", atualizarDisplay);