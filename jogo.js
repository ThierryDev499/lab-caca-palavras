export const temas = {
  animais: ['GATO', 'PATO', 'SAPO', 'RATO', 'URSO', 'LOBO', 'ONÇA', 'GALO', 'BODE', 'VACA', 'COELHO', 'RAPOSA', 'CORUJA', 'TATU'],
  frutas: ['UVA', 'MAÇÃ', 'PERA', 'MANGA', 'CAJU', 'FIGO', 'LIMÃO', 'MELÃO', 'COCO', 'BANANA', 'AMORA', 'LARANJA', 'CEREJA', 'MAMÃO'],
  cores: ['AZUL', 'ROSA', 'ROXO', 'CINZA', 'VERDE', 'PRETO', 'BEGE', 'BRANCO', 'MARROM', 'LILÁS', 'AMARELO', 'LARANJA', 'VERMELHO', 'VIOLETA'],
  objetos: ['BOLA', 'MESA', 'LIVRO', 'LÁPIS', 'DADO', 'COPO', 'PIPA', 'VASO', 'PENTE', 'CADEIRA', 'RELÓGIO', 'MOCHILA', 'ESPELHO', 'CANETA']
};

const direita = [0, 1];
const baixo = [1, 0];
const diagonais = [[1, 1], [1, -1]];
const base = [direita, baixo, ...diagonais];
const niveis = [
  { tamanho: 6, quantidade: 4, direcoes: [direita, baixo] },
  { tamanho: 8, quantidade: 6, direcoes: base },
  { tamanho: 10, quantidade: 8, direcoes: [...base, ...base.map(([l, c]) => [-l, -c])] }
];

function embaralhar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// A grade é um vetor. Conferir linha e coluna evita atravessar a borda.
export function caminho(inicio, fim, tamanho) {
  const linha = Math.floor(inicio / tamanho);
  const coluna = inicio % tamanho;
  const dl = Math.floor(fim / tamanho) - linha;
  const dc = fim % tamanho - coluna;
  if (dl && dc && Math.abs(dl) !== Math.abs(dc)) return [];
  const passos = Math.max(Math.abs(dl), Math.abs(dc));
  const salto = Math.sign(dl) * tamanho + Math.sign(dc);
  return Array.from({ length: passos + 1 }, (_, i) => inicio + i * salto);
}

function posicoes(palavra, grade, tamanho, direcoes) {
  const possiveis = [];
  for (let inicio = 0; inicio < grade.length; inicio++) {
    for (const [dl, dc] of direcoes) {
      const linha = Math.floor(inicio / tamanho) + dl * (palavra.length - 1);
      const coluna = inicio % tamanho + dc * (palavra.length - 1);
      if (linha < 0 || linha >= tamanho || coluna < 0 || coluna >= tamanho) continue;
      const casas = caminho(inicio, linha * tamanho + coluna, tamanho);
      if (casas.every((casa, i) => !grade[casa] || grade[casa] === palavra[i])) {
        possiveis.push(casas);
      }
    }
  }
  return possiveis;
}

export function criarJogo(tema, nivel) {
  const { tamanho, quantidade, direcoes } = niveis[nivel];
  const opcoes = temas[tema].filter(palavra => palavra.length <= tamanho);
  const palavras = embaralhar(opcoes).slice(0, quantidade).sort((a, b) => b.length - a.length);
  const grade = Array(tamanho * tamanho).fill('');
  const rotas = new Map();
  for (const palavra of palavras) {
    const lugares = posicoes(palavra, grade, tamanho, direcoes);
    // A grade tem mais linhas que palavras. Se os cruzamentos bloquearem
    // todas as opções, distribua as palavras em linhas independentes.
    if (!lugares.length) {
      grade.fill('');
      palavras.forEach((item, linha) => {
        const inicio = linha * tamanho;
        const rota = caminho(inicio, inicio + item.length - 1, tamanho);
        rota.forEach((casa, i) => { grade[casa] = item[i]; });
        rotas.set(item, rota);
      });
      break;
    }
    const rota = lugares[Math.floor(Math.random() * lugares.length)];
    rota.forEach((casa, i) => { grade[casa] = palavra[i]; });
    rotas.set(palavra, rota);
  }
  const alfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let i = 0; i < grade.length; i++) {
    if (!grade[i]) grade[i] = alfabeto[Math.floor(Math.random() * alfabeto.length)];
  }
  return { grade, tamanho, palavras: embaralhar(palavras), rotas };
}

export function lerPalavra(grade, casas, palavras) {
  const texto = casas.map(casa => grade[casa]).join('');
  if (palavras.includes(texto)) return texto;
  return palavras.find(palavra => palavra === [...texto].reverse().join(''));
}
