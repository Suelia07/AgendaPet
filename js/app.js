javascript
import { Servico, ServicoEspecial } from "./classes.js";

const formulario = document.getElementById("formPet");
const mensagem = document.getElementById("mensagem");

const listaAgendamentos = document.getElementById("listaAgendamentos");
const buscaAgendamento = document.getElementById("buscaAgendamento");
const filtroData = document.getElementById("filtroData");
const filtroStatus = document.getElementById("filtroStatus");
const limparFiltros = document.getElementById("limparFiltros");
const botaoExportarJSON = document.getElementById("exportarJSON");

let servicosDisponiveis = [];

// =====================================
// FUNÇÕES DE ARMAZENAMENTO
// =====================================

function obterAgendamentos() {
    try {
        return JSON.parse(localStorage.getItem("agendamentos")) || [];
    } catch (erro) {
        console.error("Erro ao ler agendamentos:", erro);
        return [];
    }
}

function salvarAgendamentos(agendamentos) {
    localStorage.setItem("agendamentos", JSON.stringify(agendamentos));
}

// =====================================
// EXPORTAR AGENDAMENTOS EM JSON
// =====================================

botaoExportarJSON.addEventListener("click", function() {
    const agendamentos = obterAgendamentos();

    if (agendamentos.length === 0) {
        alert("Não existem agendamentos para exportar.");
        return;
    }

    const dadosJSON = JSON.stringify(agendamentos, null, 4);

    const arquivo = new Blob(
        [dadosJSON],
        { type: "application/json" }
    );

    const enderecoArquivo = URL.createObjectURL(arquivo);

    const link = document.createElement("a");

    link.href = enderecoArquivo;
    link.download = "agendamentos-AgendaPet.json";

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(enderecoArquivo);

    alert("Agendamentos exportados com sucesso! 🐾");
});

// =====================================
// CADASTRO DOS PETS
// =====================================

formulario.addEventListener("submit", function(event) {
    event.preventDefault();

    const pet = {
        tutor: document.getElementById("tutor").value,
        telefone: document.getElementById("telefone").value,
        cep: document.getElementById("cep").value,
        rua: document.getElementById("rua").value,
        bairro: document.getElementById("bairro").value,
        cidade: document.getElementById("cidade").value,
        estado: document.getElementById("estado").value,
        nome: document.getElementById("nomePet").value,
        especie: document.getElementById("especie").value,
        raca: document.getElementById("raca").value,
        idade: document.getElementById("idade").value
    };

    // VALIDAÇÃO DA IDADE DO PET

    const idadePet = Number(pet.idade);

    if (!Number.isFinite(idadePet) || idadePet <= 0) {
        mensagem.textContent =
            "⚠️ Informe uma idade válida para o pet, maior que zero.";

        return;
    }

    const pets = JSON.parse(localStorage.getItem("pets")) || [];

    pets.push(pet);

    localStorage.setItem("pets", JSON.stringify(pets));

    mensagem.textContent = "🐾 Pet cadastrado com sucesso!";

    formulario.reset();
});

// =====================================
// CONTROLE DOS HORÁRIOS
// =====================================

function horarioEmMinutos(horario) {
    if (
        typeof horario !== "string" ||
        !/^\d{2}:\d{2}$/.test(horario)
    ) {
        return null;
    }

    const partes = horario.split(":");
    const horas = Number(partes[0]);
    const minutos = Number(partes[1]);

    if (
        horas < 0 ||
        horas > 23 ||
        minutos < 0 ||
        minutos > 59
    ) {
        return null;
    }

    return horas * 60 + minutos;
}

function obterDuracao(servicoNome) {
    const nomeProcurado = String(servicoNome || "")
        .trim()
        .toLowerCase();

    const servicoEncontrado = servicosDisponiveis.find(function(servico) {
        return String(servico.nome || "")
            .trim()
            .toLowerCase() === nomeProcurado;
    });

    if (!servicoEncontrado) {
        return null;
    }

    const duracao = Number(servicoEncontrado.duracao);

    return Number.isFinite(duracao) && duracao > 0
        ? duracao
        : null;
}

function obterDuracaoAgendamento(agendamento) {
    const duracaoSalva = Number(agendamento.duracao);

    if (Number.isFinite(duracaoSalva) && duracaoSalva > 0) {
        return duracaoSalva;
    }

    return obterDuracao(agendamento.servico) || 60;
}

function existeConflito(
    agendamentos,
    novoAgendamento,
    indiceIgnorado = -1
) {
    const novaData = String(novoAgendamento.data || "").trim();
    const novoInicio = horarioEmMinutos(novoAgendamento.horario);
    const novaDuracao = Number(novoAgendamento.duracao);

    if (
        !novaData ||
        novoInicio === null ||
        !Number.isFinite(novaDuracao) ||
        novaDuracao <= 0
    ) {
        return false;
    }

    const novoFim = novoInicio + novaDuracao;

    return agendamentos.some(function(agendamento, indice) {
        if (indice === indiceIgnorado) {
            return false;
        }

        if (String(agendamento.data || "").trim() !== novaData) {
            return false;
        }

        const inicioExistente = horarioEmMinutos(
            agendamento.horario
        );

        if (inicioExistente === null) {
            return false;
        }

        const fimExistente =
            inicioExistente + obterDuracaoAgendamento(agendamento);

        return novoInicio < fimExistente &&
               inicioExistente < novoFim;
    });
}

// =====================================
// PESQUISA E FILTROS
// =====================================

function obterAgendamentosFiltrados() {
    const agendamentos = obterAgendamentos();

    const termo = buscaAgendamento.value.trim().toLowerCase();
    const dataSelecionada = filtroData.value;
    const statusSelecionado = filtroStatus.value;

    return agendamentos
        .map(function(agendamento, indice) {
            return {
                ...agendamento,
                indiceOriginal: indice
            };
        })
        .filter(function(agendamento) {
            const nomePet = String(agendamento.pet || "")
                .toLowerCase();

            const nomeServico = String(agendamento.servico || "")
                .toLowerCase();

            const status = agendamento.status || "Agendado";

            const correspondePesquisa =
                nomePet.includes(termo) ||
                nomeServico.includes(termo);

            const correspondeData =
                !dataSelecionada ||
                agendamento.data === dataSelecionada;

            const correspondeStatus =
                statusSelecionado === "todos" ||
                status === statusSelecionado;

            return correspondePesquisa &&
                   correspondeData &&
                   correspondeStatus;
        });
}

// =====================================
// MOSTRAR AGENDAMENTOS
// =====================================

function mostrarAgendamentos() {
    const agendamentos = obterAgendamentos();
    const filtrados = obterAgendamentosFiltrados();

    listaAgendamentos.innerHTML = "";

    if (agendamentos.length === 0) {
        listaAgendamentos.textContent =
            "Nenhum agendamento cadastrado ainda.";

        return;
    }

    if (filtrados.length === 0) {
        listaAgendamentos.textContent =
            "Nenhum agendamento encontrado com esses filtros.";

        return;
    }

    filtrados.forEach(function(agendamento) {
        const indice = agendamento.indiceOriginal;

        const item = document.createElement("div");
        item.className = "item-agendamento";

        const pet = document.createElement("p");
        pet.textContent = "Pet: " + agendamento.pet;

        const servico = document.createElement("p");
        servico.textContent = "Serviço: " + agendamento.servico;

        const data = document.createElement("p");
        data.textContent = "Data: " + agendamento.data;

        const horario = document.createElement("p");
        horario.textContent = "Horário: " + agendamento.horario;

        const statusAtual = agendamento.status || "Agendado";

        const textoStatus = document.createElement("p");
        textoStatus.textContent = "Status: " + statusAtual;

        const labelStatus = document.createElement("label");
        labelStatus.textContent = "Alterar status: ";

        const seletorStatus = document.createElement("select");
        seletorStatus.dataset.indice = indice;
        seletorStatus.className = "seletor-status";

        const opcaoAgendado = document.createElement("option");
        opcaoAgendado.value = "Agendado";
        opcaoAgendado.textContent = "Agendado";

        const opcaoConcluido = document.createElement("option");
        opcaoConcluido.value = "Concluído";
        opcaoConcluido.textContent = "Concluído";

        seletorStatus.appendChild(opcaoAgendado);
        seletorStatus.appendChild(opcaoConcluido);

        seletorStatus.value = statusAtual;

        labelStatus.appendChild(seletorStatus);

        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.className = "btn-editar";
        botaoEditar.dataset.indice = indice;
        botaoEditar.textContent = "Editar";

        const botaoCancelar = document.createElement("button");
        botaoCancelar.type = "button";
        botaoCancelar.className = "btn-cancelar";
        botaoCancelar.dataset.indice = indice;
        botaoCancelar.textContent = "Cancelar";

        item.appendChild(pet);
        item.appendChild(servico);
        item.appendChild(data);
        item.appendChild(horario);
        item.appendChild(textoStatus);
        item.appendChild(labelStatus);
        item.appendChild(botaoEditar);
        item.appendChild(botaoCancelar);
        item.appendChild(document.createElement("hr"));

        listaAgendamentos.appendChild(item);
    });

    // ALTERAR STATUS

    const seletoresStatus = document.querySelectorAll(
        ".seletor-status"
    );

    seletoresStatus.forEach(function(seletor) {
        seletor.addEventListener("change", function() {
            const indice = Number(seletor.dataset.indice);
            const agendamentos = obterAgendamentos();

            if (!agendamentos[indice]) {
                return;
            }

            agendamentos[indice].status = seletor.value;

            salvarAgendamentos(agendamentos);
            mostrarAgendamentos();
        });
    });

    // BOTÃO EDITAR

    const botoesEditar = document.querySelectorAll(".btn-editar");

    botoesEditar.forEach(function(botao) {
        botao.addEventListener("click", async function() {
            const indice = Number(botao.dataset.indice);
            const agendamentos = obterAgendamentos();
            const agendamento = agendamentos[indice];

            if (!agendamento) {
                return;
            }

            const novoPet = prompt(
                "Nome do pet:",
                agendamento.pet
            );

            if (novoPet === null) return;

            const novoServico = prompt(
                "Serviço:",
                agendamento.servico
            );

            if (novoServico === null) return;

            const novaData = prompt(
                "Data (AAAA-MM-DD):",
                agendamento.data
            );

            if (novaData === null) return;

            const novoHorario = prompt(
                "Horário (HH:MM):",
                agendamento.horario
            );

            if (novoHorario === null) return;

            if (
                !novoPet.trim() ||
                !novoServico.trim() ||
                !novaData ||
                !novoHorario
            ) {
                alert("Preencha todos os campos.");
                return;
            }

            const duracao = obterDuracao(novoServico.trim());

            if (!duracao) {
                alert(
                    "Serviço não encontrado ou sem duração cadastrada."
                );

                return;
            }

            if (horarioEmMinutos(novoHorario) === null) {
                alert(
                    "Digite um horário válido no formato HH:MM."
                );

                return;
            }

            const feriado = await consultarFeriado(novaData);

            if (feriado === true) {
                alert(
                    "Não é possível agendar serviços em feriados nacionais."
                );

                return;
            }

            if (feriado === null) {
                alert(
                    "Não foi possível verificar o feriado. Tente novamente."
                );

                return;
            }

            const agendamentoAtualizado = {
                pet: novoPet.trim(),
                servico: novoServico.trim(),
                data: novaData,
                horario: novoHorario,
                duracao: duracao,
                status: agendamento.status || "Agendado"
            };

            if (
                existeConflito(
                    agendamentos,
                    agendamentoAtualizado,
                    indice
                )
            ) {
                alert(
                    "⚠️ Esse horário se sobrepõe a outro agendamento."
                );

                return;
            }

            agendamentos[indice] = agendamentoAtualizado;

            salvarAgendamentos(agendamentos);

            mostrarAgendamentos();

            alert("Agendamento atualizado com sucesso! 🐾");
        });
    });

    // BOTÃO CANCELAR

    const botoesCancelar = document.querySelectorAll(
        ".btn-cancelar"
    );

    botoesCancelar.forEach(function(botao) {
        botao.addEventListener("click", function() {
            const indice = Number(botao.dataset.indice);

            const confirmar = confirm(
                "Deseja cancelar este agendamento?"
            );

            if (confirmar) {
                const agendamentos = obterAgendamentos();

                agendamentos.splice(indice, 1);

                salvarAgendamentos(agendamentos);

                mostrarAgendamentos();

                alert("Agendamento cancelado!");
            }
        });
    });
}

// =====================================
// ATUALIZAR A LISTA AO USAR OS FILTROS
// =====================================

buscaAgendamento.addEventListener("input", mostrarAgendamentos);
filtroData.addEventListener("change", mostrarAgendamentos);
filtroStatus.addEventListener("change", mostrarAgendamentos);

limparFiltros.addEventListener("click", function() {
    buscaAgendamento.value = "";
    filtroData.value = "";
    filtroStatus.value = "todos";

    mostrarAgendamentos();
});

// =====================================
// CONSULTA DE FERIADOS
// =====================================

async function consultarFeriado(dataSelecionada) {
    const avisoFeriado = document.getElementById("avisoFeriado");

    avisoFeriado.textContent = "";

    if (!dataSelecionada) {
        return null;
    }

    // Confere o formato AAAA-MM-DD

    if (!/^\d{4}-\d{2}-\d{2}$/.test(dataSelecionada)) {
        avisoFeriado.textContent =
            "⚠️ Digite uma data válida.";

        return null;
    }

    const partesData = dataSelecionada.split("-");

    const ano = Number(partesData[0]);
    const mes = Number(partesData[1]);
    const dia = Number(partesData[2]);

    // Impede consultas com anos incompletos

    if (ano < 1900 || ano > 2100) {
        avisoFeriado.textContent =
            "⚠️ Confira o ano informado. Digite um ano entre 1900 e 2100.";

        return null;
    }

    // Confere se o dia e o mês realmente existem

    const dataVerificada = new Date(ano, mes - 1, dia);

    if (
        dataVerificada.getFullYear() !== ano ||
        dataVerificada.getMonth() !== mes - 1 ||
        dataVerificada.getDate() !== dia
    ) {
        avisoFeriado.textContent =
            "⚠️ A data informada não existe.";

        return null;
    }

    try {
        const resposta = await fetch(
            `https://brasilapi.com.br/api/feriados/v1/${ano}`
        );

        if (!resposta.ok) {
            throw new Error(
                "Não foi possível consultar os feriados."
            );
        }

        const feriados = await resposta.json();

        const feriadoEncontrado = feriados.find(function(feriado) {
            return feriado.date === dataSelecionada;
        });

        if (feriadoEncontrado) {
            avisoFeriado.textContent =
                "⚠️ Atenção! " +
                feriadoEncontrado.name +
                " é feriado nacional.";

            return true;
        }

        avisoFeriado.textContent =
            "✅ A data selecionada não é feriado nacional.";

        return false;

    } catch (erro) {
        console.error("Erro ao consultar feriados:", erro);

        avisoFeriado.textContent =
            "Não foi possível consultar os feriados no momento.";

        return null;
    }
}

// =====================================
// VERIFICAR FERIADO AO ESCOLHER A DATA
// =====================================

const campoData = document.getElementById("data");

campoData.addEventListener("change", function() {
    consultarFeriado(campoData.value);
});

// =====================================
// AGENDAMENTO DE SERVIÇOS
// =====================================

const formularioAgendamento = document.getElementById(
    "formAgendamento"
);

const mensagemAgendamento = document.getElementById(
    "mensagemAgendamento"
);

formularioAgendamento.addEventListener(
    "submit",
    async function(event) {
        event.preventDefault();

        const dataAgendamento =
            document.getElementById("data").value;

        const horarioAgendamento =
            document.getElementById("horario").value;

        const servicoSelecionado =
            document.getElementById("servico").value;

        if (
            !dataAgendamento ||
            !horarioAgendamento ||
            !servicoSelecionado
        ) {
            alert(
                "Preencha a data, o horário e o serviço."
            );

            return;
        }

        const duracao = obterDuracao(servicoSelecionado);

        if (!duracao) {
            alert(
                "Não foi possível identificar a duração do serviço. Confira o arquivo servicos.json."
            );

            return;
        }

        if (horarioEmMinutos(horarioAgendamento) === null) {
            alert("Digite um horário válido.");
            return;
        }

        const feriado = await consultarFeriado(dataAgendamento);

        if (feriado === true) {
            alert(
                "Não é possível agendar serviços em feriados nacionais."
            );

            return;
        }

        if (feriado === null) {
            alert(
                "Não foi possível verificar o feriado. Tente novamente."
            );

            return;
        }

        const agendamento = {
            pet: document.getElementById("petAgendamento").value,
            servico: servicoSelecionado,
            data: dataAgendamento,
            horario: horarioAgendamento,
            duracao: duracao,
            status: "Agendado"
        };

        const agendamentos = obterAgendamentos();

        if (existeConflito(agendamentos, agendamento)) {
            mensagemAgendamento.textContent =
                "⚠️ Esse horário se sobrepõe a outro agendamento. Escolha outro horário.";

            alert(
                "⚠️ Horário indisponível! Esse serviço se sobrepõe a outro agendamento."
            );

            return;
        }

        agendamentos.push(agendamento);

        salvarAgendamentos(agendamentos);

        mensagemAgendamento.textContent =
            "📅 Agendamento realizado com sucesso!";

        formularioAgendamento.reset();

        document.getElementById("avisoFeriado").textContent = "";

        mostrarAgendamentos();

        atualizarLembretes();
    }
);

// =====================================
// CARREGAR SERVIÇOS COM FETCH E CLASSES
// =====================================

async function carregarServicos() {
    try {
        const resposta = await fetch("./servicos.json");

        if (!resposta.ok) {
            throw new Error(
                "Não foi possível carregar os serviços."
            );
        }

        const dadosServicos = await resposta.json();

        servicosDisponiveis = dadosServicos.map(function(item) {
            if (Number(item.adicional) > 0) {
                return new ServicoEspecial(
                    item.nome,
                    item.preco,
                    item.duracao,
                    item.adicional
                );
            }

            return new Servico(
                item.nome,
                item.preco,
                item.duracao
            );
        });

        const campoServico = document.getElementById("servico");

        campoServico.innerHTML =
            '<option value="">Selecione</option>';

        servicosDisponiveis.forEach(function(servico) {
            const opcao = document.createElement("option");

            opcao.value = servico.nome;
            opcao.textContent = servico.apresentarServico();

            campoServico.appendChild(opcao);
        });

        console.log("Serviços carregados com sucesso!");
        console.log(servicosDisponiveis);

    } catch (erro) {
        console.error("Erro ao carregar serviços:", erro);

        alert(
            "Não foi possível carregar os serviços. Confira se servicos.json está na pasta principal do projeto."
        );
    }
}

// =====================================
// CONSULTA AUTOMÁTICA DE CEP
// =====================================

const campoCEP = document.getElementById("cep");

campoCEP.addEventListener("blur", async function() {
    const cep = campoCEP.value.replace(/\D/g, "");

    if (cep.length !== 8) {
        if (cep.length > 0) {
            alert("Digite um CEP com 8 números.");
        }

        return;
    }

    try {
        const resposta = await fetch(
            `https://viacep.com.br/ws/${cep}/json/`
        );

        if (!resposta.ok) {
            throw new Error("Erro ao consultar o CEP.");
        }

        const endereco = await resposta.json();

        if (endereco.erro) {
            alert("CEP não encontrado.");
            return;
        }

        document.getElementById("rua").value =
            endereco.logradouro || "";

        document.getElementById("bairro").value =
            endereco.bairro || "";

        document.getElementById("cidade").value =
            endereco.localidade || "";

        document.getElementById("estado").value =
            endereco.uf || "";

    } catch (erro) {
        console.error("Erro na consulta:", erro);

        alert(
            "Não foi possível consultar o CEP. Tente novamente."
        );
    }
});

// =====================================
// INICIALIZAÇÃO
// =====================================

mostrarAgendamentos();
carregarServicos();

// =====================================
// ALTERNAR ENTRE TEMA CLARO E ESCURO
// =====================================

const botaoTema = document.getElementById("alternarTema");

const temaSalvo = localStorage.getItem("temaAgendaPet");

if (temaSalvo === "escuro") {
    document.body.classList.add("tema-escuro");
    botaoTema.textContent = "☀️ Ativar tema claro";
}

botaoTema.addEventListener("click", function() {
    document.body.classList.toggle("tema-escuro");

    if (document.body.classList.contains("tema-escuro")) {
        botaoTema.textContent = "☀️ Ativar tema claro";

        localStorage.setItem("temaAgendaPet", "escuro");

    } else {
        botaoTema.textContent = "🌙 Ativar tema escuro";

        localStorage.setItem("temaAgendaPet", "claro");
    }
});

// =====================================
// RELÓGIO DIGITAL DO AGENDAPET
// =====================================

function atualizarRelogio() {
    const relogio = document.getElementById("relogio");

    const agora = new Date();

    const horario = agora.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
    });

    relogio.textContent = horario;
}

atualizarRelogio();

setInterval(atualizarRelogio, 1000);

// =====================================
// LEMBRETES DE AGENDAMENTOS
// =====================================

const areaLembretes = document.getElementById("areaLembretes");

const lembretesNotificados = new Set();

function atualizarLembretes() {
    const agendamentos = obterAgendamentos();
    const agora = new Date();

    const proximosAgendamentos = agendamentos.filter(
        function(agendamento) {
            if (
                (agendamento.status || "Agendado") !== "Agendado"
            ) {
                return false;
            }

            if (!agendamento.data || !agendamento.horario) {
                return false;
            }

            const dataHorario = new Date(
                `${agendamento.data}T${agendamento.horario}:00`
            );

            const diferenca =
                dataHorario.getTime() - agora.getTime();

            const minutosRestantes = Math.ceil(
                diferenca / 60000
            );

            return minutosRestantes >= 0 &&
                   minutosRestantes <= 30;
        }
    );

    areaLembretes.innerHTML = "";

    if (proximosAgendamentos.length === 0) {
        const mensagem = document.createElement("p");

        mensagem.textContent =
            "🐾 Nenhum lembrete no momento.";

        areaLembretes.appendChild(mensagem);

        return;
    }

    const titulo = document.createElement("h3");

    titulo.textContent = "🔔 Próximos atendimentos";

    areaLembretes.appendChild(titulo);

    proximosAgendamentos.forEach(function(agendamento) {
        const dataHorario = new Date(
            `${agendamento.data}T${agendamento.horario}:00`
        );

        const minutosRestantes = Math.max(
            0,
            Math.ceil(
                (dataHorario.getTime() - agora.getTime()) / 60000
            )
        );

        const lembrete = document.createElement("p");

        lembrete.textContent =
            `🐶 ${agendamento.pet} - ${agendamento.servico} às ${agendamento.horario}. ` +
            `Faltam ${minutosRestantes} minuto(s).`;

        areaLembretes.appendChild(lembrete);

        const identificador =
            `${agendamento.pet}-${agendamento.data}-${agendamento.horario}`;

        if (!lembretesNotificados.has(identificador)) {
            lembretesNotificados.add(identificador);

            const notificacao = document.createElement("p");

            notificacao.textContent =
                `🔔 Lembrete: atendimento de ${agendamento.pet} em breve!`;

            areaLembretes.appendChild(notificacao);

            setTimeout(function() {
                notificacao.remove();
            }, 10000);
        }
    });
}

// Verifica os lembretes ao abrir a página

atualizarLembretes();

// Atualiza os lembretes a cada 30 segundos

setInterval(atualizarLembretes, 30000);
