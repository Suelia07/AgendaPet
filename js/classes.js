
// =====================================
// CLASSE SERVIÇO
// =====================================

export class Servico {
    constructor(nome, preco, duracao) {
        this.nome = nome;
        this.preco = Number(preco);
        this.duracao = Number(duracao);
    }

    // Apresentar informações do serviço
    apresentarServico() {
        const precoFormatado = this.calcularPreco()
            .toFixed(2)
            .replace(".", ",");

        return `${this.nome} - R$ ${precoFormatado} - ${this.duracao} min`;
    }

    // Calcular preço do serviço
    calcularPreco() {
        return this.preco;
    }
}

// =====================================
// CLASSE SERVIÇO ESPECIAL
// HERANÇA DA CLASSE SERVIÇO
// =====================================

export class ServicoEspecial extends Servico {
    constructor(nome, preco, duracao, adicional = 0) {
        super(nome, preco, duracao);

        this.adicional = Number(adicional);
    }

    // Sobrescrever o cálculo do preço
    calcularPreco() {
        return this.preco + this.adicional;
    }
}

