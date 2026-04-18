# Guia de Implantação (Vercel)

Para que seu projeto funcione corretamente no Vercel, siga estes passos:

## 1. Configuração do Projeto
No painel do Vercel, ao importar do GitHub:
- **Framework Preset**: Vite
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

## 2. Variáveis de Ambiente (CRÍTICO)
Vá em **Settings > Environment Variables** e adicione:
- `GEMINI_API_KEY`: Sua chave da API do Google Gemini.

## 3. Roteamento (SPA)
Já adicionei o arquivo `vercel.json` na raiz do projeto. Ele garante que, se você atualizar a página, o Vercel não dê erro 404.

## 4. Firebase
Certifique-se de que o arquivo `firebase-applet-config.json` foi enviado ao GitHub. Se ele estiver no `.gitignore`, você precisará adicioná-lo ou configurar o Firebase manualmente no código.

---
Se o erro persistir, verifique o **Build Log** no Vercel e me envie a mensagem de erro que aparecer lá!
