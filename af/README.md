# Gestor financeiro pessoal

Aplicação acadêmica para registrar receitas e despesas, consultar movimentações por categoria e acompanhar o saldo. Frontend em Angular 21, API REST em Node.js/Express e banco MongoDB com Mongoose.

## Funcionalidades

- Cadastro, consulta, edição e exclusão de movimentações.
- Descrição, tipo (receita ou despesa), categoria, data e valor.
- Lista com filtro por categoria e identificação das categorias por nome e cor.
- Resumo geral de receitas, despesas e saldo. O filtro altera somente a lista.
- Formulário na própria página e tabela com ações de editar e excluir.

Os valores são armazenados em centavos no banco. As datas usam `YYYY-MM-DD`, sem alterar o dia por conversão de fuso horário.

## Como executar com MongoDB Atlas

É necessário ter Node.js, npm e um cluster MongoDB Atlas configurado. Na pasta deste projeto:

```sh
npm run install:all
```

Se `backend/.env` ainda não existir, crie-o copiando `backend/.env.example`. Configure `MONGODB_URI` com a conexão do Atlas, contendo o nome do banco `gestor-financeiro`. Mantenha `PORT=3000` e `CLIENT_ORIGIN=http://127.0.0.1:4200`.

No Atlas, configure o usuário do banco e autorize o IP da máquina que executará a API. Não publique o `.env` nem a conexão com senha.

```sh
npm run dev
```

Esse comando inicia API e frontend juntos. Deixe o terminal aberto e acesse **http://127.0.0.1:4200**. Para encerrar os dois, pressione **Ctrl + C**. O Atlas dispensa iniciar um MongoDB local.

Também é possível usar dois terminais, executando na raiz do projeto:

```sh
# Terminal 1: API
npm run start:api

# Terminal 2: Angular
npm run start:web
```

Dentro de `frontend`, `npm start` executa o Angular com o proxy da API configurado. A interface depende da API para carregar e salvar dados.

## Estrutura

```text
backend/       API, modelo Mongoose, validação e testes de integração
frontend/      Componentes Angular e serviço de comunicação HTTP
docs/          Configuração do banco e roteiro de apresentação
scripts/       Inicialização da aplicação e opção de banco local
compose.yaml   MongoDB local com Docker, opcional
```

## Funcionamento

O Angular chama o serviço HTTP, que envia requisições para a API. A API valida os dados, consulta ou altera o MongoDB e devolve respostas JSON. O frontend atualiza a lista e o resumo conforme as respostas.

A API escuta em **127.0.0.1:3000**. O proxy de desenvolvimento em `frontend/proxy.conf.json` encaminha `/api` do Angular para essa porta. Se alterar a porta da API, ajuste também o proxy.

## Rotas da API

| Método | Rota                    | Finalidade                          |
| ------ | ----------------------- | ----------------------------------- |
| GET    | `/api/health`           | Estado da API e conexão com MongoDB |
| GET    | `/api/categories`       | Categorias disponíveis              |
| GET    | `/api/transactions`     | Listar movimentações                |
| GET    | `/api/transactions/:id` | Consultar uma movimentação          |
| POST   | `/api/transactions`     | Cadastrar                           |
| PUT    | `/api/transactions/:id` | Editar todos os campos              |
| PATCH  | `/api/transactions/:id` | Editar parte dos campos             |
| DELETE | `/api/transactions/:id` | Excluir                             |

Exemplo de corpo JSON para cadastro:

```json
{
  "description": "Compra no mercado",
  "type": "expense",
  "category": "Alimentação",
  "date": "2026-12-01",
  "amount": 85.5
}
```

Receitas usam `"type": "income"`. Erros retornam JSON com o campo `error`. Consulte também [backend/README.md](backend/README.md).

## Verificações

```sh
npm test
npm run build
```

Os testes de integração usam um processo MongoDB temporário e isolado, sem alterar o banco configurado no `.env`. A primeira execução pode baixar o binário MongoDB. A aplicação em uso salva seus registros no banco definido em `MONGODB_URI`.

O build do frontend é gerado em `frontend/dist/frontend/browser`. Em uma implantação, o servidor precisa encaminhar `/api` para o backend; o proxy do Angular CLI funciona apenas no desenvolvimento.

## Alternativa: MongoDB local

O projeto também aceita um MongoDB local ou o MongoDB do arquivo `compose.yaml`. Detalhes em [docs/mongodb.md](docs/mongodb.md).

## Apresentação

O [roteiro de apresentação](docs/apresentacao.md) explica o problema, a arquitetura e uma sequência de demonstração. Use dados fictícios na apresentação e mostre `.env.example` em vez das credenciais reais.
