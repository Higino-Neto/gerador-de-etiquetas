# Gerador de Etiquetas A4

Gerador de etiquetas em formato A4 que preenche uma página com o máximo de cópias possíveis de uma mesma imagem, sem distorção e sem corte.

## O Problema

Precisava de uma ferramenta para gerar etiquetas em massa a partir de uma imagem. Procurei bastante e encontrei algumas opções, mas todas tinham limitações:
- Ferramentas online com marca d'água
- Softwares pagos
- Ferramentas complexas demais para algo simples

Então decidi fazer minha própria solução.

## Funcionalidades

- Upload de imagem (PNG, JPG, WEBP)
- 3 modos de preenchimento:
  - **Manual**: Define largura OU altura, o sistema calcula o resto mantendo a proporção
  - **Grid**: Define número de colunas e linhas, o sistema calcula o tamanho máximo
  - **Auto**: O sistema calcula automaticamente o melhor layout para máximo de etiquetas
- 3 tipos de alinhamento:
  - **Início**: Alinha ao início das margens
  - **Centro**: Centraliza na página
  - **Entre**: Espaçamento igual entre etiquetas (padrão)
- Configuração de margem da página
- Configuração de espaçamento entre etiquetas
- Preview em tempo real
- Download em PDF
- Zoom no preview

## Como Usar

1. Clone o repositório
2. Instale as dependências:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
4. Abra http://localhost:3000 no navegador

## Tecnologias

- Next.js 14 (App Router)
- React
- TypeScript
- TailwindCSS
- pdf-lib

## Regras do Layout

- A imagem nunca é distorcida
- A imagem nunca é cortada
- A proporção é sempre mantida
- O espaço da página é maximizado
