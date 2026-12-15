# Design Brev.ly (extraído do Figma)

Figma: https://www.figma.com/design/s5vPfbY8ovx1QVKM8671CS/Encurtador-de-Links--Community-
Telas: Empty, Links, Redirect, Not Found (cada uma em Desktop 1366×720 e Mobile 390×788). Sem sombras. Sem toast nem loading no Figma (criar por conta própria).

## Cores
- blue-base #2C46B1 | blue-dark #2C4091
- white #FFFFFF | gray-100 #F9F9FB | gray-200 #E4E6EC | gray-300 #CDCFD5 | gray-400 #74798B | gray-500 #4D505C | gray-600 #1F2025
- danger #B12C4D

## Tipografia (Open Sans)
- Xl 24/32 Bold | Lg 18/24 Bold | Md 14/18 SemiBold (input: Regular) | Sm 12/16 Regular/SemiBold | Xs 10/14 Regular UPPERCASE

## Ícones (Phosphor Icons)
Copy, Trash, Warning, DownloadSimple (16px), Link (32px, gray-400). Vetores: logo brev.ly, ícone da logo (48px), gráfico 404 (194×85).

## Componentes
- Button primary: h48, radius 8, padding 0 20, gap 12, texto Md branco. default blue-base | hover blue-dark | disabled opacity 50%.
- Button secondary ("Baixar CSV"): h32, radius 4, padding 0 8, gap 6, bg gray-200, texto Sm SemiBold gray-500, ícone gray-600. hover: borda 1px blue-base | disabled opacity 50%.
- Icon Button: 32×32, radius 4, bg gray-200, ícone 16 gray-600. hover: borda 1px blue-base.
- Input: label Xs uppercase gray-500 (focus: blue-base; erro: danger), gap 8; caixa h48, radius 8, padding 0 16; borda 1px gray-300; focus 1.5px blue-base; erro 1.5px danger. Placeholder gray-400, valor gray-600. Erro: ícone Warning danger 16 + texto Sm gray-500.
- Row da lista: padding 2px 0; esquerda: link curto (Md SemiBold blue-base) + URL original (Sm gray-500, truncada com reticências); meio: "N acessos" (Sm gray-500); direita: 2 Icon Buttons (Copy, Trash) gap 4. Divider 1px gray-200 entre linhas. gap da lista: 16 desktop / 12 mobile.
- Empty state: ícone Link 32 gray-400 + "AINDA NÃO EXISTEM LINKS CADASTRADOS" (Xs gray-500), gap 12.

## Layout
- Fundo da página gray-200. Cards fundo gray-100, radius 8.
- Desktop: grid 980px centralizado (margens 193). Logo (96×24) em y=88. Card "Novo link" 380px (padding 32, gap 24) à esquerda; card "Meus links" 580px (padding 32, gap 20) à direita; gap entre eles 20; ambos em y=144.
- Mobile: margens 12 (cards 366px). Logo centralizada em y=32. "Novo link" (padding 24, gap 20) em y=80; "Meus links" (padding 24, gap 16) abaixo, gap 12.
- Redirect / Not Found: card único centralizado, 580px desktop (padding 64 48) / 366px mobile (padding 48 20), gap 24, conteúdo centralizado.

## Textos
- Novo link: título "Novo link"; campos "LINK ORIGINAL" (placeholder "www.exemplo.com.br") e "LINK ENCURTADO" (placeholder "brev.ly/"); botão "Salvar link" (desabilitado enquanto vazio).
- Meus links: título "Meus links"; botão "Baixar CSV"; vazio: "AINDA NÃO EXISTEM LINKS CADASTRADOS"; itens: "30 acessos".
- Redirect: ícone da logo 48px; "Redirecionando..." (Xl Bold); "O link será aberto automaticamente em alguns instantes." / "Não foi redirecionado? Acesse aqui" ("Acesse aqui" blue-base sublinhado).
- Not Found: gráfico 404; "Link não encontrado" (Xl Bold); "O link que você está tentando acessar não existe, foi removido ou é uma URL inválida. Saiba mais em brev.ly." ("brev.ly" blue-base sublinhado).
