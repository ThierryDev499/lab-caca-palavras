import { test } from 'node:test';
import assert from 'node:assert/strict';
import { temas, caminho, criarJogo, lerPalavra } from './jogo.js';

test('caminhos seguem uma linha reta e respeitam as bordas', () => {
  assert.deepEqual(caminho(0, 3, 6), [0, 1, 2, 3]);
  assert.deepEqual(caminho(18, 0, 6), [18, 12, 6, 0]);
  assert.deepEqual(caminho(5, 20, 6), [5, 10, 15, 20]);
  assert.deepEqual(caminho(5, 6, 6), []);
  assert.deepEqual(caminho(0, 8, 6), []);
});

test('aceita palavras nos dois sentidos, preservando os acentos', () => {
  const grade = [...'MAÇÃ'];
  assert.equal(lerPalavra(grade, [0, 1, 2, 3], ['MAÇÃ']), 'MAÇÃ');
  assert.equal(lerPalavra(grade, [3, 2, 1, 0], ['MAÇÃ']), 'MAÇÃ');
  assert.equal(lerPalavra(grade, [0, 1, 2], ['MAÇÃ']), undefined);
});

for (const tema of Object.keys(temas)) {
  for (const nivel of [0, 1, 2]) {
    test(tema + ' — nível ' + (nivel + 1), () => {
      for (let repeticao = 0; repeticao < 20; repeticao++) {
        const { tamanho, grade, palavras, rotas } = criarJogo(tema, nivel);
        assert.equal(grade.length, tamanho ** 2);
        assert.ok(grade.every(letra => letra.length === 1));
        assert.equal(palavras.length, [4, 6, 8][nivel]);
        assert.equal(new Set(palavras).size, palavras.length);
        for (const palavra of palavras) {
          const rota = rotas.get(palavra);
          assert.ok(temas[tema].includes(palavra));
          assert.deepEqual(rota, caminho(rota[0], rota.at(-1), tamanho));
          assert.equal(rota.map(i => grade[i]).join(''), palavra);
          const salto = rota[1] - rota[0];
          if (nivel === 0) assert.ok([1, tamanho].includes(salto));
          if (nivel === 1) assert.ok([1, tamanho, tamanho - 1, tamanho + 1].includes(salto));
        }
      }
    });
  }
}
