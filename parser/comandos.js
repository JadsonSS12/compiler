// parser/comandos.js
const { TiposToken } = require('../lexer');
const AST = require('../ast');
const { ErroSintatico } = require('./utils');

const Comandos = {
  // bloco := '{' comando* '}'
  parseBloco() {
    this.consumir(TiposToken.ABRE_CHAVE, "'{'");
    const comandos = [];
    while (!this.eh(TiposToken.FECHA_CHAVE) && !this.eh(TiposToken.EOF)) {
      comandos.push(this.parseComando());
    }
    this.consumir(TiposToken.FECHA_CHAVE, "'}'");
    return AST.Bloco(comandos);
  },

  parseComando() {
    const t = this.tokenAtual();

    // Declaração de variável local
    if (this.eh(TiposToken.INT) || this.eh(TiposToken.BOOL)) {
      return this.parseDeclVar();
    }

    if (this.eh(TiposToken.ABRE_CHAVE)) return this.parseBloco();
    if (this.eh(TiposToken.IF)) return this.parseIf();
    if (this.eh(TiposToken.WHILE)) return this.parseWhile();
    if (this.eh(TiposToken.RETURN)) return this.parseReturn();
    
    if (this.eh(TiposToken.BREAK)) {
      this.avancar();
      this.consumir(TiposToken.PONTO_VIRGULA, "';'");
      return AST.CmdBreak();
    }
    if (this.eh(TiposToken.CONTINUE)) {
      this.avancar();
      this.consumir(TiposToken.PONTO_VIRGULA, "';'");
      return AST.CmdContinue();
    }
    if (this.eh(TiposToken.PRINT)) return this.parsePrint();

    // Look-ahead de 1 para distinguir Atribuição de Chamada
    if (this.eh(TiposToken.ID)) {
      const proximo = this.tokenFuturo(1).tipo;
      if (proximo === TiposToken.ATRIBUICAO) return this.parseAtribuicao();
      if (proximo === TiposToken.ABRE_PAR) return this.parseChamadaComoComando();
    }

    throw new ErroSintatico(
      `Comando esperado, encontrado ${t.tipo} "${t.valor}"`,
      t.linha, t.coluna
    );
  },

  parseIf() {
    this.consumir(TiposToken.IF, "'if'");
    this.consumir(TiposToken.ABRE_PAR, "'('");
    const cond = this.parseExpressao();
    this.consumir(TiposToken.FECHA_PAR, "')'");
    const entao = this.parseComando();
    let senao = null;
    if (this.eh(TiposToken.ELSE)) {
      this.avancar();
      senao = this.parseComando();
    }
    return AST.CmdIf(cond, entao, senao);
  },

  parseWhile() {
    this.consumir(TiposToken.WHILE, "'while'");
    this.consumir(TiposToken.ABRE_PAR, "'('");
    const cond = this.parseExpressao();
    this.consumir(TiposToken.FECHA_PAR, "')'");
    const corpo = this.parseComando();
    return AST.CmdWhile(cond, corpo);
  },

  parseReturn() {
    this.consumir(TiposToken.RETURN, "'return'");
    let expr = null;
    if (!this.eh(TiposToken.PONTO_VIRGULA)) {
      expr = this.parseExpressao();
    }
    this.consumir(TiposToken.PONTO_VIRGULA, "';'");
    return AST.CmdReturn(expr);
  },

  parsePrint() {
    this.consumir(TiposToken.PRINT, "'print'");
    this.consumir(TiposToken.ABRE_PAR, "'('");
    const expr = this.parseExpressao();
    this.consumir(TiposToken.FECHA_PAR, "')'");
    this.consumir(TiposToken.PONTO_VIRGULA, "';'");
    return AST.CmdPrint(expr);
  },

  parseAtribuicao() {
    const nome = this.consumir(TiposToken.ID, 'identificador').valor;
    this.consumir(TiposToken.ATRIBUICAO, "'='");
    const expr = this.parseExpressao();
    this.consumir(TiposToken.PONTO_VIRGULA, "';'");
    return AST.CmdAtribuicao(nome, expr);
  },

  parseChamadaComoComando() {
    const nome = this.consumir(TiposToken.ID, 'identificador').valor;
    this.consumir(TiposToken.ABRE_PAR, "'('");
    const args = this.parseListaArgs();
    this.consumir(TiposToken.FECHA_PAR, "')'");
    this.consumir(TiposToken.PONTO_VIRGULA, "';'");
    return AST.CmdChamada(nome, args);
  }
};

module.exports = Comandos;