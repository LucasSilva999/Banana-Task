# Banana Tasks

Frontend React + Vite para o projeto de Sistemas Distribuídos.

## 1. Requisitos
- Node.js 20.19+ ou 22.12+
- npm
- Cognito User Pool e App Client (sem client secret)
- API Gateway REST publicada em um stage, por exemplo `prod`

## 2. Instalação
```bash
npm install
```

## 3. Configuração
Copie `.env.example` para `.env.local` e preencha:
- `VITE_AWS_REGION`
- `VITE_COGNITO_USER_POOL_ID`
- `VITE_COGNITO_USER_POOL_CLIENT_ID`
- `VITE_API_BASE_URL` (inclua `/prod`)

Não coloque senhas, client secrets ou tokens no `.env`.

## 4. Executar
```bash
npm run dev
```
Abra o endereço local exibido pelo Vite, normalmente `http://localhost:5173`.

## 5. Gerar build
```bash
npm run build
npm run preview
```

## 6. Integração esperada da API
O código chama:
- `GET /tarefas`
- `POST /tarefas`
- `PUT /tarefas/{id}`
- `DELETE /tarefas/{id}`

O ID Token do Cognito é enviado em `Authorization`. O retorno de `GET /tarefas` pode ser uma lista JSON ou um objeto com `items` ou `tasks`.

O formato de dados esperado para criar/atualizar:
```json
{
  "title": "Minha tarefa",
  "description": "Descrição",
  "priority": "Média",
  "status": "Pendente",
  "dueDate": "2026-11-30"
}
```

**Atenção:** adapte `src/lib/api.js` e a normalização em `src/App.jsx` ao formato exato que sua Lambda recebe/devolve. A Lambda também precisa validar o usuário (por exemplo, usar `event.requestContext.authorizer.claims.sub`) e filtrar os dados pelo usuário autenticado. O frontend não é uma barreira de segurança.

## 7. Modo demonstração
A tela de acesso possui um botão de demonstração para navegar pelo dashboard com dados locais. Nesse modo as alterações não são persistidas na AWS.
