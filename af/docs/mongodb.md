# Configuração do MongoDB

O backend usa Mongoose e lê a conexão pelo arquivo `backend/.env`. A configuração atual do projeto usa MongoDB Atlas. MongoDB local também é aceito.

## MongoDB Atlas

1. Crie o cluster no Atlas.
2. Crie um usuário de banco e guarde a senha. Esse usuário é diferente da conta de acesso ao site Atlas.
3. Autorize o IP da máquina que executará o backend.
4. Copie a conexão exibida em Connect / Drivers and Client Libraries.
5. Preencha usuário e senha na conexão, mantendo os caracteres separadores. Caracteres reservados na senha precisam de codificação de URL.
6. Acrescente o nome do banco `gestor-financeiro` depois de `.mongodb.net/`, antes dos parâmetros iniciados por `?`, se houver.
7. Salve a conexão como valor de `MONGODB_URI` em `backend/.env` e reinicie a API.

O `.env` também configura `PORT=3000` e `CLIENT_ORIGIN=http://127.0.0.1:4200`. A conexão e a senha ficam fora do Git. O frontend acessa a API; ele não recebe a conexão do banco.

Inicie frontend e API na raiz do projeto:

```sh
npm run dev
```

Para conferir a conexão, abra `http://127.0.0.1:3000/api/health`. A resposta esperada é:

```json
{ "status": "ok", "database": "connected" }
```

O endereço `/api` sozinho não possui uma rota cadastrada. Para listar movimentações, a rota é `/api/transactions`.

Se a rede da máquina mudar, confira se o novo IP está autorizado no Atlas. Mantenha o terminal da API e do frontend abertos, ou use o comando conjunto acima.

## MongoDB local com Docker

Se Docker estiver instalado:

```sh
docker compose up -d
```

No `.env`, use a conexão local de exemplo:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/gestor-financeiro
```

O volume `financeiro-data` preserva os registros entre reinicializações do contêiner. Para parar o banco, use `docker compose stop`.

## Instalação local no diretório do projeto

Como opção de desenvolvimento em macOS, os scripts aceitam um binário oficial `mongod` instalado em `.local/mongodb/bin/mongod`.

Essa instalação não acompanha o repositório. É necessário obter o pacote oficial adequado ao sistema, conferir sua integridade e preparar o binário nesse caminho. O projeto não baixa nem instala esse programa automaticamente.

Com o binário preparado e a conexão local no `.env`:

```sh
npm run db:start
npm run dev
```

Comandos adicionais:

```sh
npm run db:status
npm run db:stop
```

Os dados são armazenados em `.local/mongodb-data`; parar o banco não apaga os registros. Os scripts identificam o processo pelo binário e pelo diretório de dados do projeto antes de encerrá-lo, e recusam iniciar outro servidor se a porta 27017 estiver ocupada. A pasta `.local` contém arquivos locais e não deve ser publicada.

Esses comandos de banco local não são necessários para usar o Atlas.

## Referências

- [Conectar uma aplicação ao Atlas](https://www.mongodb.com/docs/atlas/driver-connection/)
- [MongoDB Community no macOS](https://www.mongodb.com/docs/v8.0/tutorial/install-mongodb-on-os-x/)
