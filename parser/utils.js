// parser/utils.js
const { TiposToken } = require('../lexer');

class ErroSintatico extends Error {
  constructor(mensagem, linha, coluna) {
    super(`[Sintático] linha ${linha}, coluna ${coluna}: ${mensagem}`);
    this.linha = linha;
    this.coluna = coluna;
  }
}

const Utils = {
  tokenAtual() {
    return this.tokens[this.pos] || { tipo: TiposToken.EOF, valor: '', linha: 1, coluna: 1 };
  },

  tokenFuturo(k = 1) {
    return this.tokens[this.pos + k] || { tipo: TiposToken.EOF, valor: '', linha: 1, coluna: 1 };
  },

  tipoAtual() {
    return this.tokenAtual().tipo;
  },

  avancar() {
    const t = this.tokenAtual();
    if (this.pos < this.tokens.length - 1) this.pos++;
    this.atual = this.tokenAtual();
    return t;
  },

  eh(tipo) {
    return this.tipoAtual() === tipo;
  },

  consumir(tipoEsperado, descricao = tipoEsperado) {
    if (!this.eh(tipoEsperado)) {
      const t = this.tokenAtual();
      throw new ErroSintatico(
        `Esperado ${descricao} (${tipoEsperado}), encontrado ${t.tipo} "${t.valor}"`,
        t.linha,
        t.coluna
      );
    }
    return this.avancar();
  }
};

module.exports = { Utils, ErroSintatico };