// lexer.js
// Analisador Léxico para a gramática fornecida

class Token {
  constructor(tipo, valor, linha, coluna) {
    this.tipo = tipo;
    this.valor = valor;
    this.linha = linha;
    this.coluna = coluna;
  }

  toString() {
    return `Token(${this.tipo}, "${this.valor}", linha=${this.linha}, col=${this.coluna})`;
  }
}

const TiposToken = Object.freeze({
  // Palavras-chave
  INT: 'INT',
  BOOL: 'BOOL',
  VOID: 'VOID',
  FUNC: 'FUNC',
  IF: 'IF',
  ELSE: 'ELSE',
  WHILE: 'WHILE',
  RETURN: 'RETURN',
  BREAK: 'BREAK',
  CONTINUE: 'CONTINUE',
  PRINT: 'PRINT',
  TRUE: 'TRUE',
  FALSE: 'FALSE',

  // Identificadores e literais
  ID: 'ID',
  NUMERO: 'NUMERO',

  // Operadores relacionais
  IGUAL_IGUAL: 'IGUAL_IGUAL',
  DIFERENTE: 'DIFERENTE',
  MAIOR: 'MAIOR',
  MAIOR_IGUAL: 'MAIOR_IGUAL',
  MENOR: 'MENOR',
  MENOR_IGUAL: 'MENOR_IGUAL',

  // Operadores aritméticos
  MAIS: 'MAIS',
  MENOS: 'MENOS',
  MULT: 'MULT',
  DIV: 'DIV',

  // Atribuição
  ATRIBUICAO: 'ATRIBUICAO',

  // Pontuação
  ABRE_PAR: 'ABRE_PAR',
  FECHA_PAR: 'FECHA_PAR',
  ABRE_CHAVE: 'ABRE_CHAVE',
  FECHA_CHAVE: 'FECHA_CHAVE',
  PONTO_VIRGULA: 'PONTO_VIRGULA',
  VIRGULA: 'VIRGULA',

  // Fim de arquivo
  EOF: 'EOF',

  // Erro
  ERRO: 'ERRO'
});

const PALAVRAS_CHAVE = {
  'int': TiposToken.INT,
  'bool': TiposToken.BOOL,
  'void': TiposToken.VOID,
  'func': TiposToken.FUNC,
  'if': TiposToken.IF,
  'else': TiposToken.ELSE,
  'while': TiposToken.WHILE,
  'return': TiposToken.RETURN,
  'break': TiposToken.BREAK,
  'continue': TiposToken.CONTINUE,
  'print': TiposToken.PRINT,
  'true': TiposToken.TRUE,
  'false': TiposToken.FALSE
};

class Lexer {
  constructor(codigoFonte) {
    this.codigo = codigoFonte;
    this.posicao = 0;
    this.linha = 1;
    this.coluna = 1;
    this.tokens = [];
  }

  atual() {
    if (this.posicao >= this.codigo.length) return null;
    return this.codigo[this.posicao];
  }

  proximo() {
    if (this.posicao + 1 >= this.codigo.length) return null;
    return this.codigo[this.posicao + 1];
  }

  avancar() {
    const c = this.codigo[this.posicao];
    this.posicao++;
    if (c === '\n') {
      this.linha++;
      this.coluna = 1;
    } else {
      this.coluna++;
    }
    return c;
  }

  ehDigito(c) {
    return c !== null && c >= '0' && c <= '9';
  }

  ehLetra(c) {
    return c !== null && /[a-zA-Z_]/.test(c);
  }

  ehIdentificador(c) {
    return c !== null && /[a-zA-Z0-9_]/.test(c);
  }

  pularEspacosEComentarios() {
    while (this.posicao < this.codigo.length) {
      const c = this.atual();

      if (c === ' ' || c === '\t' || c === '\r' || c === '\n') {
        this.avancar();
      } else if (c === '/' && this.proximo() === '/') {
        while (this.posicao < this.codigo.length && this.atual() !== '\n') {
          this.avancar();
        }
      } else if (c === '/' && this.proximo() === '*') {
        const linhaInicio = this.linha;
        const colInicio = this.coluna;
        this.avancar();
        this.avancar();
        let fechado = false;
        while (this.posicao < this.codigo.length) {
          if (this.atual() === '*' && this.proximo() === '/') {
            this.avancar();
            this.avancar();
            fechado = true;
            break;
          }
          this.avancar();
        }
        if (!fechado) {
          this.adicionarErro(
            `Comentário de bloco não fechado (iniciado em ${linhaInicio}:${colInicio})`,
            linhaInicio,
            colInicio
          );
        }
      } else {
        break;
      }
    }
  }

  adicionarToken(tipo, valor, linha, coluna) {
    this.tokens.push(new Token(tipo, valor, linha, coluna));
  }

  adicionarErro(mensagem, linha, coluna) {
    this.tokens.push(new Token(TiposToken.ERRO, mensagem, linha, coluna));
  }

  lerIdentificadorOuPalavraChave() {
    const linha = this.linha;
    const coluna = this.coluna;
    let valor = '';

    while (this.ehIdentificador(this.atual())) {
      valor += this.avancar();
    }

    const tipo = PALAVRAS_CHAVE[valor] || TiposToken.ID;
    this.adicionarToken(tipo, valor, linha, coluna);
  }

  lerNumero() {
    const linha = this.linha;
    const coluna = this.coluna;
    let valor = '';

    while (this.ehDigito(this.atual())) {
      valor += this.avancar();
    }

    if (this.ehLetra(this.atual())) {
      this.adicionarErro(
        `Número malformado: "${valor}${this.atual()}"`,
        linha,
        coluna
      );
      while (this.ehIdentificador(this.atual())) this.avancar();
      return;
    }

    this.adicionarToken(TiposToken.NUMERO, valor, linha, coluna);
  }

  analisarProximoToken() {
    this.pularEspacosEComentarios();

    if (this.posicao >= this.codigo.length) {
      return false;
    }

    const linha = this.linha;
    const coluna = this.coluna;
    const c = this.atual();
    const prox = this.proximo();

    if (this.ehLetra(c)) {
      this.lerIdentificadorOuPalavraChave();
      return true;
    }

    if (this.ehDigito(c)) {
      this.lerNumero();
      return true;
    }

    switch (c) {
      case '=':
        if (prox === '=') {
          this.avancar(); this.avancar();
          this.adicionarToken(TiposToken.IGUAL_IGUAL, '==', linha, coluna);
        } else {
          this.avancar();
          this.adicionarToken(TiposToken.ATRIBUICAO, '=', linha, coluna);
        }
        return true;

      case '!':
        if (prox === '=') {
          this.avancar(); this.avancar();
          this.adicionarToken(TiposToken.DIFERENTE, '!=', linha, coluna);
        } else {
          this.avancar();
          this.adicionarErro(`Caractere inesperado: '!' (esperado '!=')`, linha, coluna);
        }
        return true;

      case '>':
        if (prox === '=') {
          this.avancar(); this.avancar();
          this.adicionarToken(TiposToken.MAIOR_IGUAL, '>=', linha, coluna);
        } else {
          this.avancar();
          this.adicionarToken(TiposToken.MAIOR, '>', linha, coluna);
        }
        return true;

      case '<':
        if (prox === '=') {
          this.avancar(); this.avancar();
          this.adicionarToken(TiposToken.MENOR_IGUAL, '<=', linha, coluna);
        } else {
          this.avancar();
          this.adicionarToken(TiposToken.MENOR, '<', linha, coluna);
        }
        return true;

      case '+': this.avancar(); this.adicionarToken(TiposToken.MAIS, '+', linha, coluna); return true;
      case '-': this.avancar(); this.adicionarToken(TiposToken.MENOS, '-', linha, coluna); return true;
      case '*': this.avancar(); this.adicionarToken(TiposToken.MULT, '*', linha, coluna); return true;
      case '/': this.avancar(); this.adicionarToken(TiposToken.DIV, '/', linha, coluna); return true;
      case '(': this.avancar(); this.adicionarToken(TiposToken.ABRE_PAR, '(', linha, coluna); return true;
      case ')': this.avancar(); this.adicionarToken(TiposToken.FECHA_PAR, ')', linha, coluna); return true;
      case '{': this.avancar(); this.adicionarToken(TiposToken.ABRE_CHAVE, '{', linha, coluna); return true;
      case '}': this.avancar(); this.adicionarToken(TiposToken.FECHA_CHAVE, '}', linha, coluna); return true;
      case ';': this.avancar(); this.adicionarToken(TiposToken.PONTO_VIRGULA, ';', linha, coluna); return true;
      case ',': this.avancar(); this.adicionarToken(TiposToken.VIRGULA, ',', linha, coluna); return true;

      default:
        this.avancar();
        this.adicionarErro(`Caractere inválido: '${c}'`, linha, coluna);
        return true;
    }
  }

  analisar() {
    while (this.analisarProximoToken()) { /* continua */ }
    this.adicionarToken(TiposToken.EOF, '', this.linha, this.coluna);
    return this.tokens;
  }
}

// ============================================================
// Função de conveniência: análise léxica + sintática
// ============================================================
function analisarCompleto(codigoFonte) {
  const lexer = new Lexer(codigoFonte);
  const tokens = lexer.analisar();

  // 1) Verifica erros léxicos
  const errosLex = tokens.filter(t => t.tipo === TiposToken.ERRO);
  if (errosLex.length > 0) {
    const detalhes = errosLex
      .map(e => `  - linha ${e.linha}, col ${e.coluna}: ${e.valor}`)
      .join('\n');
    throw new Error(`Análise léxica falhou (${errosLex.length} erro(s)):\n${detalhes}`);
  }

  // 2) Dispara o parser (require tardio evita ciclo de dependência)
  const { parsear } = require('./parser');
  const ast = parsear(tokens);

  return { tokens, ast };
}

// ============================================================
// Execução direta: apenas demonstração
// ============================================================
if (require.main === module) {
  const codigoExemplo = `
// Exemplo de programa válido na gramática
int x, y;
bool ativo;

func int soma(int a, int b) {
  return a + b;
}

func void main() {
  int n;
  n = soma(2, 3);
  if (n >= 5) {
    print(n);
  } else {
    print(0);
  }
  while (n > 0) {
    n = n - 1;
    if (n == 2) break;
    if (n == 1) continue;
  }
}
`;

  console.log('=== TOKENS ===');
  const tokens = new Lexer(codigoExemplo).analisar();
  tokens.forEach(t => console.log(t.toString()));

  const erros = tokens.filter(t => t.tipo === TiposToken.ERRO);
  if (erros.length > 0) {
    console.log(`\n=== ${erros.length} ERRO(S) LÉXICO(S) ===`);
  } else {
    console.log('\n=== Nenhum erro léxico encontrado ===');
  }
}

module.exports = { Lexer, Token, TiposToken, analisarCompleto };