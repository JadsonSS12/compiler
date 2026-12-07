// parser/expressoes.js
const { TiposToken } = require('../lexer');
const AST = require('../ast');
const { ErroSintatico } = require('./utils');

const Expressoes = {
  parseExpressao() {
    return this.parseExpressaoRelacional();
  },

  parseExpressaoRelacional() {
    let esq = this.parseExpressaoAditiva();
    const tipo = this.tipoAtual();
    const OPS_REL = new Set([
      TiposToken.IGUAL_IGUAL, TiposToken.DIFERENTE,
      TiposToken.MAIOR, TiposToken.MAIOR_IGUAL,
      TiposToken.MENOR, TiposToken.MENOR_IGUAL,
    ]);
    if (OPS_REL.has(tipo)) {
      const op = this.avancar().valor;
      const dir = this.parseExpressaoAditiva();
      esq = AST.ExprBin(op, esq, dir);
    }
    return esq;
  },

  parseExpressaoAditiva() {
    let esq = this.parseExpressaoMultiplicativa();
    while (this.eh(TiposToken.MAIS) || this.eh(TiposToken.MENOS)) {
      const op = this.avancar().valor;
      const dir = this.parseExpressaoMultiplicativa();
      esq = AST.ExprBin(op, esq, dir);
    }
    return esq;
  },

  parseExpressaoMultiplicativa() {
    let esq = this.parseExpressaoUnaria();
    while (this.eh(TiposToken.MULT) || this.eh(TiposToken.DIV)) {
      const op = this.avancar().valor;
      const dir = this.parseExpressaoUnaria();
      esq = AST.ExprBin(op, esq, dir);
    }
    return esq;
  },

  parseExpressaoUnaria() {
    if (this.eh(TiposToken.MENOS)) {
      this.avancar();
      return AST.ExprUn('-', this.parseExpressaoUnaria());
    }
    return this.parsePrimario();
  },

  parsePrimario() {
    if (this.eh(TiposToken.NUMERO)) {
      const v = parseInt(this.avancar().valor, 10);
      return AST.ExprNum(v);
    }
    if (this.eh(TiposToken.TRUE)) {
      this.avancar();
      return AST.ExprBool(true);
    }
    if (this.eh(TiposToken.FALSE)) {
      this.avancar();
      return AST.ExprBool(false);
    }
    if (this.eh(TiposToken.ID)) {
      const nome = this.avancar().valor;
      if (this.eh(TiposToken.ABRE_PAR)) {
        this.avancar();
        const args = this.parseListaArgs();
        this.consumir(TiposToken.FECHA_PAR, "')'");
        return AST.ExprChamada(nome, args);
      }
      return AST.ExprId(nome);
    }
    if (this.eh(TiposToken.ABRE_PAR)) {
      this.avancar();
      const e = this.parseExpressao();
      this.consumir(TiposToken.FECHA_PAR, "')'");
      return e;
    }
    const t = this.tokenAtual();
    throw new ErroSintatico(
      `Expressão esperada, encontrado ${t.tipo} "${t.valor}"`,
      t.linha, t.coluna
    );
  },

  parseListaArgs() {
    const args = [];
    if (this.eh(TiposToken.FECHA_PAR)) return args;
    args.push(this.parseExpressao());
    while (this.eh(TiposToken.VIRGULA)) {
      this.avancar();
      args.push(this.parseExpressao());
    }
    return args;
  }
};

module.exports = Expressoes;