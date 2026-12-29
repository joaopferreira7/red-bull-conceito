# Red Bull: site conceito

Site conceito em que a lata é a atleta. Conforme a página rola, a mesma lata salta de paraquedas, desce a montanha de snowboard, atravessa o deserto de bike e entra no tubo de uma onda, rasgando um cenário para chegar ao próximo.

**[Abrir o site](https://joaopferreira7.github.io/red-bull-conceito/)**

> **Projeto não oficial.** Estudo de design, sem vínculo com a Red Bull GmbH e sem fins comerciais.

![A lata gigante acima das nuvens, na frente da palavra ASAAAS](capturas/1-abertura.jpg)

## As cenas

| | |
|---|---|
| ![A lata descendo de paraquedas](capturas/2-ceu.jpg)<br>**Solta tudo** | ![A lata de snowboard riscando a neve](capturas/3-neve.jpg)<br>**Corta a neve** |
| ![A lata rasgando o cenário de neve, com o deserto aparecendo atrás](capturas/4-rasgo.jpg)<br>**O rasgo entre um esporte e outro** | ![A lata numa bike no cânion](capturas/5-deserto.jpg)<br>**Come poeira** |
| ![A lata surfando dentro do tubo](capturas/6-mar.jpg)<br>**Some no tubo** | ![As oito latas lado a lado](capturas/7-sabores.jpg)<br>**Uma pra cada voo** |
| ![Painel para combinar esporte e sabor](capturas/8-escolha-seu-voo.jpg)<br>**Escolha seu voo** | ![A lata transparente mostrando a bebida e os ingredientes](capturas/9-por-dentro.jpg)<br>**O que tem na lata** |

No fecho, as oito latas cruzam o céu em esquadrilha e param em formação de asas em volta do botão.

## Como abrir

Precisa de um servidor local, porque o navegador não deixa os cenários carregarem direto do arquivo:

```bash
npx http-server -p 4600
```

Depois, abra `http://localhost:4600`.

## Como foi feito

- **HTML, CSS e JavaScript puros** no site, sem framework, biblioteca nem etapa de build.
- **Cenários em WebGL.** Cada ambiente tem uma imagem de cor e outra de profundidade. Um shader usa as duas para dar paralaxe, borrão de velocidade e o rasgo do papel.
- **Partículas, sombras e marcas no chão em Canvas 2D:** nuvens, neve, poeira, espuma, trilha da prancha e marca de pneu.
- **Uma lata só atravessa a página.** A posição dela depende da rolagem, então voltar desfaz o caminho.
- **Cenários e equipamentos feitos em código**, com GLSL e three.js, na pasta [`producao/`](producao). Nenhuma imagem foi gerada por IA.
- **Dados reais.** Cafeína, açúcares, vitaminas e sabores vêm do site oficial da marca; as fontes estão no [`BRIEF.md`](BRIEF.md).
- **Acessibilidade:** há uma versão parada completa para quem usa "reduzir movimento" ou navega sem JavaScript.

Testado no Chrome, em computador, tablet e celular simulados.

### Testes e imagens

Os scripts de `producao/` rodam no Windows com o Chrome instalado. Com o site aberto na porta 4600:

```bash
npm install
npm test
```

As fotos originais das latas não estão no repositório. Só o `tratar.mjs` precisa delas; os endereços oficiais estão em [`referencias/FONTES.md`](referencias/FONTES.md).

## Créditos e direitos

- **Marca, logotipo, embalagens e fotos das latas:** pertencem à Red Bull GmbH. As fotos vêm do [site oficial no Brasil](https://www.redbull.com/br-pt/energydrink) e foram recortadas para este estudo. Não estão liberadas para reuso.
- **Lata transparente:** ilustração feita a partir da foto oficial; a cor da bebida é uma representação.
- **Fonte:** [Jost](https://github.com/indestructible-type/Jost), sob a licença SIL Open Font License 1.1 ([texto](fontes/LICENCA-Jost.txt)).

Se você representa a marca e quer algum ajuste ou a retirada do projeto, abra uma *issue* neste repositório.
