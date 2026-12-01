# LinkB2B — landing page

Landing page do **LinkB2B**, um CRM com IA para vendas B2B: preenche o CRM, mapeia quem decide dentro da empresa e sugere os follow-ups.

> **O LinkB2B é um produto comercial.** Este repositório é uma vitrine pública: contém apenas a landing page, com dados fictícios.
> O código do produto não é público. **Demonstração sob contato:** joaoluccas637@gmail.com

## O que o produto faz

- Integra **Pipedrive**, e-mail e WhatsApp ao histórico de cada negócio.
- **Mapeador de decisores:** descobre quem participa da compra dentro da empresa, não só a recepção.
- **Copiloto em português:** o vendedor pede ("marque follow-up com a empresa X") e o sistema executa no CRM.
- **Servidor MCP:** permite que assistentes de IA usem as ferramentas do vendedor.
- Painel web e **app mobile** (React Native).

## Sobre esta landing

- Next.js 16 (App Router), React 19 e TypeScript.
- Telas do CRM desenhadas em React/CSS, com dados fictícios (empresas, contatos e valores inventados).
- Os botões (Entrar, Criar conta, Baixar o app) levam a uma página de contato, porque o aplicativo não fica aberto aqui.

## Como rodar

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # build de produção
```

## Autor

João Luccas, desenvolvedor full-stack. [LinkedIn](https://www.linkedin.com/in/jo%C3%A3o-luccas-3517041b2/) · [GitHub](https://github.com/jucalast)

Todos os direitos reservados (veja `LICENSE`).
