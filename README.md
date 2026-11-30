
# 🐾 AgendaPet – Patinhas & Cia.

## Sobre o projeto

O AgendaPet é um sistema web desenvolvido para facilitar o gerenciamento de agendamentos de um pet shop.

O sistema permite cadastrar pets, consultar serviços, registrar agendamentos e acompanhar os atendimentos de forma simples e organizada.

## Funcionalidades

- Cadastro de pets.
- Cadastro de agendamentos.
- Edição e cancelamento de agendamentos.
- Catálogo de serviços carregado por arquivo JSON.
- Consulta automática de endereço pelo CEP.
- Consulta de feriados nacionais.
- Verificação de conflitos de horários.
- Pesquisa e filtros de agendamentos.
- Atualização do status dos atendimentos.
- Armazenamento de dados no LocalStorage.
- Exportação de agendamentos em JSON.
- Tema claro e escuro.
- Relógio digital.
- Sistema de lembretes e notificações.

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript
- Node.js
- npm
- JSON
- LocalStorage
- ViaCEP
- BrasilAPI
- Visual Studio Code

## Estrutura do projeto

```text
Agenda pet/
│
├── index.html
├── package.json
├── package-lock.json
├── servicos.json
├── README.md
│
├── css/
│   └── style.css
│
└── js/
    ├── app.js
    └── classes.js
```

## Como executar o projeto

1. Abra a pasta do projeto no Visual Studio Code.
2. Abra o terminal integrado.
3. Instale as dependências com:

```bash
npm install
```

4. Inicie o sistema com:

```bash
npm start
```

5. O navegador abrirá o sistema AgendaPet.

## Validação do JavaScript

Para verificar a sintaxe dos arquivos JavaScript, execute:

```bash
npm run validar
```

## Armazenamento

Os dados dos pets, agendamentos e preferências de tema são armazenados no LocalStorage do navegador.

Os agendamentos também podem ser exportados em formato JSON.

## APIs utilizadas

- ViaCEP: consulta de endereço por CEP.
- BrasilAPI: consulta de feriados nacionais.

## Objetivo

Desenvolver uma aplicação web para facilitar a organização dos atendimentos de um pet shop, aplicando conhecimentos de HTML, CSS, JavaScript, orientação a objetos e Node.js.

## Projeto

**Nome:** AgendaPet – Patinhas & Cia.

**Tipo:** Projeto acadêmico.

**Desenvolvimento:** Aplicação web.
## Testes e Validações

O projeto foi verificado utilizando o Node.js por meio do comando:

npm run validar

A validação verifica a sintaxe dos arquivos JavaScript `app.js` e `classes.js`.

Também foram realizados testes manuais no navegador para conferir o cadastro de pets, agendamentos, filtros, edição, cancelamento e consultas de CEP e feriados.

## Organização do Projeto

O desenvolvimento do AgendaPet foi organizado utilizando Git e GitHub, com branches para separar as etapas de desenvolvimento e facilitar o controle das alterações.

### Branches

- `main`: versão principal e estável do projeto.
- `feature-documentacao`: melhorias e atualizações da documentação.
- `feature-interface`: melhorias na interface visual.
- `feature-validacoes`: melhorias nas validações do sistema.

## Planejamento da Sprint

**Projeto:** AgendaPet – Patinhas & Cia.

**Objetivo da Sprint:** Desenvolver um sistema web para gerenciamento de pets e agendamentos de serviços de pet shop.

### Atividades realizadas

- Estruturação do projeto com HTML, CSS e JavaScript.
- Desenvolvimento do cadastro de pets.
- Implementação do cadastro e gerenciamento de agendamentos.
- Integração com APIs de CEP e feriados nacionais.
- Implementação de filtros, edição e cancelamento.
- Armazenamento local e exportação de dados em JSON.
- Implementação de tema claro e escuro.
- Criação de relógio digital e lembretes.
- Testes, correções e documentação.

### Resultado da Sprint

Sistema AgendaPet desenvolvido, testado e disponibilizado no GitHub.

## Relatório de Testes e Correção de Bugs

Durante o desenvolvimento do AgendaPet, foram realizados testes manuais no navegador e verificações de sintaxe com Node.js.

### Testes realizados

- Cadastro e armazenamento de pets.
- Cadastro, edição e cancelamento de agendamentos.
- Verificação de horários duplicados e conflitos de duração.
- Consulta de CEP e preenchimento automático do endereço.
- Consulta de feriados nacionais.
- Pesquisa e filtros de agendamentos.
- Alteração de status dos agendamentos.
- Exportação dos dados em JSON.
- Alternância entre tema claro e escuro.
- Funcionamento do relógio e dos lembretes.

### Correções realizadas

Durante os testes, foram identificados e corrigidos problemas relacionados à validação dos formulários, aos conflitos de horários, ao carregamento dos serviços e à organização da interface.

### Resultado

Após as correções, os principais recursos do sistema foram testados e apresentaram o funcionamento esperado.