const { TiposToken } = require('../lexer');
const AST = require('../ast');
const { ErroSintatico } = require('./utils');

const Declaracoes = {
  // Define se a decl é de variável ou função; declaracao := 'func' tipoRet 'ID' '(' [parametros] ')' bloco
  //                                                        | tipoVar ID (',' ID)* ';'
  parseDeclaracao() {
    if (this.eh(TiposToken.FUNC)) return this.parseDeclFunc();
    if (this.eh(TiposToken.INT) || this.eh(TiposToken.BOOL)) return this.parseDeclVar();
    
    const t = this.tokenAtual();
    throw new ErroSintatico(
      `Declaração esperada (func/int/bool), encontrado ${t.tipo} "${t.valor}"`,
      t.linha, t.coluna
    );
  },

  // Verifia se o tipo da variável é o esperado; tipoVar := 'int' | 'bool'
  parseTipoVar() {
    if (this.eh(TiposToken.INT)) { this.avancar(); return 'int'; }
    if (this.eh(TiposToken.BOOL)) { this.avancar(); return 'bool'; }
    const t = this.tokenAtual();
    throw new ErroSintatico(
      `Tipo de variável esperado (int/bool), encontrado ${t.tipo}`,
      t.linha, t.coluna
    );
  },

  // define rretorno, int, bool ou boid
  parseTipoRetorno() {
    if (this.eh(TiposToken.INT)) { this.avancar(); return 'int'; }
    if (this.eh(TiposToken.BOOL)) { this.avancar(); return 'bool'; }
    if (this.eh(TiposToken.VOID)) { this.avancar(); return 'void'; }
    const t = this.tokenAtual();
    throw new ErroSintatico(
      `Tipo de retorno esperado (int/bool/void), encontrado ${t.tipo}`,
      t.linha, t.coluna
    );
  },

  parseDeclVar() {
    const tipoVar = this.parseTipoVar();
    const nomes = [this.consumir(TiposToken.ID, 'identificador').valor];
    while (this.eh(TiposToken.VIRGULA)) {
      this.avancar();
      nomes.push(this.consumir(TiposToken.ID, 'identificador').valor);
    }
    this.consumir(TiposToken.PONTO_VIRGULA, "';'");
    return AST.DeclVar(tipoVar, nomes);
  },

  parseDeclFunc() {
    this.consumir(TiposToken.FUNC, "'func'");
    const tipoRetorno = this.parseTipoRetorno();
    const nome = this.consumir(TiposToken.ID, 'nome da função').valor;
    //Verifica abertura de parêntese
    this.consumir(TiposToken.ABRE_PAR, "'('");
    const params = [];
    if (!this.eh(TiposToken.FECHA_PAR)) {
      params.push(this.parseParam());
      while (this.eh(TiposToken.VIRGULA)) {
        this.avancar();
        params.push(this.parseParam());
      }
    }
    this.consumir(TiposToken.FECHA_PAR, "')'");
    const corpo = this.parseBloco();
    return AST.DeclFunc(tipoRetorno, nome, params, corpo);
  },

  parseParam() {
    const tipo = this.parseTipoVar();
    const nome = this.consumir(TiposToken.ID, 'nome do parâmetro').valor;
    return AST.Param(tipo, nome);
  }
};

module.exports = Declaracoes;