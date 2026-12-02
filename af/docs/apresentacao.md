# Roteiro de apresentação da AF

## 1. Problema e solução — 40 segundos

Explique com suas palavras: anotar entradas e saídas em lugares diferentes dificulta entender quanto dinheiro está disponível. O Meu financeiro reúne as movimentações, calcula o saldo e permite consultar os registros por categoria.

## 2. Arquitetura — 40 segundos

Mostre o caminho: **Angular → serviço HTTP → API REST Node.js/Express → Mongoose → MongoDB**. O Angular monta a interface; o serviço centraliza as chamadas; a API valida os dados; o MongoDB mantém as movimentações entre execuções. Mostre `.env.example` para explicar porta e conexão, sem exibir credenciais reais.

## 3. Demonstração — 2 minutos

Use dados fictícios e deixe isso explícito:

1. Cadastre “Salário” de R$ 3.000,00, tipo receita, categoria Salário.
2. Cadastre “Compra no mercado” de R$ 250,00, tipo despesa, categoria Alimentação.
3. Cadastre “Ônibus” de R$ 50,00, categoria Transporte.
4. Mostre receitas de R$ 3.000,00, despesas de R$ 300,00 e saldo de R$ 2.700,00.
5. Edite o mercado para R$ 200,00; mostre o saldo atualizado para R$ 2.750,00.
6. Filtre Alimentação e mostre a cor da categoria. Explique que o filtro altera apenas a lista; o resumo continua geral.
7. Volte para todas as categorias.
8. Exclua o ônibus, confirmando a exclusão; saldo final de R$ 2.800,00.
9. Recarregue a página para demonstrar persistência no MongoDB.
10. Mostre o formulário, a tabela e as mensagens de validação.

## 4. Implementação e aprendizados — 1 minuto

Abra o serviço Angular, uma rota da API e o modelo Mongoose. Explique POST para cadastro, GET para consulta, PUT para edição e DELETE para exclusão; as mensagens usam JSON. Mostre um teste de integração.

Prepare uma reflexão verdadeira sobre o que você estudou e entendeu. Bons pontos para explorar: comunicação assíncrona, validação em duas camadas, centavos para dinheiro, datas sem alteração de fuso e tratamento de falhas de conexão. Não afirme ter enfrentado um problema que não ocorreu.

## Checklist antes da aula

- [ ] MongoDB configurado e aplicação executando.
- [ ] CRUD e filtros conferidos.
- [ ] Dados fictícios prontos para a demonstração.
- [ ] Credenciais fora do Git e da apresentação.
- [ ] Repositório no GitHub publicado e link pronto para entregar.
- [ ] Explicação ensaiada com suas próprias palavras.
- [ ] Demonstração da persistência e do filtro por categoria preparada.

A apresentação vale **70%**; a implementação vale **30%**. GitHub e apresentação são obrigatórios.
