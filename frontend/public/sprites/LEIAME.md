# Sprites dos personagens

Spritesheets pixel art das 5 classes jogaveis e do boss final.

## Onde estao

As pastas usam o **nome da classe no banco**, nao o nome do heroi:

| pasta | heroi | classe |
|---|---|---|
| `seguranca/` | Cyborg | seguranca |
| `ia/` | Superman | ia |
| `dados/` | Supergirl | dados |
| `front_end/` | Batgirl | front_end |
| `back_end/` | Aquaman | back_end |
| `boss_diego/` | Diego | boss final |

Como estao em `public/`, o Vite serve na raiz do site:

```
/sprites/seguranca/andar_frente.png
```

Nao precisa de `import`. E so usar o caminho.

## O que tem em cada pasta

**Poses paradas** (imagem unica):

```
frente.png  costas.png  lado_direita.png  lado_esquerda.png
```

**Animacoes** (spritesheet horizontal, varios quadros lado a lado):

```
andar_frente.png   andar_costas.png
andar_direita.png  andar_esquerda.png
ataque_direita.png ataque_esquerda.png
hit_direita.png    hit_esquerda.png
```

O Cyborg tem `ataque_canhao_*` a mais.

## sprites.json - leia este arquivo

Cada pasta tem um `sprites.json` com **o tamanho de cada quadro, quantos
quadros tem e a duracao de cada um**. Nao chuta esses valores, le do json:

```json
{
  "quadro": { "w": 171, "h": 133 },
  "ancora_pes": { "x": 121, "y": 130 },
  "animacoes": {
    "parado": {
      "arquivo": "parado.png",
      "quadro_w": 171,
      "quadro_h": 133,
      "quadros": 4,
      "duracao_ms": [200, 200, 220, 220],
      "loop": true
    }
  }
}
```

- `quadros` - quantas imagens tem na folha
- `duracao_ms` - quanto tempo cada quadro fica na tela
- `loop` - se repete (andar) ou roda uma vez (ataque, hit)
- `ancora_pes` - onde ficam os pes, pra alinhar o personagem no chao

## Como animar

A folha e uma tira horizontal. Pra mostrar o quadro N, desloca o
`background-position` em `N * quadro_w` pra esquerda:

```jsx
const [quadro, setQuadro] = useState(0);

useEffect(() => {
  const timer = setInterval(() => {
    setQuadro((q) => (q + 1) % totalQuadros);
  }, 200);

  return () => clearInterval(timer);
}, [totalQuadros]);

<div
  style={{
    width: quadroW,
    height: quadroH,
    backgroundImage: 'url(/sprites/seguranca/andar_frente.png)',
    backgroundPosition: `-${quadro * quadroW}px 0`,
    imageRendering: 'pixelated',
  }}
/>
```

O `return () => clearInterval(timer)` e **obrigatorio**. Sem ele o timer
continua rodando depois do componente sair da tela.

O `imageRendering: 'pixelated'` mantem os pixels duros quando a imagem
cresce. Sem isso o navegador borra tudo.

## Para quem

- **Nilo** (salas e bosses) - `ataque_*`, `hit_*` e o `boss_diego/`
- **Maria Clara** (hub) - `andar_*` pro personagem andando no mapa
- **Caio** (selecao de classe) - as poses `frente.png` de cada classe

## Os originais

Este diretorio tem so o que o site usa. Os arquivos de trabalho (previas em
gif, referencias, prompts) ficam fora do repositorio, em
`PROG WEB/Sprites/personagens/`.
