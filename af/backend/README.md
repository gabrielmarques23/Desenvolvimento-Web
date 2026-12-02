# API do gestor financeiro

Requer Node.js 22+ e MongoDB local ou Atlas. Execute `npm install`, copie `.env.example` para `.env`, ajuste `MONGODB_URI` e execute `npm run dev`. O servidor só começa a atender depois da conexão com MongoDB; não há armazenamento alternativo em memória.

## Contrato

Todas as respostas são JSON, exceto exclusão bem-sucedida (`204`). Erros usam `{ "error": "mensagem" }`. Datas são strings `YYYY-MM-DD`, preservando o dia escolhido independentemente do fuso. Valores são números positivos com até duas casas decimais; no banco são armazenados como centavos inteiros.

| Método | Caminho                 | Resultado                                      |
| ------ | ----------------------- | ---------------------------------------------- |
| GET    | `/api/health`           | Estado da conexão; 200 ou 503                  |
| GET    | `/api/categories`       | Array das categorias permitidas                |
| GET    | `/api/transactions`     | Array de movimentações, mais recentes primeiro |
| GET    | `/api/transactions/:id` | Uma movimentação                               |
| POST   | `/api/transactions`     | Cria e retorna movimentação; 201               |
| PUT    | `/api/transactions/:id` | Substitui os cinco campos editáveis            |
| PATCH  | `/api/transactions/:id` | Atualiza parte dos campos                      |
| DELETE | `/api/transactions/:id` | Exclui; 204                                    |

GET da lista aceita `?type=income` ou `expense` e `?category=Alimentação`, combináveis. Identificadores inválidos retornam 400; registros inexistentes retornam 404.

Exemplo de corpo para POST/PUT:

```json
{
  "description": "Compras do mês",
  "type": "expense",
  "category": "Alimentação",
  "date": "2026-11-26",
  "amount": 250.5
}
```

Resposta inclui `_id`, os campos acima e `createdAt`/`updatedAt`. Categorias: Salário, Freelance, Alimentação, Moradia, Transporte, Saúde, Educação, Lazer e Outros.

## Testes

`npm test` executa integração com um processo MongoDB temporário via `mongodb-memory-server`, sem alterar o banco configurado no `.env`. A primeira execução pode precisar baixar o binário MongoDB. Os testes cobrem o CRUD persistido, centavos, filtros, datas inválidas, valores inválidos, identificadores e erros HTTP.

A aplicação é acadêmica e não possui autenticação: use localmente. Antes de disponibilizar uma API real na internet, implemente autenticação e isolamento por usuário.
