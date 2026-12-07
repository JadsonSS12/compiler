// parser/index.js
const { TiposToken } = require('../lexer');
const AST = require('../ast');
const { Utils, ErroSintatico } = require('./utils');
const Declaracoes = require('./declaracoes');
const Comandos = require('./comandos');
const Expressoes = require('./expressoes');

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.pos = 0;
    this.atual = this.tokens[0] || { tipo: TiposToken.EOF, valor: '', linha: 1, coluna: 1 };
  }

  // Ponto de entrada do Parser
  analisar() {
    const declaracoes = [];
    while (!this.eh(TiposToken.EOF)) {
      declaracoes.push(this.parseDeclaracao());
    }
    return AST.Programa(declaracoes);
  }
}

// "Mixin": Copia todos os métodos dos módulos para o prototype da classe Parser
Object.assign(
  Parser.prototype,
  Utils,
  Declaracoes,
  Comandos,
  Expressoes
);

function parsear(tokens) {
  const errosLex = tokens.filter(t => t.tipo === TiposToken.ERRO);
  if (errosLex.length > 0) {
    const msgs = errosLex.map(e => `  - linha ${e.linha}, col ${e.coluna}: ${e.valor}`).join('\n');
    throw new Error(`Análise léxica falhou:\n${msgs}`);
  }
  const parser = new Parser(tokens);
  return parser.analisar();
}

module.exports = { Parser, ErroSintatico, parsear };