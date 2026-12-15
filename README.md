# Currículo Web & Portfólio — Luís Philipe Braga de Oliveira

Aplicação web responsiva e interativa criada para apresentar minha trajetória acadêmica, experiência profissional, competências técnicas e projetos desenvolvidos na área de Tecnologia da Informação.

## Funcionalidades

- **Design Responsivo e Temático:** Interface construída com paleta escura, tipografia clássica (*Cinzel* e *Plus Jakarta Sans*) e molduras personalizadas adaptáveis a dispositivos móveis e desktops.
- **Fundo Dinâmico em Canvas:** Animação leve em HTML5 `<canvas>` com geometria em rotação contínua e partículas que reagem sutilmente ao movimento do cursor (com suporte a `prefers-reduced-motion`).
- **Portfólio Interativo com Filtros:** Filtragem dinâmica de projetos por área (*Web & UI*, *Linux & Infra*, *Sistemas & C*) e janela modal com detalhes técnicos de cada solução.
- **Contato Direto:** Botões para cópia rápida de e-mail e telefone com feedback visual (*toast*) e formulário de contato validado.

## Tecnologias Utilizadas

- **HTML5:** Estruturação semântica e acessível (`ARIA`, navegação por âncoras).
- **CSS3 & Tailwind CSS:** Estilização modular, variáveis CSS (*Custom Properties*), CSS Grid, Flexbox e animações suaves.
- **JavaScript (ES6+):** Manipulação do DOM, renderização de projetos, controle de modal, *Intersection Observer* e animação em `<canvas>`.

## Estrutura do Projeto

```text
├── index.html          # Estrutura principal, conteúdo do currículo e scripts
├── css/
│   └── style.css       # Tokens de design, molduras, animações e responsividade
└── assets/
    └── foto-perfil.jpg # Retrato exibido na seção de apresentação
